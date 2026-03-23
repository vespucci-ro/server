// Client-side Finger Pointing System
// Adapted to use the server's animation sync system

// Helper to get player by remote ID
function getPlayerByRemoteId(remoteId: number): PlayerMp | null {
    const playersAny = mp.players;
    if (playersAny.atRemoteId) {
        return playersAny.atRemoteId(remoteId) as PlayerMp;
    }
    let found: PlayerMp | null = null;
    mp.players.forEach((p: PlayerMp) => {
        if (p.remoteId === remoteId) {
            found = p;
        }
    });
    return found;
}

// Pointing state management
const pointing = {
    active: false,
    interval: null as ReturnType<typeof setInterval> | null,
    lastSent: 0,
    gameplayCam: mp.cameras.new("gameplay"),

    start: async function () {
        if (this.active) return;

        this.active = true;

        // Request animation dictionary
        mp.game.streaming.requestAnimDict("anim@mp_point");

        let retries = 0;
        while (!mp.game.streaming.hasAnimDictLoaded("anim@mp_point")) {
            if (retries > 50) {
                this.active = false;
                return;
            }
            await mp.game.waitAsync(10);
            retries++;
        }

        // Setup pointing animation
        mp.game.invoke("0x0725a4ccfded9a70", mp.players.local.handle, 0, 1, 1, 1);
        mp.players.local.setConfigFlag(36, true);
        mp.players.local.taskMoveNetwork(
            "task_mp_pointing",
            0.5,
            false,
            "anim@mp_point",
            24
        );
        mp.game.streaming.removeAnimDict("anim@mp_point");

        // Start update loop
        this.interval = setInterval(this.process.bind(this), 0);

        // Notify server that pointing started
        mp.events.callRemote("fingerpointing:start");
    },

    stop: function () {
        if (!this.active) return;

        if (this.interval) {
            clearInterval(this.interval);
            this.interval = null;
        }

        this.active = false;

        // Stop animation
        mp.game.invoke("0xd01015c7316ae176", mp.players.local.handle, "Stop");

        if (!mp.players.local.isInjured()) {
            mp.players.local.clearSecondaryTask();
        }

        if (!mp.players.local.isInAnyVehicle(true)) {
            mp.game.invoke(
                "0x0725a4ccfded9a70",
                mp.players.local.handle,
                1,
                1,
                1,
                1
            );
        }

        mp.players.local.setConfigFlag(36, false);
        mp.players.local.clearSecondaryTask();

        // Notify server that pointing stopped
        mp.events.callRemote("fingerpointing:stop");
    },

    getRelativePitch: function (): number {
        const camRot = this.gameplayCam.getRot(2);
        return camRot.x - mp.players.local.getPitch();
    },

    process: function () {
        if (!this.active) return;

        mp.game.invoke("0x921ce12c489c4c41", mp.players.local.handle);

        let camPitch = this.getRelativePitch();

        // Clamp pitch
        if (camPitch < -70.0) {
            camPitch = -70.0;
        } else if (camPitch > 42.0) {
            camPitch = 42.0;
        }
        camPitch = (camPitch + 70.0) / 112.0;

        let camHeading = mp.game.cam.getGameplayCamRelativeHeading();
        const cosCamHeading = mp.game.system.cos(camHeading);
        const sinCamHeading = mp.game.system.sin(camHeading);

        // Clamp heading
        if (camHeading < -180.0) {
            camHeading = -180.0;
        } else if (camHeading > 180.0) {
            camHeading = 180.0;
        }
        camHeading = (camHeading + 180.0) / 360.0;

        // Calculate pointing target
        const coords = mp.players.local.getOffsetFromGivenWorldCoords(
            cosCamHeading * -0.2 - sinCamHeading * (0.4 * camHeading + 0.3),
            sinCamHeading * -0.2 + cosCamHeading * (0.4 * camHeading + 0.3),
            0.6
        );

        const blocked = typeof mp.raycasting.testPointToPoint(
            new mp.Vector3(coords.x, coords.y, coords.z - 0.2),
            new mp.Vector3(coords.x, coords.y, coords.z + 0.2),
            mp.players.local.handle,
            7
        ) !== "undefined";

        // Update animation parameters
        mp.game.invoke(
            "0xd5bb4025ae449a4e",
            mp.players.local.handle,
            "Pitch",
            camPitch
        );
        mp.game.invoke(
            "0xd5bb4025ae449a4e",
            mp.players.local.handle,
            "Heading",
            camHeading * -1.0 + 1.0
        );
        mp.game.invoke(
            "0xb0a6cfd2c69c1088",
            mp.players.local.handle,
            "isBlocked",
            blocked
        );
        mp.game.invoke(
            "0xb0a6cfd2c69c1088",
            mp.players.local.handle,
            "isFirstPerson",
            mp.game.invoke(
                "0xee778f8c7e1142e2",
                mp.game.invoke("0x19cafa3c87f7c2ff")
            ) == 4
        );

        // Sync to server every 100ms
        if (Date.now() - this.lastSent > 100) {
            this.lastSent = Date.now();
            mp.events.callRemote("fingerpointing:update", camPitch, camHeading);
        }
    },
};

// Receive pointing updates from other players
mp.events.add("fingerpointing:syncUpdate", async (remoteId: number, camPitch: number, camHeading: number) => {
    const netPlayer = getPlayerByRemoteId(remoteId);
    if (!netPlayer || netPlayer === mp.players.local) return;

    // Track last received time
    (netPlayer as any).lastReceivedPointing = Date.now();

    // Initialize pointing for this player if not already started
    if (!(netPlayer as any).pointingInterval) {
        (netPlayer as any).pointingInterval = setInterval(() => {
            if (Date.now() - (netPlayer as any).lastReceivedPointing > 1000) {
                // Stop pointing if no updates received
                clearInterval((netPlayer as any).pointingInterval);
                (netPlayer as any).lastReceivedPointing = undefined;
                (netPlayer as any).pointingInterval = undefined;

                mp.game.invoke("0xd01015c7316ae176", netPlayer.handle, "Stop");

                if (!netPlayer.isInAnyVehicle(true)) {
                    mp.game.invoke("0x0725a4ccfded9a70", netPlayer.handle, 1, 1, 1, 1);
                }
                netPlayer.setConfigFlag(36, false);
            }
        }, 500);

        // Start pointing animation
        mp.game.streaming.requestAnimDict("anim@mp_point");

        let retries = 0;
        while (!mp.game.streaming.hasAnimDictLoaded("anim@mp_point")) {
            if (retries > 50) return;
            await mp.game.waitAsync(10);
            retries++;
        }

        mp.game.invoke("0x0725a4ccfded9a70", netPlayer.handle, 0, 1, 1, 1);
        netPlayer.setConfigFlag(36, true);
        netPlayer.taskMoveNetwork("task_mp_pointing", 0.5, false, "anim@mp_point", 24);
        mp.game.streaming.removeAnimDict("anim@mp_point");
    }

    // Update pointing direction
    mp.game.invoke("0xd5bb4025ae449a4e", netPlayer.handle, "Pitch", camPitch);
    mp.game.invoke("0xd5bb4025ae449a4e", netPlayer.handle, "Heading", camHeading * -1.0 + 1.0);
    mp.game.invoke("0xb0a6cfd2c69c1088", netPlayer.handle, "isBlocked", 0);
    mp.game.invoke("0xb0a6cfd2c69c1088", netPlayer.handle, "isFirstPerson", 0);
});

// Keybind: B key (0x42) to start/stop pointing
mp.keys.bind(0x42, true, () => {
    if (!mp.gui.cursor.visible) {
        pointing.start();
    }
});

mp.keys.bind(0x42, false, () => {
    pointing.stop();
});
