/**
 * Server-side handler for trucking job system
 * Manages job creation, loading, player stats, and job flow
 */

import { Core } from "@/core";
import { TrailerServer } from "@/vehicles/trailer_sync";
import { TruckingJob } from "@/database/models/TruckingJobs";
import { TruckingStats } from "@/database/models/TruckingStats";
import { getActiveVip, getTempJobBoost } from "@/utils/vip-utils";
import { Config } from "../../shared/config";

// Global cooldown: timestamp of last job start (any player)
let lastJobStartTime: number = 0;

// ===== Job Interface =====
interface TruckingJob {
    name: string;
    description: string;
    hoursRequired: number;
    payout: number;
    vehicle: string;
    vehicleModel: string;
    distance: number;
    trailer: boolean;
    trailerName?: string;
    trailerModel?: string;
    truckSpawn: { x: number; y: number; z: number; heading: number };
    trailerSpawn?: { x: number; y: number; z: number; heading: number };
    deliveryLocation: { x: number; y: number; z: number; heading: number };
}

interface ActivePlayerJob {
    player: PlayerMp;
    job: TruckingJob;
    vehicle: VehicleMp;
    trailerUid?: string;
    pendingPayout?: number;
}

// ===== Active Jobs Tracking =====
const activeJobs = new Map<number, ActivePlayerJob>();

// ===== In-Memory Job Storage =====
const jobs: Map<string, TruckingJob> = new Map();

// ===== Job Creation =====
mp.events.add('server:trucking:createJob', async (player: PlayerMp, jobDataJson: string) => {
    try {
        const jobData = JSON.parse(jobDataJson);

        const job: TruckingJob = {
            name: jobData.name,
            description: jobData.description,
            hoursRequired: jobData.requiredHours || 0,
            payout: jobData.payout,
            vehicle: jobData.truck?.name || '',
            vehicleModel: jobData.truck?.model || '',
            distance: typeof jobData.distance === 'string' ? parseFloat(jobData.distance) || 0 : jobData.distance || 0,
            trailer: !!jobData.trailer?.model,
            trailerName: jobData.trailer?.name || null,
            trailerModel: jobData.trailer?.model || null,
            truckSpawn: jobData.truckSpawn,
            trailerSpawn: jobData.trailerSpawn,
            deliveryLocation: jobData.deliveryLocation
        };

        // Store in database using Sequelize upsert
        await TruckingJob.upsert({
            name: job.name,
            description: job.description,
            requiredHours: job.hoursRequired,
            payout: job.payout,
            vehicleName: job.vehicle,
            vehicleModel: job.vehicleModel,
            distance: jobData.distance || '0 km', // Save string like '2.9 km'
            trailerModel: job.trailerModel || null,
            trailerName: job.trailerName || null,
            truckSpawn: job.truckSpawn,
            trailerSpawn: job.trailerSpawn || null,
            deliveryLocation: job.deliveryLocation,
            enabled: true
        });

        // Store in memory
        jobs.set(job.name, job);

        console.log(`[TRUCKING] Job created/updated: ${job.name}`);
        player.call('Notifications:Show', ['success', 'Tirist', `Job "${job.name}" created!`]);
    } catch (error) {
        console.error('[TRUCKING] Error creating job:', error);
        player.call('Notifications:Show', ['error', 'Tirist', 'Error creating job!']);
    }
});

// ===== Load Jobs from Database =====
mp.events.add('server:trucking:loadJobs', async (player: PlayerMp) => {
    try {
        if (jobs.size === 0) {
            const dbJobs = await TruckingJob.findAll({
                where: { enabled: true }
            });

            for (const dbJob of dbJobs) {
                const jobData = dbJob.get({ plain: true }) as any;
                const job: TruckingJob = {
                    name: jobData.name,
                    description: jobData.description,
                    hoursRequired: jobData.requiredHours,
                    payout: jobData.payout,
                    vehicle: jobData.vehicleName,
                    vehicleModel: jobData.vehicleModel,
                    distance: parseInt(jobData.distance),
                    trailer: !!jobData.trailerModel,
                    trailerName: jobData.trailerName,
                    trailerModel: jobData.trailerModel,
                    truckSpawn: jobData.truckSpawn,
                    trailerSpawn: jobData.trailerSpawn,
                    deliveryLocation: jobData.deliveryLocation
                };

                jobs.set(job.name, job);
            }
        }

        const playerData = await Core.GetPlayerData(player);
        let vipBonus = 0;
        let tempBonus = 0;

        if (playerData) {
            const vipConfig = getActiveVip(playerData);
            if (vipConfig && vipConfig.jobBonus > 0) vipBonus = vipConfig.jobBonus;
            tempBonus = getTempJobBoost(playerData);
        }

        const jobList: TruckingJob[] = [];
        for (const globalJob of jobs.values()) {
            let finalPayout = globalJob.payout;
            if (vipBonus > 0) finalPayout += globalJob.payout * vipBonus;
            if (tempBonus > 0) finalPayout += globalJob.payout * tempBonus;

            jobList.push({
                ...globalJob,
                payout: Math.floor(finalPayout)
            });
        }

        // Send jobs to client
        player.call('client:trucking:receiveJobs', [JSON.stringify(jobList)]);

        // Load player stats
        if (playerData) {
            const statsRecord = await TruckingStats.findOne({
                where: { userId: playerData.id }
            });

            const statsData = statsRecord ? statsRecord.get({ plain: true }) as any : null;

            const stats = {
                deliveriesCompleted: statsData?.deliveriesCompleted || 0,
                totalEarned: statsData?.totalEarned || 0,
                currentHours: Math.ceil(playerData.hours || 0)
            };

            player.call('client:trucking:receiveStats', [JSON.stringify(stats)]);
        }

        console.log(`[TRUCKING] Sent ${jobList.length} jobs to player ${player.name}`);
    } catch (error) {
        console.error('[TRUCKING] Error loading jobs:', error);
    }
});

// ===== Start Job =====
mp.events.add('server:trucking:startJob', async (player: PlayerMp, jobName: string) => {
    try {
        // Check global cooldown
        const now = Date.now();
        const cooldownMs = (Config.Trucking.jobStartCooldownSeconds || 60) * 1000;
        const elapsed = now - lastJobStartTime;
        if (elapsed < cooldownMs) {
            const remaining = Math.ceil((cooldownMs - elapsed) / 1000);
            player.call('Notifications:Show', ['error', 'Tirist', `Jobul este în cooldown! Mai așteaptă ${remaining} secunde.`]);
            return;
        }

        // Check if player already has active job
        if (activeJobs.has(player.id)) {
            player.call('Notifications:Show', ['error', 'Tirist', 'Ai deja un job activ!']);
            return;
        }

        const job = jobs.get(jobName);
        if (!job) {
            player.call('Notifications:Show', ['error', 'Tirist', 'Job invalid!']);
            return;
        }

        const playerData = await Core.GetPlayerData(player);
        if (!playerData) return;

        // Check hours requirement
        if (Math.ceil(playerData.hours || 0) < job.hoursRequired) {
            player.call('Notifications:Show', ['error', 'Tirist', `Ai nevoie de cel puțin ${job.hoursRequired} luni în oraș pentru acest job!`]);
            return;
        }

        // --- Server-side spawn blocking ---
        const spawnPos = new mp.Vector3(job.truckSpawn.x, job.truckSpawn.y, job.truckSpawn.z);
        const minSpawnDist = 3.0;
        let spawnBlocked = false;

        mp.vehicles.forEach(v => {
            if (spawnBlocked) return;
            if (v.dimension === player.dimension && v.dist(spawnPos) < minSpawnDist) {
                spawnBlocked = true;
            }
        });
        mp.players.forEach(p => {
            if (spawnBlocked) return;
            if (p.dimension === player.dimension && p.id !== player.id && p.dist(spawnPos) < minSpawnDist) {
                spawnBlocked = true;
            }
        });

        if (spawnBlocked) {
            player.call('Notifications:Show', ['error', 'Tirist', 'Zona de spawn este ocupată! Mută vehiculele din zonă.']);
            return;
        }

        // Also check trailer spawn if applicable
        if (job.trailer && job.trailerSpawn) {
            const trailerPos = new mp.Vector3(job.trailerSpawn.x, job.trailerSpawn.y, job.trailerSpawn.z);
            mp.vehicles.forEach(v => {
                if (spawnBlocked) return;
                if (v.dimension === player.dimension && v.dist(trailerPos) < minSpawnDist) {
                    spawnBlocked = true;
                }
            });
            if (spawnBlocked) {
                player.call('Notifications:Show', ['error', 'Tirist', 'Zona de spawn pentru remorcă este ocupată!']);
                return;
            }
        }

        // Spawn truck at spawn location
        const truck = mp.vehicles.new(mp.joaat(job.vehicleModel), new mp.Vector3(job.truckSpawn.x, job.truckSpawn.y, job.truckSpawn.z), {
            heading: job.truckSpawn.heading,
            numberPlate: 'TIRIST',
            color: [[300, 300], [300, 300]],
            dimension: player.dimension
        });

        truck.controller = player;

        if (!truck) {
            player.call('Notifications:Show', ['error', 'Tirist', 'Eroare la spawning vehicul!']);
            return;
        }

        // Auto-start engine
        truck.engine = true;
        truck.setVariable('engine', true);
        truck.setVariable('isJobVehicle', true);

        let trailerUid: string | undefined;

        // Spawn trailer if job requires it
        if (job.trailer && job.trailerSpawn && job.trailerModel) {
            trailerUid = TrailerServer.spawnTrailerAtCoords(
                job.trailerModel,
                job.trailerSpawn.x,
                job.trailerSpawn.y,
                job.trailerSpawn.z,
                job.trailerSpawn.heading
            );

            console.log(`[TRUCKING] Spawned trailer ${trailerUid} for job ${jobName}`);
        }

        // Set global cooldown timestamp
        lastJobStartTime = Date.now();

        // Track active job
        activeJobs.set(player.id, {
            player,
            job,
            vehicle: truck,
            trailerUid
        });

        // Fetch dynamic boosted payout for current player start message
        let boostedPayout = job.payout;
        const vipConfig = getActiveVip(playerData);
        if (vipConfig && vipConfig.jobBonus > 0) boostedPayout += job.payout * vipConfig.jobBonus;
        const tempB = getTempJobBoost(playerData);
        if (tempB > 0) boostedPayout += job.payout * tempB;
        boostedPayout = Math.floor(boostedPayout);

        // Send job data to client
        const jobData = {
            name: job.name,
            deliveryLocation: job.deliveryLocation,
            truckSpawn: job.truckSpawn,
            hasTrailer: job.trailer,
            payout: boostedPayout
        };

        player.call('client:trucking:jobStarted', [JSON.stringify(jobData)]);

        console.log(`[TRUCKING] Player ${player.name} started job: ${jobName}`);
    } catch (error) {
        console.error('[TRUCKING] Error starting job:', error);
    }
});

// ===== Complete Delivery =====
mp.events.add('server:trucking:completeDelivery', async (player: PlayerMp) => {
    try {
        const activeJob = activeJobs.get(player.id);
        if (!activeJob) return;

        const { job } = activeJob;

        // Check if player is in job vehicle
        if (!player.vehicle || player.vehicle !== activeJob.vehicle) {
            player.call('client:trucking:jobCancelled', ['Trebuie să fii în vehiculul de job!']);
            return;
        }

        // Delete trailer if job had one
        if (activeJob.trailerUid) {
            TrailerServer.deleteTrailer(activeJob.trailerUid);
        }

        // Give player money
        const playerData = await Core.GetPlayerData(player);
        let payout = job.payout;

        if (playerData) {
            if (!playerData.money) playerData.money = { cash: 0, bank: 0 };

            // Apply VIP job bonus
            const vipConfig = getActiveVip(playerData);
            if (vipConfig && vipConfig.jobBonus > 0) {
                payout += (job.payout * vipConfig.jobBonus);
            }

            // Apply Temp Job Boost (from referral)
            const tempBoost = getTempJobBoost(playerData);
            if (tempBoost > 0) {
                payout += (job.payout * tempBoost);
            }

            payout = Math.floor(payout);

            activeJob.pendingPayout = payout;

            // Note: Stats are updated when receiving the money in finishJob now
        }

        // Notify client with the actual paid out math
        player.call('client:trucking:deliveryCompleted', [payout]);

        console.log(`[TRUCKING] Player ${player.name} completed delivery for job ${job.name}`);
    } catch (error) {
        console.error('[TRUCKING] Error completing delivery:', error);
    }
});

// ===== Finish Job (Return to HQ) =====
mp.events.add('server:trucking:finishJob', (player: PlayerMp) => {
    try {
        const activeJob = activeJobs.get(player.id);
        if (!activeJob) return;

        const payout = activeJob.pendingPayout || 0;

        // Reward player if payout pending
        if (payout > 0) {
            Core.GetPlayerData(player).then(async (playerData) => {
                if (playerData) {
                    if (!playerData.money) playerData.money = { cash: 0, bank: 0 };
                    playerData.money.cash += payout;
                    await Core.SavePlayer(player, playerData);
                    await Core.SavePlayerToDatabase(player);

                    // Update stats
                    await TruckingStats.upsert({
                        userId: playerData.id,
                        deliveriesCompleted: 1,
                        totalEarned: payout
                    });
                    const existingStats = await TruckingStats.findOne({ where: { userId: playerData.id } });
                    if (existingStats) {
                        const currentStats = existingStats.get({ plain: true }) as any;
                        await existingStats.update({
                            deliveriesCompleted: currentStats.deliveriesCompleted + 1,
                            totalEarned: currentStats.totalEarned + payout
                        });
                    }
                }
            });
        }

        // Delete vehicle
        if (activeJob.vehicle && mp.vehicles.exists(activeJob.vehicle)) {
            activeJob.vehicle.destroy();
        }

        // Remove from active jobs
        activeJobs.delete(player.id);

        player.call('client:trucking:jobFinished', [payout]);

        console.log(`[TRUCKING] Player ${player.name} finished job`);
    } catch (error) {
        console.error('[TRUCKING] Error finishing job:', error);
    }
});

// ===== Fail Job =====
mp.events.add('server:trucking:failJob', (player: PlayerMp, reason: string) => {
    try {
        const activeJob = activeJobs.get(player.id);
        if (!activeJob) return;

        // Delete vehicle
        if (activeJob.vehicle && mp.vehicles.exists(activeJob.vehicle)) {
            activeJob.vehicle.destroy();
        }

        // Delete trailer if exists
        if (activeJob.trailerUid) {
            TrailerServer.deleteTrailer(activeJob.trailerUid);
        }

        // Remove from active jobs
        activeJobs.delete(player.id);

        player.call('client:trucking:jobCancelled', [reason]);

        console.log(`[TRUCKING] Player ${player.name} failed job: ${reason}`);
    } catch (error) {
        console.error('[TRUCKING] Error failing job:', error);
    }
});

// ===== Cleanup on Player Quit/Death =====
function cleanupJob(player: PlayerMp) {
    const activeJob = activeJobs.get(player.id);
    if (!activeJob) return;

    // Delete vehicle
    if (activeJob.vehicle && mp.vehicles.exists(activeJob.vehicle)) {
        activeJob.vehicle.destroy();
    }

    // Delete trailer if exists
    if (activeJob.trailerUid) {
        TrailerServer.deleteTrailer(activeJob.trailerUid);
    }

    // Remove from active jobs
    activeJobs.delete(player.id);
}

mp.events.add('playerQuit', cleanupJob);
mp.events.add('playerDeath', cleanupJob);

// ===== Cleanup When Job Vehicle Is Destroyed =====
mp.events.add('vehicleDestroyed', (vehicle: VehicleMp) => {
    for (const [playerId, activeJob] of activeJobs) {
        if (activeJob.vehicle === vehicle) {
            const player = activeJob.player;

            // Delete trailer if exists
            if (activeJob.trailerUid) {
                TrailerServer.deleteTrailer(activeJob.trailerUid);
            }

            activeJobs.delete(playerId);

            if (mp.players.exists(player)) {
                player.call('client:trucking:jobCancelled', ['Vehiculul de job a fost distrus!']);
            }

            console.log(`[TRUCKING] Job vehicle destroyed for player ${player.name}, job cancelled`);
            break;
        }
    }
});

console.log('[TRUCKING] Trucking job system loaded');