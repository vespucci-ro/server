// sv-side

mp.events.add('server:playSyncedAnimation', (
    player: PlayerMp,
    targetId: number,
    dict: string,
    name: string,
    speed: number = 8.0,
    speedMultiplier: number = 8.0,
    duration: number = -1,
    flag: number = 1,
    playbackRate: number = 0.0,
    lockX: boolean = false,
    lockY: boolean = false,
    lockZ: boolean = false
) => {
    let targetPlayer = mp.players.at(targetId);
    if (!targetPlayer || !mp.players.exists(targetPlayer)) {
        targetPlayer = player;
    }

    mp.players.callInRange(targetPlayer.position, 100, 'client:playSyncedAnimation', [
        targetPlayer.id,
        dict,
        name,
        speed,
        speedMultiplier,
        duration,
        flag,
        playbackRate,
        lockX,
        lockY,
        lockZ
    ]);
});

// Wrapper for handcuffs logic
mp.events.add('handcuffs:syncAnim', (player: PlayerMp, targetId: number, dict: string, name: string, ...args: any[]) => {
    mp.events.call('server:playSyncedAnimation', player, targetId, dict, name, ...args);
});

// Store active scenario objects: targetPlayerId -> ObjectMp
const activeScenarioObjects = new Map<number, ObjectMp>();

// Stop animation sync handler
mp.events.add('server:stopSyncedAnimation', (player: PlayerMp, targetId: number) => {
    let targetPlayer = mp.players.at(targetId);
    if (!targetPlayer || !mp.players.exists(targetPlayer)) {
        targetPlayer = player;
    }

    // Destroy networked scenario object if one exists
    if (activeScenarioObjects.has(targetPlayer.id)) {
        const obj = activeScenarioObjects.get(targetPlayer.id);
        if (obj && mp.objects.exists(obj)) {
            obj.destroy();
        }
        activeScenarioObjects.delete(targetPlayer.id);
    }

    mp.players.callInRange(targetPlayer.position, 100, 'client:stopSyncedAnimation', [
        targetPlayer.id
    ]);
});

// Play scenario sync handler
mp.events.add('server:playSyncedScenario', (player: PlayerMp, targetId: number, scenarioName: string) => {
    let targetPlayer = mp.players.at(targetId);
    if (!targetPlayer || !mp.players.exists(targetPlayer)) {
        targetPlayer = player;
    }

    // Cleanup previous object if exists
    if (activeScenarioObjects.has(targetPlayer.id)) {
        const prevObj = activeScenarioObjects.get(targetPlayer.id);
        if (prevObj && mp.objects.exists(prevObj)) {
            prevObj.destroy();
        }
        activeScenarioObjects.delete(targetPlayer.id);
    }

    if (scenarioName === 'WORLD_HUMAN_BROOMING') {
        const broomHash = mp.joaat('prop_tool_broom');
        const obj = mp.objects.new(broomHash, targetPlayer.position, {
            dimension: targetPlayer.dimension
        });

        activeScenarioObjects.set(targetPlayer.id, obj);

        setTimeout(() => {
            if (activeScenarioObjects.get(targetPlayer.id) === obj && mp.objects.exists(obj)) {
                mp.players.callInRange(targetPlayer.position, 100, 'client:attachScenarioObject', [
                    targetPlayer.id,
                    obj.id,
                    28422,
                    -0.005, 0.0, 0.0,
                    360.0, 360.0, 0.0
                ]);
            }
        }, 300);

    } else if (scenarioName === 'METAL_DETECTOR') {
        const obj = mp.objects.new('w_ecl_metaldetector', targetPlayer.position, {
            dimension: targetPlayer.dimension
        });

        activeScenarioObjects.set(targetPlayer.id, obj);

        setTimeout(() => {
            if (activeScenarioObjects.get(targetPlayer.id) === obj && mp.objects.exists(obj)) {
                mp.players.callInRange(targetPlayer.position, 100, 'client:attachScenarioObject', [
                    targetPlayer.id,
                    obj.id,
                    18905,
                    0.15, 0.1, 0.0,
                    270.0, 90.0, 80.0
                ]);
            }
        }, 300);

    } else if (scenarioName === 'WORLD_HUMAN_PICKAXE') {
        const pickaxeHash = mp.joaat('prop_tool_pickaxe');
        const obj = mp.objects.new(pickaxeHash, targetPlayer.position, {
            dimension: targetPlayer.dimension
        });

        activeScenarioObjects.set(targetPlayer.id, obj);

        setTimeout(() => {
            if (activeScenarioObjects.get(targetPlayer.id) === obj && mp.objects.exists(obj)) {
                mp.players.callInRange(targetPlayer.position, 100, 'client:playSyncedScenario', [
                    targetPlayer.id,
                    scenarioName
                ]);

                mp.players.callInRange(targetPlayer.position, 100, 'client:attachScenarioObject', [
                    targetPlayer.id,
                    obj.id,
                    57005,
                    0.12, -0.02, -0.02,
                    280.0, 10.0, 360.0
                ]);
            }
        }, 200);
        return; // Early return — pickaxe handles its own broadcast above

    } else if (scenarioName === 'WORLD_HUMAN_CARRY_BOX') {
        // Same pattern as BROOMING: create networked object server-side,
        // broadcast the scenario anim, then attach the prop via client:attachScenarioObject.
        // This avoids client-local prop creation which causes physics crash on deletion.
        const boxHash = mp.joaat('prop_cs_cardbox_01');
        const spawnPos = new mp.Vector3(targetPlayer.position.x, targetPlayer.position.y, targetPlayer.position.z + 2.0);
        const obj = mp.objects.new(boxHash, spawnPos, {
            dimension: targetPlayer.dimension
        });

        activeScenarioObjects.set(targetPlayer.id, obj);

        // Broadcast scenario anim immediately
        mp.players.callInRange(targetPlayer.position, 100, 'client:playSyncedScenario', [
            targetPlayer.id,
            scenarioName
        ]);

        // Wait for anim to start, then attach the networked box prop
        setTimeout(() => {
            if (activeScenarioObjects.get(targetPlayer.id) === obj && mp.objects.exists(obj)) {
                mp.players.callInRange(targetPlayer.position, 100, 'client:attachScenarioObject', [
                    targetPlayer.id,
                    obj.id,
                    28422,   // IK_R_Hand bone
                    0.0, 0.05, 0.08,   // offset
                    90.0, 0.0, 180.0   // rotation
                ]);
            }
        }, 300);
        return; // Early return — already broadcast above
    }

    // Generic broadcast for all other scenarios
    mp.players.callInRange(targetPlayer.position, 100, 'client:playSyncedScenario', [
        targetPlayer.id,
        scenarioName
    ]);
});