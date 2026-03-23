import { blipManager } from "..";

let speedCams = [
    {
        "name": "camere",
        "x": -70.50556945800781,
        "y": -935.535400390625,
        "z": 40.25206756591797,
        "heading": -112.40243530273438,
        "timestamp": "2026-03-03T21:01:03.720Z"
    },
    {
        "name": "camere",
        "x": 225.56533813476562,
        "y": -1041.855712890625,
        "z": 38.906211853027344,
        "heading": 68.44022369384766,
        "timestamp": "2026-03-03T21:01:09.457Z"
    },
    {
        "name": "camere",
        "x": 404.7379455566406,
        "y": -577.6392211914062,
        "z": 35.32677459716797,
        "heading": -26.332727432250977,
        "timestamp": "2026-03-03T21:01:13.733Z"
    },
    {
        "name": "camere",
        "x": 65.90819549560547,
        "y": -679.029052734375,
        "z": 53.53496170043945,
        "heading": 156.66998291015625,
        "timestamp": "2026-03-03T21:01:19.946Z"
    },
    {
        "name": "camere",
        "x": -260.07171630859375,
        "y": -660.8361206054688,
        "z": 47.717132568359375,
        "heading": 86.22483825683594,
        "timestamp": "2026-03-03T21:01:23.208Z"
    },
    {
        "name": "camere",
        "x": -686.5942993164062,
        "y": -654.4134521484375,
        "z": 41.63749694824219,
        "heading": 89.22140502929688,
        "timestamp": "2026-03-03T21:01:25.791Z"
    },
    {
        "name": "camere",
        "x": -1075.885498046875,
        "y": -755.6139526367188,
        "z": 29.235788345336914,
        "heading": 134.94342041015625,
        "timestamp": "2026-03-03T21:01:28.805Z"
    },
    {
        "name": "camere",
        "x": -1386.9083251953125,
        "y": -392.9796447753906,
        "z": 49.210784912109375,
        "heading": -64.58910369873047,
        "timestamp": "2026-03-03T21:01:37.133Z"
    },
    {
        "name": "camere",
        "x": -941.8915405273438,
        "y": -148.3377227783203,
        "z": 49.2630615234375,
        "heading": -61.306068420410156,
        "timestamp": "2026-03-03T21:01:42.624Z"
    },
    {
        "name": "camere",
        "x": -358.8450927734375,
        "y": -11.817115783691406,
        "z": 52.281978607177734,
        "heading": -105.19462585449219,
        "timestamp": "2026-03-03T21:01:47.090Z"
    },
    {
        "name": "camere",
        "x": -51.37820816040039,
        "y": -121.806884765625,
        "z": 70.50106811523438,
        "heading": -110.07623291015625,
        "timestamp": "2026-03-03T21:01:49.790Z"
    },
    {
        "name": "camere",
        "x": 387.8416442871094,
        "y": -280.40789794921875,
        "z": 63.40594482421875,
        "heading": -109.58921813964844,
        "timestamp": "2026-03-03T21:01:52.115Z"
    },
    {
        "name": "camere",
        "x": 602.5653076171875,
        "y": -373.17669677734375,
        "z": 49.639095306396484,
        "heading": -114.6197738647461,
        "timestamp": "2026-03-03T21:01:54.194Z"
    },
    {
        "name": "camere",
        "x": -28.57219696044922,
        "y": 261.585205078125,
        "z": 111.97747039794922,
        "heading": 95.3405990600586,
        "timestamp": "2026-03-03T21:02:05.069Z"
    },
    {
        "name": "camere",
        "x": -435.968505859375,
        "y": 243.8950653076172,
        "z": 89.07234191894531,
        "heading": 78.94824981689453,
        "timestamp": "2026-03-03T21:02:07.989Z"
    },
    {
        "name": "camere",
        "x": -1816.801025390625,
        "y": 754.8724365234375,
        "z": 140.2021942138672,
        "heading": -50.32246780395508,
        "timestamp": "2026-03-03T21:02:17.731Z"
    }
]

let speedColshapes = [] as any;

mp.events.add('Core:PlayerReady', () => {
    speedCams.forEach(cam => {
        let shape = mp.colshapes.newCircle(cam.x, cam.y, 50)
        speedColshapes.push(shape)

        blipManager.createBlip('Camera Radar', new mp.Vector3(cam.x, cam.y, cam.z), 184, 1, 0.3, true)
    })
})

let SPEED_THRESHOLD_KMH = 120;
let PRICE_PER_ONEHUNDRED = 2000;
let MAX_SPEEDCAM_FINE = 2000;

mp.events.add('playerEnterColshape', (shape) => {
    if (speedColshapes.includes(shape)) {
        let player = mp.players.local;

        // 2. Verificăm dacă jucătorul este la volanul unui vehicul
        if (player.vehicle && player.vehicle.getPedInSeat(-1) === player.handle) {

            // 3. Calculăm viteza în KM/H
            let velocity = player.vehicle.getSpeed();
            let curSpeedKmh = Math.floor(velocity * 3.6);

            if (curSpeedKmh > SPEED_THRESHOLD_KMH) {
                // Calculăm amenda bazat pe diferența de viteză
                let speedDiff = curSpeedKmh - SPEED_THRESHOLD_KMH;
                let fine = Math.floor(speedDiff / 10) * (PRICE_PER_ONEHUNDRED / 10); // Exemplu ajustat
                fine = Math.min(fine, MAX_SPEEDCAM_FINE);

                mp.events.callRemote('SpeedCam:Fine', fine);
            }
        }
    }
});

mp.events.add('playerExitColshape', (shape) => {
    if (speedColshapes.includes(shape)) {

    }
})