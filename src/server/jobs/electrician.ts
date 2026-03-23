import { Job } from ".";
import { Core } from "../core";
import { Outfits } from "../players/outfits";
import { getActiveVip, getTempJobBoost } from "../utils/vip-utils";

const JOB_POS = { x: 729.5614013671875, y: -1974.1180419921875, z: 29.292062759399414, h: -94.69804382324219 };
const VEH_POS = { x: 736.9373168945312, y: -1915.2095947265625, z: 29.292062759399414, h: 175.909912109375 };

const STALPI_COUNT = 25;
const BECURI_COUNT = 3;
const TASK_COUNT = 7;

interface TaskDescriptor {
    type: 'stalp' | 'bec';
    index: number;
}

interface ElectricianSession {
    driverId: number;
    workerId: number | null;
    vehicle: VehicleMp;
    tasks: TaskDescriptor[];
    currentIdx: number;
    isReturning?: boolean;
}

// vehicleId -> session
const sessions = new Map<number, ElectricianSession>();
// driverId -> vehicleId (for quick reverse lookup)
const driverVehicleMap = new Map<number, number>();

// ─── Helpers ──────────────────────────────────────────────────────────────────

function generateTasks(): TaskDescriptor[] {
    const pool: TaskDescriptor[] = [];
    for (let i = 0; i < STALPI_COUNT; i++) pool.push({ type: 'stalp', index: i });
    for (let i = 0; i < BECURI_COUNT; i++) pool.push({ type: 'bec', index: i });

    // Fisher-Yates shuffle
    for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    return pool.slice(0, TASK_COUNT);
}

function getPlayer(id: number): PlayerMp | null {
    const p = mp.players.at(id);
    return p && mp.players.exists(p) ? p : null;
}

async function rewardWorker(player: PlayerMp, amount: number): Promise<void> {
    try {
        const data = await Core.GetPlayerData(player);
        if (!data) return;
        if (!data.money) data.money = { cash: 0, bank: 0 };

        // Apply VIP job bonus
        const vipConfig = getActiveVip(data);
        if (vipConfig && vipConfig.jobBonus > 0) {
            amount = amount * (1 + vipConfig.jobBonus);
        }

        // Apply Temp Job Boost (from referral)
        const tempBoost = getTempJobBoost(data);
        if (tempBoost > 0) {
            amount = amount * (1 + tempBoost);
        }

        amount = Math.floor(amount);

        data.money.cash += amount;
        await Core.SavePlayer(player, data);
    } catch (e) {
        console.error('[ELECTRICIAN] Error rewarding worker:', e);
    }
}

function findSessionByWorker(playerId: number): { vehicleId: number; session: ElectricianSession } | null {
    for (const [vehicleId, session] of sessions) {
        if (session.workerId === playerId) return { vehicleId, session };
    }
    return null;
}

function stopSession(vehicleId: number, reason: string = 'stop') {
    const session = sessions.get(vehicleId);
    if (!session) return;

    // Remove from maps first to prevent re-entry from onStop callbacks
    sessions.delete(vehicleId);
    driverVehicleMap.delete(session.driverId);

    // Destroy vehicle
    if (session.vehicle && mp.vehicles.exists(session.vehicle)) {
        try { session.vehicle.destroy(); } catch (_) { }
    }

    // Notify, unload outfit and stop worker
    if (session.workerId !== null) {
        const worker = getPlayer(session.workerId);
        if (worker) {
            Outfits.unload(worker);
            worker.call('electrician:stop', [reason]);
        }
    }

    // Unload outfit and stop driver via Job framework
    const driver = getPlayer(session.driverId);
    if (driver) {
        Outfits.unload(driver);
        if (Job.HasJob(driver)) Job.Stop(driver);
    }
}

// ─── Job Registration ─────────────────────────────────────────────────────────

Job.Register({
    name: 'Electrician',
    description: 'Repara defectiunile electrice din oras. Ai nevoie de un coechipier care sa lucreze din cosul camionului.',
    color: 'text-yellow-400',
    requiredHours: 35,
    features: [
        { name: 'Salariu', icon: 'fa-solid fa-dollar-sign', color: 'green-400', value: 'Variabil' },
        { name: 'Echipa', icon: 'fa-solid fa-users', color: 'blue-400', value: '2 jucatori' },
        { name: 'Vehicul', icon: 'fa-solid fa-truck', color: 'yellow-500', value: 'Camion utilitar' },
    ],
    blip: {
        sprite: 769,
        color: 26,
        scale: 1.0,
        shortRange: true,
        name: 'Electrician'
    },
    position: new mp.Vector3(JOB_POS.x, JOB_POS.y, JOB_POS.z),

    onStart(player: PlayerMp) {
        const tasks = generateTasks();

        const veh = Job.SpawnCar(
            player,
            'utillitruck4',
            new mp.Vector3(VEH_POS.x, VEH_POS.y, VEH_POS.z),
            VEH_POS.h
        );

        if (!veh) {
            player.call('Notifications:Show', ['error', 'Electrician', 'Nu s-a putut spori vehiculul. Incearca din nou!']);
            Job.Stop(player);
            return;
        }

        Job.SetJobVehicle(player, veh);

        const session: ElectricianSession = {
            driverId: player.id,
            workerId: null,
            vehicle: veh,
            tasks,
            currentIdx: 0
        };

        sessions.set(veh.id, session);
        driverVehicleMap.set(player.id, veh.id);

        Outfits.load(player, 'electrician');
        player.call('electrician:start', [JSON.stringify(tasks), 0]);
        player.call('Notifications:Show', ['info', 'Electrician', 'Ia camionul si du un coechipier. El trebuie sa urce in cos pentru a rezolva defectiunile!']);
    },

    onStop(player: PlayerMp) {
        // Called externally (death, quit, /stopjob). stopSession already handles cleanup;
        // if called from within stopSession, the map entry is already deleted so we exit immediately.
        const vehicleId = driverVehicleMap.get(player.id);
        if (vehicleId === undefined) return;
        stopSession(vehicleId, 'stop');
    }
});

// ─── Worker Join via Vehicle Entry ─────────────────────────────────────────

mp.events.add('playerEnterVehicle', (player: PlayerMp, vehicle: VehicleMp) => {
    const session = sessions.get(vehicle.id);
    if (!session) return;

    // Driver re-entering – ignore
    if (player.id === session.driverId) return;

    // If already a worker in a different session, remove them from it
    const existingEntry = findSessionByWorker(player.id);
    if (existingEntry && existingEntry.vehicleId !== vehicle.id) {
        existingEntry.session.workerId = null;
        Outfits.unload(player);
        player.call('electrician:stop', ['left']);
        const oldDriver = getPlayer(existingEntry.session.driverId);
        if (oldDriver) oldDriver.call('electrician:partnerLeft');
    }

    // If already this session's worker, don't duplicate
    if (session.workerId === player.id) return;

    // If there is already a different worker, replace them
    if (session.workerId !== null && session.workerId !== player.id) {
        const oldWorker = getPlayer(session.workerId);
        if (oldWorker) {
            Outfits.unload(oldWorker);
            oldWorker.call('electrician:stop', ['left']);
            oldWorker.call('Notifications:Show', ['warning', 'Electrician', 'Ai fost inlocuit de un alt jucator.']);
        }
    }

    session.workerId = player.id;
    Outfits.load(player, 'electrician');
    player.call('electrician:start', [JSON.stringify(session.tasks), session.currentIdx]);
    player.call('Notifications:Show', ['info', 'Electrician', 'Ai intrat in echipa! Acum poti conduce sau repara defectiunile (apasand H).']);

    const driver = getPlayer(session.driverId);
    if (driver) driver.call('Notifications:Show', ['info', 'Electrician', `${player.name} a intrat in echipa ta! (Oricine poate conduce sau repara)`]);
});


// ─── Bucket Entry Notification ─────────────────────────────────────────

// Hook into Crane:ToggleBucket for bucket-specific messaging only
mp.events.add('Crane:ToggleBucket', (player: PlayerMp, targetVehRemoteId: number) => {
    if (targetVehRemoteId === -1) {
        // Player is leaving the bucket (but staying in vehicle)
        const entry = findSessionByWorker(player.id);
        if (!entry) return;
        player.call('Notifications:Show', ['warning', 'Electrician', 'Ai parasit cosul.']);
    } else {
        // Player is entering the bucket
        const veh = mp.vehicles.at(targetVehRemoteId);
        if (!veh || !mp.vehicles.exists(veh)) return;

        const session = sessions.get(veh.id);
        if (!session) return;

        if (session.workerId === player.id) {
            player.call('Notifications:Show', ['info', 'Electrician', 'Esti in cos! Apasa H la fiecare defectiune pentru a o rezolva.']);
        }
    }
});

// ─── Task Completion ──────────────────────────────────────────────────────────

mp.events.add('server:electrician:taskComplete', async (player: PlayerMp, taskIndex: number) => {
    // Allow both the assigned worker AND the driver to complete tasks
    let entry = findSessionByWorker(player.id);
    if (!entry) {
        const vehicleId = driverVehicleMap.get(player.id);
        if (vehicleId !== undefined) {
            const session = sessions.get(vehicleId);
            if (session) entry = { vehicleId, session };
        }
    }
    if (!entry) return;

    const { session } = entry;

    if (taskIndex !== session.currentIdx) return;

    // Validate player is in crane bucket
    const reward = 1500;

    mp.events.call('jobs:addExperience', player, "electrician", Math.floor(reward / 20));

    const driver = getPlayer(session.driverId);

    // Reward both driver and worker independently in all cases
    if (driver && Job.HasJob(driver)) {
        await Job.RewardPlayer(driver, reward);
        driver.call('Notifications:Show', ['success', 'Electrician', `Defectiune rezolvata! Ai primit $${reward}.`, 5000]);
    }

    const workerId = session.workerId;
    if (workerId !== null && workerId !== session.driverId) {
        const worker = getPlayer(workerId);
        if (worker) {
            await rewardWorker(worker, reward);
            worker.call('Notifications:Show', ['success', 'Electrician', `Defectiune rezolvata! Ai primit $${reward}.`, 5000]);
        }
    }

    session.currentIdx++;

    if (session.currentIdx >= session.tasks.length) {
        session.isReturning = true;

        if (driver) {
            driver.call('electrician:returnToBase', [VEH_POS.x, VEH_POS.y, VEH_POS.z]);
            driver.call('Notifications:Show', ['info', 'Electrician', 'Toate sarcinile finalizate. Intoarce-te la baza cu masina.']);
        }
        const worker = session.workerId !== null ? getPlayer(session.workerId) : null;
        if (worker && worker.id !== session.driverId) {
            worker.call('electrician:returnToBase', [VEH_POS.x, VEH_POS.y, VEH_POS.z]);
            worker.call('Notifications:Show', ['info', 'Electrician', 'Toate defectiunile reparate. Intoarce-te cu camionul la baza.']);
        }
    } else {
        // Notify both players about next task
        if (driver) driver.call('electrician:nextTask', [session.currentIdx]);
        const worker = session.workerId !== null ? getPlayer(session.workerId) : null;
        if (worker && worker.id !== session.driverId) worker.call('electrician:nextTask', [session.currentIdx]);
    }
});

mp.events.add('server:electrician:returnVeh', (player: PlayerMp) => {
    let entry = findSessionByWorker(player.id);
    if (!entry) {
        const vehicleId = driverVehicleMap.get(player.id);
        if (vehicleId !== undefined) {
            const session = sessions.get(vehicleId);
            if (session) entry = { vehicleId, session };
        }
    }
    if (!entry) return;

    const { vehicleId, session } = entry;
    if (!session.isReturning) return;

    const driver = getPlayer(session.driverId);
    if (driver) driver.call('electrician:finished', [session.tasks.length]);
    const worker = session.workerId !== null ? getPlayer(session.workerId) : null;
    if (worker && worker.id !== session.driverId) worker.call('electrician:finished', [session.tasks.length]);
    stopSession(vehicleId, 'finished');
});

// ─── Death / Quit Cleanup ─────────────────────────────────────────────────────

mp.events.add('playerDeath', (player: PlayerMp) => {
    // Worker death (driver death handled by jobs/index.ts → onStop)
    const entry = findSessionByWorker(player.id);
    if (!entry) return;
    const driver = getPlayer(entry.session.driverId);
    if (driver) driver.call('Notifications:Show', ['error', 'Electrician', 'Coechipierul a murit. Jobul a fost oprit.']);
    stopSession(entry.vehicleId, 'stop');
});

mp.events.add('playerQuit', (player: PlayerMp) => {
    const entry = findSessionByWorker(player.id);
    if (entry) stopSession(entry.vehicleId, 'stop');
});

// ─── Vehicle Death ────────────────────────────────────────────────────────────

function handleVehicleGone(vehicle: VehicleMp) {
    const session = sessions.get(vehicle.id);
    if (!session) return;
    const driver = getPlayer(session.driverId);
    const worker = session.workerId !== null ? getPlayer(session.workerId) : null;
    if (driver) driver.call('Notifications:Show', ['error', 'Electrician', 'Camionul a fost distrus. Jobul a fost oprit.']);
    if (worker) worker.call('Notifications:Show', ['error', 'Electrician', 'Camionul a fost distrus. Jobul a fost oprit.']);
    stopSession(vehicle.id, 'stop');
}

mp.events.add('vehicleDeath', handleVehicleGone);
mp.events.add('vehicleDestroyed', handleVehicleGone);