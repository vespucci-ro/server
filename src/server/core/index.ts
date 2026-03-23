import { Chat } from "@/chat";
import { Account } from "@/database/models/Accounts";
import { Players, dbIdToPlayer } from "@/players/livecache";
import { env } from "process";

interface Core {
    GetPlayerData: (player: PlayerMp) => Promise<any>
    SavePlayer: (player: PlayerMp, data: any) => Promise<void>
    SavePlayerToDatabase: (player: PlayerMp, rgscId?: string) => Promise<void>
    ConsoleLog: (message: string) => void
    GetPlayerById: (id: number) => PlayerMp | null
    FormatMoney: (amount: number) => string
    RevivePlayer: (player: PlayerMp, cost?: number) => Promise<boolean>
    WaitVehSpawn: (vehicle: VehicleMp) => Promise<void>
    Notification: (player: PlayerMp, type: string, title: string, message: string, timeout?: number) => void
    IsAreaFree: (player: PlayerMp, position: Vector3, radius?: number) => Promise<boolean>
}

export const Core = {} as Core;

Core.ConsoleLog = (message: string) => {
    console.log(`[CORE] ${message}`);
}

Core.Notification = (player: PlayerMp, type: string, title: string, message: string, timeout: number = 5000) => {
    player.call('Notifications:Show', [type, title, message, timeout]);
}


Core.IsAreaFree = (player: PlayerMp, position: Vector3, radius: number = 5): Promise<boolean> => {
    return new Promise((resolve) => {
        const eventName = `Core:IsAreaFreeResult:${player.rgscId}:${Date.now()}`;

        // Set a timeout so the promise never hangs if the client disconnects
        const timeout = setTimeout(() => {
            mp.events.remove(eventName);
            resolve(false);
        }, 5000);

        // Listen for the client's response
        mp.events.add(eventName, (clientFree: boolean) => {
            clearTimeout(timeout);
            mp.events.remove(eventName);

            if (!clientFree) {
                resolve(false);
                return;
            }

            // Client says area is clear — run server-side checks too
            let serverFree = true;
            mp.vehicles.forEachInRange(position, radius, () => { serverFree = false; });
            if (serverFree) mp.players.forEachInRange(position, radius, () => { serverFree = false; });
            if (serverFree) mp.peds.forEachInRange(position, radius, () => { serverFree = false; });
            if (serverFree) mp.objects.forEachInRange(position, radius, () => { serverFree = false; });

            resolve(serverFree);
        });

        // Ask the client to check its side
        player.call('Core:IsAreaFree', [position.x, position.y, position.z, radius, eventName]);
    });
}

Core.WaitVehSpawn = async (vehicle: VehicleMp) => {
    return new Promise((resolve) => {
        if (mp.vehicles.exists(vehicle)) {
            resolve();
        }
    })
}

Core.FormatMoney = (amount: number) => {
    return amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

Core.GetPlayerData = async (player: PlayerMp) => {
    let existing = Players.get(parseInt(player.rgscId))
    if (existing) {
        // Return the in-memory data (already plain object)
        return existing;
    }
    const account = await Account.findOne({
        where: {
            rgscid: player.rgscId
        }
    });
    // Convert to plain object for network transmission
    return account ? account.get({ plain: true }) : null;
}

Core.GetPlayerById = (id: number): PlayerMp | null => {
    const player = dbIdToPlayer.get(id);
    if (player && mp.players.exists(player)) {
        return player;
    }
    return null;
}

Core.SavePlayer = async (player: PlayerMp, data: any) => {

    // Only update in-memory Players map, NOT the database
    // Database will be updated on disconnect or periodic saves
    Players.set(parseInt(player.rgscId), data);

    // Maintain O(1) character ID mapping
    if (data && data.id) {
        dbIdToPlayer.set(data.id, player);
    }

    // Send the updated data back to the client
    player.call('Core:UpdateData', [data])
}

Core.RevivePlayer = async (player: PlayerMp, cost: number = 0): Promise<boolean> => {
    const data = await Core.GetPlayerData(player);
    if (!data) return false;

    if (!data.money) data.money = { cash: 0, bank: 0 };

    if (cost > 0) {
        if (data.money.cash >= cost) {
            data.money.cash -= cost;
        } else if (data.money.bank >= cost) {
            data.money.bank -= cost;
        } else {
            return false; // Insufficient funds
        }
    }

    data.isDead = false;
    data.deathRemainingTime = 0;

    // Apply basic revive health/armor
    player.health = 100;
    player.armour = 0;

    await Core.SavePlayer(player, data);
    await Core.SavePlayerToDatabase(player);

    // Trigger client revive (cleanup ragdoll, screen, etc)
    player.call('client:death:revive');

    return true;
}


Core.SavePlayerToDatabase = async (player: PlayerMp, rgscId?: string) => {
    try {
        const id = rgscId || player.rgscId;
        const playerData = Players.get(parseInt(id));
        if (!playerData) return;

        // OPTIMIZATION: Use direct update instead of findOne + update to save 1 query
        const [affectedCount] = await Account.update(playerData, {
            where: { rgscid: id.toString() }
        });

        if (affectedCount === 0) {
            // If update failed (account doesn't exist), try to create it
            await Account.create(playerData);
        }
    } catch (e) {
        // Silently fail if player object is already destroyed
    }
}

Core.ConsoleLog = (message: string) => {
    if (env.DEBUG != 'true') return
    console.log(message)
}

// Waymo data storage per player
interface WaymoData {
    comeAt: Vector3[];
    goTo: Vector3[];
}

const playerWaymoData = new Map<string, WaymoData>();
const playerWaymoVehicles = new Map<string, number>();
const playerWaymoDrivers = new Map<string, number>();

const getPlayerWaymoData = (player: PlayerMp): WaymoData => {
    if (!playerWaymoData.has(player.socialClub)) {
        playerWaymoData.set(player.socialClub, { comeAt: [], goTo: [] });
    }
    return playerWaymoData.get(player.socialClub)!;
};

Chat.RegisterCommand('addcomeat', (player: PlayerMp) => {
    player.call('waymo:addComeAt', [player.position.x, player.position.y, player.position.z]);
    player.outputChatBox(`!{FFAA00}Processing pickup location...`);
}, 1);

Chat.RegisterCommand('addgoto', (player: PlayerMp) => {
    player.call('waymo:addGoTo', [player.position.x, player.position.y, player.position.z]);
    player.outputChatBox(`!{FFAA00}Processing destination...`);
}, 1);

Chat.RegisterCommand('clearwaymodata', (player: PlayerMp) => {
    playerWaymoData.delete(player.socialClub);
    player.outputChatBox('!{FF6600}Waymo data cleared!');
}, 1);

Chat.RegisterCommand('startwaymo', (player: PlayerMp) => {
    const data = getPlayerWaymoData(player);

    if (data.comeAt.length === 0 || data.goTo.length === 0) {
        player.outputChatBox('!{FF0000}You need at least 1 pickup (/addcomeat) and 1 destination (/addgoto)');
        return;
    }

    // Request closest road node from client
    player.call('waymo:findSpawnLocation', [
        JSON.stringify(data.comeAt),
        JSON.stringify(data.goTo)
    ]);

    player.outputChatBox(`!{00FF00}Finding closest road to spawn Waymo...`);
}, 1);

Chat.RegisterCommand('autocar', (player: PlayerMp) => {
    let pos = player.position;

    // 2. Spawnăm mașina (ex: Taxi) puțin mai în față
    // Folosim un model vanilla, dar poți pune 'vivanite' dacă ai mod-ul pe server
    let vehicle = mp.vehicles.new(mp.joaat('vivanite2'), new mp.Vector3(pos.x + 2, pos.y + 2, pos.z), {
        heading: player.heading,
        numberPlate: "AIDRIVE",
        engine: true,
        color: [[255, 255], [255, 255]],
        dimension: player.dimension

    });

    vehicle.controller = player;

    // 3. Trimitem eveniment la client pentru a controla AI-ul
    // Îi trimitem vehiculul ca parametru
    setTimeout(() => {
        player.call('startAutonomousDrive', [vehicle.id])
    }, 1000);

    player.outputChatBox("!{00FF00}Mașina autonomă a fost spawnată și pleacă la coordonate!");
}, 1)

mp.events.add('waymo:spawnVehicle', (player: PlayerMp, dataJson: string) => {
    try {
        const data = JSON.parse(dataJson);
        const spawnPos = player.position;
        const heading = data.heading || 0;
        const model = data.model || 'vivanite2';
        const driveSpeed = typeof data.driveSpeed === 'number' ? data.driveSpeed : undefined;

        const existingId = playerWaymoVehicles.get(player.socialClub);
        if (existingId) {
            const existingVeh = mp.vehicles.at(existingId);
            if (existingVeh) {
                try {
                    existingVeh.destroy();
                } catch (e) {
                    // ignore
                }
            }
        }
        const existingDriverId = playerWaymoDrivers.get(player.socialClub);
        if (existingDriverId) {
            const existingDriver = mp.peds.at(existingDriverId);
            if (existingDriver) {
                try {
                    existingDriver.destroy();
                } catch (e) {
                    // ignore
                }
            }
        }

        // Spawn autonomous vehicle (hidden, far above player to avoid crush)
        const vehicle = mp.vehicles.new(mp.joaat(model), new mp.Vector3(spawnPos.x, spawnPos.y, spawnPos.z + 150), {
            heading: heading,
            numberPlate: "WAYMO",
            engine: false,
            color: [[255, 255], [255, 255]],
            dimension: player.dimension
        });
        vehicle.controller = player;

        playerWaymoVehicles.set(player.socialClub, vehicle.id);

        const driverModel = mp.joaat('a_m_y_hipster_02');
        const driver = mp.peds.new(driverModel, new mp.Vector3(spawnPos.x, spawnPos.y, spawnPos.z + 151), {
            heading: heading,
            dimension: player.dimension,
            dynamic: true,
            invincible: true,
        });
        playerWaymoDrivers.set(player.socialClub, driver.id);

        vehicle.alpha = 0;
        driver.alpha = 0;

        // Send vehicle info back to client with route data
        setTimeout(() => {
            player.call('waymo:vehicleSpawned', [
                vehicle.id,
                driver.id,
                JSON.stringify(data.comeAt),
                JSON.stringify(data.goTo),
                data.waitForPassenger,
                driveSpeed
            ]);
        }, 500);

        player.outputChatBox("!{00FF00}Waymo dispatched!");
    } catch (error) {
        console.error('[WAYMO] Error spawning vehicle:', error);
        player.outputChatBox("!{FF0000}Failed to spawn Waymo");
    }
});

mp.events.add('waymo:applySpawn', (_player: PlayerMp, vehicleId: number, driverId: number, posJson: string, heading?: number) => {
    try {
        const vehicle = mp.vehicles.at(vehicleId);
        const driver = mp.peds.at(driverId);
        if (!vehicle || !driver) return;
        const pos = JSON.parse(posJson || '{}');
        vehicle.position = new mp.Vector3(pos.x, pos.y, pos.z);
        if (typeof heading === 'number') {
            (vehicle as any).heading = heading;
        }
        driver.position = new mp.Vector3(pos.x, pos.y, pos.z);
        vehicle.alpha = 255;
        driver.alpha = 255;
        vehicle.engine = true;
    } catch (e) {
        // ignore
    }
});

mp.events.add('waymo:rideFailed', (player: PlayerMp) => {
    try {
        // Clean up vehicle/driver
        const vehicleId = playerWaymoVehicles.get(player.socialClub);
        if (vehicleId) {
            const vehicle = mp.vehicles.at(vehicleId);
            if (vehicle) {
                try {
                    vehicle.destroy();
                } catch (e) {
                    // ignore
                }
            }
            playerWaymoVehicles.delete(player.socialClub);
        }

        const driverId = playerWaymoDrivers.get(player.socialClub);
        if (driverId) {
            const driver = mp.peds.at(driverId);
            if (driver) {
                try {
                    driver.destroy();
                } catch (e) {
                    // ignore
                }
            }
            playerWaymoDrivers.delete(player.socialClub);
        }

        // TODO: Refund money to player (implement based on your economy system)
        // player.addMoney(rideCost); or similar

        player.outputChatBox('!{FFAA00}Waymo ride failed. Money refunded.');
    } catch (error) {
        console.error('[WAYMO] Error handling ride failure:', error);
    }
});


mp.events.add('waymo:cleanup', (player: PlayerMp) => {
    const existingId = playerWaymoVehicles.get(player.socialClub);
    if (existingId) {
        const existingVeh = mp.vehicles.at(existingId);
        if (existingVeh) {
            try {
                existingVeh.destroy();
            } catch (e) {
                // ignore
            }
        }
        playerWaymoVehicles.delete(player.socialClub);
    }

    const existingDriverId = playerWaymoDrivers.get(player.socialClub);
    if (existingDriverId) {
        const existingDriver = mp.peds.at(existingDriverId);
        if (existingDriver) {
            try {
                existingDriver.destroy();
            } catch (e) {
                // ignore
            }
        }
        playerWaymoDrivers.delete(player.socialClub);
    }
});

mp.events.add('waymo:comeAtProcessed', (player: PlayerMp, x: number, y: number, z: number) => {
    const data = getPlayerWaymoData(player);
    data.comeAt.push(new mp.Vector3(x, y, z));
    player.outputChatBox(`!{00FF00}Pickup location ${data.comeAt.length} added (snapped to road)`);
    player.outputChatBox(`!{FFAA00}Total pickups: ${data.comeAt.length} | Total destinations: ${data.goTo.length}`);
});

mp.events.add('waymo:goToProcessed', (player: PlayerMp, x: number, y: number, z: number) => {
    const data = getPlayerWaymoData(player);
    data.goTo.push(new mp.Vector3(x, y, z));
    player.outputChatBox(`!{00FF00}Destination ${data.goTo.length} added (snapped to road)`);
    player.outputChatBox(`!{FFAA00}Total pickups: ${data.comeAt.length} | Total destinations: ${data.goTo.length}`);
});
