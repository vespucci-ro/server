// client:
// {x: -512.00244140625, y: 5260.29296875, z: 80.60780334472656, h: 157.1168975830078} delivery pos

import { Core } from "@/core"
import { blipManager } from ".."
import trailerManager from "@/vehicles/trailer_sync"


// Setăm blip pe null inițial pentru a evita erorile
let blip: BlipMp | null = null;
let toldToDetach = false;

let job_status = {
    hasTrailerAttached: false,
    toDelivery: false,
    isParkedWell: false,
    currentTrailerUid: null as string | null,
    trailerHandle: 0,          // native handle latched once trailer is attached
    truckHandle: 0,            // native handle of the job truck
}
let lastTrailerExistCheck = 0;
let lastTruckExistCheck = 0;
//{x: -509.6956481933594, y: 5265.6611328125, z: 80.61001586914062, h: -22.4079647064209}
const destPos = new mp.Vector3(-509.6956481933594, 5265.6611328125, 80.61001586914062);
const destHeading = -22.4079647064209;

mp.events.add('render', () => {
    // Client-side TRUCK existence check (throttled to every 3s)
    if (job_status.truckHandle !== 0) {
        const nowTruck = Date.now();
        if (nowTruck - lastTruckExistCheck > 3000) {
            lastTruckExistCheck = nowTruck;
            if (!mp.game.entity.doesExist(job_status.truckHandle)) {
                if (blip) { blip.setRoute(false); blip.destroy(); blip = null; }
                job_status.hasTrailerAttached = false;
                job_status.toDelivery = false;
                job_status.isParkedWell = false;
                job_status.currentTrailerUid = null;
                job_status.trailerHandle = 0;
                job_status.truckHandle = 0;
                toldToDetach = false;
                mp.events.callRemote('job:stop');
                Core.Subtitle(`^#ff3251 Transporturi Forestiere^#ffffff : Camionul a disparut! Jobul a fost anulat.`, 5000);
                return;
            }
        }
    }

    // Client-side trailer existence check (throttled to every 3s)
    if (job_status.hasTrailerAttached && job_status.trailerHandle !== 0) {
        const nowCheck = Date.now();
        if (nowCheck - lastTrailerExistCheck > 3000) {
            lastTrailerExistCheck = nowCheck;
            if (!mp.game.entity.doesExist(job_status.trailerHandle)) {
                if (blip) { blip.setRoute(false); blip.destroy(); blip = null; }
                job_status.hasTrailerAttached = false;
                job_status.toDelivery = false;
                job_status.isParkedWell = false;
                job_status.currentTrailerUid = null;
                job_status.trailerHandle = 0;
                job_status.truckHandle = 0;
                toldToDetach = false;
                mp.events.callRemote('job:stop');
                Core.Subtitle(`^#ff3251 Transporturi Forestiere^#ffffff : Remorca a disparut! Jobul a fost anulat.`, 5000);
                return;
            }
        }
    }

    if (job_status.toDelivery) {
        const playerPos = mp.players.local.position;
        const dist = mp.game.gameplay.getDistanceBetweenCoords(
            playerPos.x, playerPos.y, playerPos.z,
            destPos.x, destPos.y, destPos.z,
            true
        );

        if (dist < 50) {
            let r = 255, g = 0, b = 0;

            if (mp.players.local.vehicle) {
                let trailerHandle = mp.players.local.vehicle.getTrailer(0);
                if (trailerHandle !== 0) {
                    let trailerHeading = mp.game.entity.getHeading(trailerHandle);
                    let diff = Math.abs(trailerHeading - destHeading);
                    diff = Math.min(diff, 360 - diff);

                    if (diff < 15 && dist < 15) {
                        r = 0; g = 255; b = 0;
                        job_status.isParkedWell = true;

                        if (!toldToDetach) {
                            Core.Subtitle(`^#00de43 Transporturi Forestiere^#ffffff : Remorca este asezata perfect! Apasa ^#00de43 H^#ffffff pentru a o detasa.`, 7000);
                            toldToDetach = true;
                        }
                    } else if (diff < 45 && dist < 20) {
                        r = 255; g = 255; b = 0;
                        toldToDetach = false;
                        job_status.isParkedWell = false;
                    } else {
                        toldToDetach = false;
                        job_status.isParkedWell = false;
                    }
                } else {
                    toldToDetach = false;
                }
            } else {
                toldToDetach = false;
            }

            // Marker Type 30 (Cylinder/Circle) - rotation 90 on X or Y makes it horizontal
            mp.game.graphics.drawMarker(
                30,
                destPos.x, destPos.y, destPos.z - 0.95,
                0, 0, 0,
                90, 0, 0, // 90 degree pitch makes it horizontal on the ground
                8.0, 8.0, 2.0,
                r, g, b, 150,
                false, false, 0, false, null as any, null as any, false
            );
        }
    }
});

mp.events.add('job:transportforestier:start', (x: number, y: number, z: number, trailerUid: string) => {
    if (blip) {
        blip.setRoute(false);
        blip.destroy();
        blip = null; // Golim variabila după ștergere
    }

    // Latch the truck handle for client-side existence checks
    if (mp.players.local.vehicle) {
        job_status.truckHandle = mp.players.local.vehicle.handle;
    }

    blip = blipManager.createBlip('Remorca', new mp.Vector3(x, y, z), 479, 25, 0.9, true)

    blip.setRoute(true)
    blip.setRouteColour(25)

    job_status.hasTrailerAttached = false;
    job_status.toDelivery = false;
    job_status.isParkedWell = false;
    job_status.currentTrailerUid = trailerUid;
    toldToDetach = false;

    Core.Subtitle(`^#00de43 Transporturi Forestiere^#ffffff : Mergi la locatia marcata pe harta, acolo se afla urmatoarea remorca.`, 5000)
})

trailerManager.on('attach', (_uid: string, _truckId: number) => {
    // Procesăm doar remorcile din jobul curent
    if (_uid !== job_status.currentTrailerUid) return;

    // Latch the trailer native handle for client-side existence checks
    const truck = mp.vehicles.atRemoteId(_truckId);
    if (truck) job_status.trailerHandle = truck.getTrailer(0);

    mp.game.audio.playSoundFrontend(-1, "CONFIRM_BEEP", "HUD_MINI_GAME_SOUNDSET", true);

    Core.Subtitle(`^#00de43 Transporturi Forestiere^#ffffff : Remorca atasata. Mergi la fabrica de produse lemnoase.`, 5000)

    if (blip) {
        blip.setRoute(false);
        blip.destroy();
        blip = null; // Golim variabila după ștergere
    }

    blip = blipManager.createBlip('Fabrica', destPos, 479, 25, 0.9, true)

    blip.setRoute(true)
    blip.setRouteColour(25)

    job_status.hasTrailerAttached = true;
    job_status.toDelivery = true;
    toldToDetach = false;
})

trailerManager.on('detach', (_uid: string) => {
    // Procesăm doar remorcile din jobul curent
    if (_uid !== job_status.currentTrailerUid) return;

    if (job_status.toDelivery && job_status.isParkedWell) {
        mp.game.audio.playSoundFrontend(-1, "CONFIRM_BEEP", "HUD_MINI_GAME_SOUNDSET", true);
        Core.Subtitle(`^#00de43 Transporturi Forestiere^#ffffff : Remorca parcata si detasata cu succes.`, 5000);

        if (blip) {
            blip.setRoute(false);
            blip.destroy();
            blip = null; // Golim variabila după ștergere
        }

        job_status.toDelivery = false;
        job_status.hasTrailerAttached = false;
        job_status.isParkedWell = false;
        job_status.currentTrailerUid = null;
        job_status.trailerHandle = 0;
        job_status.truckHandle = 0;
        toldToDetach = false;

        mp.events.callRemote('job:transportforestier:finish');
    } else {
        mp.game.audio.playSoundFrontend(-1, "CONFIRM_BEEP", "HUD_MINI_GAME_SOUNDSET", true);
        Core.Subtitle(`^#00de43 Transporturi Forestiere^#ffffff : Remorca detasata.`, 5000);
    }
})

// Serverul trimite lista de spawn-uri posibile; clientul verific\u0103 ce vehicule exist\u0103 local
// \u0219i r\u0103spunde cu indexul primului loc liber (sau -1 dac\u0103 toate sunt ocupate).
mp.events.add('job:transportforestier:checkSpawns', (spawnsJson: string) => {
    const spawns: Array<{ x: number; y: number; z: number }> = JSON.parse(spawnsJson);
    const MIN_DIST = 12;

    let chosenIndex = -1;
    for (let i = 0; i < spawns.length; i++) {
        const spawn = spawns[i];
        let occupied = false;
        mp.vehicles.forEach((vehicle: VehicleMp) => {
            if (occupied) return;
            const pos = vehicle.position;
            const dx = pos.x - spawn.x, dy = pos.y - spawn.y, dz = pos.z - spawn.z;
            if (Math.sqrt(dx * dx + dy * dy + dz * dz) < MIN_DIST) occupied = true;
        });
        if (!occupied) {
            chosenIndex = i;
            break;
        }
    }

    mp.events.callRemote('job:transportforestier:spawnChosen', chosenIndex);
});

mp.events.add('job:transportforestier:completedAll', () => {
    if (blip) {
        blip.setRoute(false);
        blip.destroy();
        blip = null; // Golim variabila după ștergere
    }

    job_status.toDelivery = false;
    job_status.hasTrailerAttached = false;
    job_status.isParkedWell = false;
    job_status.currentTrailerUid = null;
    job_status.trailerHandle = 0;
    job_status.truckHandle = 0;
    toldToDetach = false;

    mp.game.audio.playSoundFrontend(-1, "FLIGHT_SCHOOL_LESSON_PASSED", "HUD_AWARDS", true);
    Core.Subtitle(`^#00de43 Transporturi Forestiere^#ffffff : Ai livrat toate remorcile! Munca ta pe astazi a luat sfarsit.`, 7000);
});

// Job stopped externally (death / quit / stop button) — silent cleanup, no reward message
mp.events.add('job:transportforestier:stopped', () => {
    if (blip) {
        blip.setRoute(false);
        blip.destroy();
        blip = null;
    }

    job_status.toDelivery = false;
    job_status.hasTrailerAttached = false;
    job_status.isParkedWell = false;
    job_status.currentTrailerUid = null;
    job_status.trailerHandle = 0;
    job_status.truckHandle = 0;
    toldToDetach = false;
});