
import { Core } from "@/core";
import { Job } from ".";

let jobVehs = new Map<number, VehicleMp>();
let lastCurierStart = 0;

Job.Register({
    name: 'Curierat',
    description: 'Va trebui sa incarci colete si sa le livrezi la locatiile de pe GPS.',
    color: 'text-cyan-300',
    position: new mp.Vector3(83.5939, 135.2325, 80.5335),
    blip: {
        sprite: 853,
        color: 7,
        scale: 0.9,
        shortRange: true
    },
    features: [
        { name: "Salariu", icon: "fa-solid fa-dollar-sign", color: "green-400", value: "Variabil" },
        { name: "Vehicul", icon: "fa-solid fa-truck", color: "red-500", value: "Boxville" }
    ],
    async onStart(player: PlayerMp) {
        const now = Date.now();
        if (now - lastCurierStart < 120000) {
            const remaining = Math.ceil((120000 - (now - lastCurierStart)) / 1000);
            Core.Notification(player, 'error', 'Curier', `Trebuie să aștepți ${remaining} secunde pentru a începe munca din nou.`);
            return;
        }

        const spawnPos = new mp.Vector3(61.8231, 125.1485, 79.1109);
        let isAreaFree = await Core.IsAreaFree(player, spawnPos, 5);

        if (!isAreaFree) {
            Core.Notification(player, 'error', 'Curier', 'Parcarea este ocupata.');
            return;
        }

        lastCurierStart = Date.now();

        let jobveh = mp.vehicles.new(mp.joaat('nspeedo'), spawnPos, {
            heading: 159.57,
            numberPlate: "CURIER",
            dimension: player.dimension
        });
        jobveh.setVariable('isJobVehicle', true);

        jobveh.livery = 3;
        // Track by player ID to avoid reference issues
        jobVehs.set(player.id, jobveh);

        // Wait for spawn and call client
        setTimeout(() => {
            if (mp.vehicles.exists(jobveh)) {
                player.call('Curier:Start', [jobveh.id]);
                Core.Notification(player, 'info', 'Curier', 'Incarca coletele in spatele masinii.');
            }
        }, 500);
    },
    onStop(player: PlayerMp) {
        let jobveh = jobVehs.get(player.id);
        if (jobveh && mp.vehicles.exists(jobveh)) {
            jobveh.destroy();
        }
        jobVehs.delete(player.id);
        player.call('jobStopped');
    },
});

mp.events.add('Curier:BackToSediu', async (player: PlayerMp, delivered: number) => {
    let jobveh = jobVehs.get(player.id);
    if (jobveh && mp.vehicles.exists(jobveh)) {
        jobveh.destroy();
    }
    jobVehs.delete(player.id);
    Job.Stop(player);

    let PAY_PER_DELIVERY = 900;
    let money = delivered * PAY_PER_DELIVERY;
    let pData = await Core.GetPlayerData(player)
    pData.money.cash += money;
    await Core.SavePlayerToDatabase(player, pData);
    Core.Notification(player, 'success', 'Curier', `Ai livrat ${delivered} colete si ai primit ${Core.FormatMoney(money)}$`);
});