import { Faction } from '../database/models/Factions';
import { Players } from '../players/livecache';
import { Core } from '../core';
import Doors from '../database/models/Doors';
import { Op } from 'sequelize';
import { Chat } from '../chat';
import { isVehicleSpawned } from '../vehicles/garages';

// Helper function to check if a player is member of a faction
export async function isMemberOfFaction(factionName: string, playerId: number): Promise<{ isMember: boolean; isBoss: boolean; faction?: any; memberData?: any }> {
    try {
        const faction = await Faction.findOne({ where: { name: factionName } });

        if (!faction) {
            return { isMember: false, isBoss: false };
        }

        const members = (faction as any).members || [];

        const member = members.find((m: any) => m.id === playerId);

        if (!member) {
            return { isMember: false, isBoss: false };
        }

        // Check if member is boss based on rank
        const isBoss = member.rank?.isBoss || member.rank?.isLeader || false;

        return {
            isMember: true,
            isBoss,
            faction,
            memberData: member
        };
    } catch (e) {
        console.error('[FACTION] Error checking membership:', e);
        return { isMember: false, isBoss: false };
    }
}

export async function isMemberOfFactionId(factionId: number, playerId: number): Promise<boolean> {
    const faction = await Faction.findByPk(factionId);
    if (!faction) return false;

    const members = (faction as any).members || [];
    const member = members.find((m: any) => m.id === playerId);

    return !!member;
}

// Get faction ranks by faction name
export async function getRanks(factionName: string): Promise<any[]> {
    try {
        console.log('[FACTION] getRanks - getting ranks for:', factionName);

        const faction = await Faction.findOne({ where: { name: factionName } });

        if (!faction) {
            console.log('[FACTION] getRanks - faction not found');
            return [];
        }

        const ranks = (faction as any).ranks || [];
        console.log('[FACTION] getRanks - found', ranks.length, 'ranks');

        return ranks;
    } catch (e) {
        console.error('[FACTION] Error getting ranks:', e);
        return [];
    }
}

// Get faction members with full info
export async function getMembers(factionName: string): Promise<any[]> {
    try {
        // If there are no players cached, avoid hitting the DB at all
        // to prevent unnecessary work / background spam.
        if (Players.size === 0) {
            return [];
        }

        const faction = await Faction.findOne({ where: { name: factionName } });

        if (!faction) {
            return [];
        }

        const members = (faction as any).members || [];
        const ranks = (faction as any).ranks || [];

        // OPTIMIZATION: Create a map of online players by ID for O(1) lookup
        const onlinePlayersById = new Map<number, any>();
        Players.forEach((p: any) => onlinePlayersById.set(p.id, p));

        // Enrich members with rank info and online status
        const enrichedMembers = members.map((member: any) => {
            const rank = ranks.find((r: any) => r.id === member.rank);
            const onlinePlayer = onlinePlayersById.get(member.id);

            return {
                id: member.id,
                name: member.name,
                rank: rank?.id || member.rank || 0,
                rankName: rank?.label || rank?.name || 'Unknown',
                isBoss: rank?.isBoss || false,
                status: member.status || 'OFF_DUTY',
                isOnline: !!onlinePlayer,
                callSign: member.callSign || 'N/A',
                badge: member.badge || 'N/A',
                arrests: member.arrests || 0,
                fines: member.fines || 0,
                hours: member.hours || 0,
                certifications: member.certifications || [],
                recentReports: member.recentReports || [],
                disciplinary: member.disciplinary || [],
                bossNotes: member.bossNotes || ''
            };
        });

        return enrichedMembers;
    } catch (e) {
        console.error('[FACTION] Error getting members:', e);
        return [];
    }
}

export const FactionManager = {
    getAllFactions: async () => {
        // Force reload from database to avoid cache issues
        const factions = await Faction.findAll();
        // Reload each faction to get fresh data
        await Promise.all(factions.map(f => f.reload()));
        return factions;
    },

    createFaction: async (name: string) => {
        try {
            const faction = await Faction.create({
                name,
                ranks: [
                    { id: 1, name: 'Leader', label: 'Leader', isBoss: true },
                    { id: 0, name: 'Recruit', label: 'Recruit', isBoss: false }
                ],
                members: [],
                garages: [],
                vehicles: [],
                hq_pos: null,
                blip: 1,
                blipColor: 1,
                blipScale: 1.0,
                factionType: 'legala',
                zone: null,
                doorAccess: [],
                logs: []
            });
            return faction;
        } catch (e) {
            console.error('[FACTION] Error creating faction:', e);
            return null;
        }
    },

    deleteFaction: async (id: number) => {
        try {
            await Faction.destroy({ where: { id } });
            return true;
        } catch (e) {
            console.error('[FACTION] Error deleting faction:', e);
            return false;
        }
    },

    updateFaction: async (id: number, data: any) => {
        try {
            const faction = await Faction.findByPk(id);
            if (!faction) return false;

            const oldName = faction.get('name') as string;

            await faction.update(data);
            const newName = faction.get('name') as string;

            // 1. Handle Faction Name Change regarding Doors
            if (oldName !== newName) {
                await Doors.update(
                    { factionOrJob: newName },
                    { where: { factionOrJob: oldName } }
                );
            }

            // 2. Handle Door Access Updates
            if (data.doorAccess && Array.isArray(data.doorAccess)) {
                const doorIds = data.doorAccess;

                // Claim new doors
                if (doorIds.length > 0) {
                    await Doors.update(
                        { factionOrJob: newName },
                        { where: { id: { [Op.in]: doorIds } } }
                    );
                }

                // Release removed doors (owned by this faction but not in the new list)
                await Doors.update(
                    { factionOrJob: null },
                    {
                        where: {
                            factionOrJob: newName,
                            id: { [Op.notIn]: doorIds }
                        }
                    }
                );
            }

            return true;
        } catch (e) {
            console.error('[FACTION] Error updating faction:', e);
            return false;
        }
    },

    addMember: async (factionId: number, playerId: number, name: string, rank: any) => {
        try {
            console.log(`[FACTION] FactionManager.addMember: factionId=${factionId}, playerId=${playerId}, name=${name}`);
            const faction = await Faction.findByPk(factionId);
            if (!faction) {
                console.log(`[FACTION] Faction ${factionId} not found`);
                return false;
            }

            const members = (faction as any).members || [];
            console.log(`[FACTION] Current members count: ${members.length}`);

            if (members.find((m: any) => m.id === playerId)) {
                console.log(`[FACTION] Player ${playerId} already in faction`);
                return false;
            }

            // Ensure rank is stored as numeric ID only
            const rankId = typeof rank === 'object' && rank !== null ? rank.id : rank;
            members.push({ id: playerId, name, rank: rankId });
            console.log(`[FACTION] Pushing new member with rank ID: ${rankId}, new count: ${members.length}`);

            // CRITICAL: Mark the field as changed so Sequelize saves JSONB arrays
            (faction as any).changed('members', true);
            await faction.update({ members });
            console.log(`[FACTION] Database updated successfully`);

            // Verify the update
            await faction.reload();
            const updatedMembers = (faction as any).members || [];
            console.log(`[FACTION] Verification: members count after reload: ${updatedMembers.length}`);

            return true;
        } catch (e) {
            console.error('[FACTION] Error adding member:', e);
            return false;
        }
    },

    removeMember: async (factionId: number, playerId: number) => {
        try {
            const faction = await Faction.findByPk(factionId);
            if (!faction) return false;

            let members = (faction as any).members || [];
            members = members.filter((m: any) => m.id !== playerId);

            // Mark as changed for JSONB
            (faction as any).changed('members', true);
            await faction.update({ members });
            return true;
        } catch (e) {
            console.error('[FACTION] Error removing member:', e);
            return false;
        }
    },

    updateMemberRank: async (factionId: number, playerId: number, rank: any) => {
        try {
            const faction = await Faction.findByPk(factionId);
            if (!faction) return false;

            const members = (faction as any).members || [];
            const member = members.find((m: any) => m.id === playerId);
            if (!member) return false;

            member.rank = rank;

            // Mark as changed for JSONB
            (faction as any).changed('members', true);
            await faction.update({ members });
            return true;
        } catch (e) {
            console.error('[FACTION] Error updating member rank:', e);
            return false;
        }
    },

    addLog: async (factionId: number, text: string) => {
        try {
            const faction = await Faction.findByPk(factionId);
            if (!faction) return;

            const logs = (faction as any).logs || [];
            logs.unshift({ time: Date.now(), text });

            // Limit to 50 logs
            if (logs.length > 50) logs.pop();

            // Mark JSONB changed
            (faction as any).changed('logs', true);
            await faction.update({ logs });
        } catch (e) {
            console.error('[FACTION] Error adding log:', e);
        }
    }
};

// Remote Procedures for Admin Tablet
mp.events.addProc('faction:getAll', async () => {
    const factions = await FactionManager.getAllFactions();
    return JSON.stringify(factions);
});

mp.events.addProc('faction:create', async (player, name) => {
    console.log(`[FACTION] Received create request from ${player.name} for: ${name}`);
    const playerData = Players.get(parseInt(player.rgscId));
    if (!playerData || playerData.admin < 4) {
        console.log(`[FACTION] Request denied: Insufficient permissions (Admin: ${playerData?.admin})`);
        return false;
    }

    const faction = await FactionManager.createFaction(name);
    console.log(`[FACTION] Creation result: ${!!faction}`);
    return !!faction;
});

mp.events.addProc('faction:delete', async (player, id) => {
    const playerData = Players.get(parseInt(player.rgscId));
    if (!playerData || playerData.admin < 4) return false;

    return await FactionManager.deleteFaction(id);
});

mp.events.addProc('faction:update', async (player, id, dataJson) => {
    console.log(`[FACTION] Received update request from ${player.name} for ID: ${id}`);
    const playerData = Players.get(parseInt(player.rgscId));
    if (!playerData || playerData.admin < 4) return false;

    try {
        const data = JSON.parse(dataJson);
        return await FactionManager.updateFaction(id, data);
    } catch (e) {
        console.error(`[FACTION] Update failed:`, e);
        return false;
    }
});

mp.events.addProc('faction:addMember', async (player, factionId, targetId, rankJson) => {
    console.log(`[FACTION] AddMember called: factionId=${factionId}, targetId=${targetId}`);
    const playerData = Players.get(parseInt(player.rgscId));
    if (!playerData || playerData.admin < 4) {
        console.log(`[FACTION] AddMember failed: Permission denied (admin=${playerData?.admin})`);
        return false;
    }

    // Resolve target player
    const target = Core.GetPlayerById(targetId);
    if (!target) {
        console.log(`[FACTION] AddMember failed: Target ID ${targetId} not found.`);
        return false;
    }

    const targetData = await Core.GetPlayerData(target);
    if (!targetData) {
        console.log(`[FACTION] AddMember failed: Could not retrieve data for target ID ${targetId}.`);
        return false;
    }

    console.log(`[FACTION] Resolved target: id=${targetData.id}, username=${targetData.name}`);

    try {
        const rank = JSON.parse(rankJson);
        // Use the resolved name and ID from targetData
        const result = await FactionManager.addMember(factionId, targetData.id, targetData.name, rank);
        console.log(`[FACTION] AddMember result: ${result}`);
        return result;
    } catch (e) {
        console.error('[FACTION] AddMember error:', e);
        return false;
    }
});

mp.events.addProc('faction:removeMember', async (player, factionId, targetId) => {
    const playerData = Players.get(parseInt(player.rgscId));
    if (!playerData || playerData.admin < 4) return false;

    return await FactionManager.removeMember(factionId, targetId);
});

mp.events.addProc('faction:updateRank', async (player, factionId, targetId, rankJson) => {
    const playerData = Players.get(parseInt(player.rgscId));
    if (!playerData || playerData.admin < 4) return false;

    try {
        const rank = JSON.parse(rankJson);
        return await FactionManager.updateMemberRank(factionId, targetId, rank);
    } catch (e) {
        return false;
    }
});

import { InventoryManager } from '../inventory/manager';

mp.events.add('faction:openChest', async (player: PlayerMp, factionId: number, chestId: number) => {
    console.log(`[FACTION] openChest request: Player=${player.name} (${player.rgscId}), FactionID=${factionId}, ChestID=${chestId}`);
    // 1. Get Faction
    const faction = await Faction.findByPk(factionId);
    if (!faction) return;

    // 2. Validate Player Membership and Rank
    const playerData = Players.get(parseInt(player.rgscId));
    if (!playerData) return;

    const members = (faction as any).members || [];
    const member = members.find((m: any) => m.id === playerData.id);

    if (!member) {
        console.log(`[FACTION] Member check failed for ${player.name}`);
        player.outputChatBox("!{original}You are not a member of this faction.");
        return;
    }

    const playerRankId = member.rank ? member.rank.id : 0;

    // 3. Find Chest
    const chests = (faction as any).chests || [];
    const chest = chests.find((c: any) => c.id === chestId);
    if (!chest) {
        console.log(`[FACTION] Chest ${chestId} not found in faction ${factionId}`);
        player.outputChatBox("Chest not found.");
        return;
    }

    // 4. Distance Check
    if (chest.position) {
        const dist = player.dist(new mp.Vector3(chest.position.x, chest.position.y, chest.position.z));
        if (dist > 5.0) return;
    }

    // 5. Rank Permission Check
    const rankPut = chest.rankPut || 0;
    const rankTake = chest.rankTake || 0;
    const allowPut = chest.allowPut !== false;
    const allowTake = chest.allowTake !== false;

    // Boss bypass
    const isBoss = member.rank && member.rank.isBoss === true;

    const canPut = isBoss || (allowPut && playerRankId >= rankPut);
    const canTake = isBoss || (allowTake && playerRankId >= rankTake);

    console.log(`[FACTION] Permissions: Put=${canPut} (Allow:${allowPut}, Rank:${rankPut}), Take=${canTake} (Allow:${allowTake}, Rank:${rankTake}) [IsBoss: ${isBoss}, Rank: ${playerRankId}]`);

    if (!canPut && !canTake) {
        console.log(`[FACTION] Permission denied. Rank: ${playerRankId}, Put: ${rankPut}, Take: ${rankTake}`);
        player.outputChatBox("!{original}You do not have permission to access this chest.");
        return;
    }

    // 6. Infinite vs Storage
    if (chest.isInfinite) {
        const tempId = `FAC_INF_${factionId}_${chestId}_${player.rgscId}`; // Unique per player
        const rawItems = chest.items || [];

        // Map price into metadata so Inventory logic sees it
        const items = rawItems.map((i: any) => ({
            name: i.name,
            quantity: i.quantity,
            metadata: { price: i.price }
        }));

        // Reset/Create chest content
        await InventoryManager.createChestWithItems(tempId, 'temporary', items);

        console.log(`[FACTION] Calling Inventory:OpenChest for Temp ID: ${tempId}`);
        // User requested Server -> Client -> Server flow
        player.call('Faction:Client:OpenChest', [tempId, 'temporary', canPut, canTake, true]);
    } else {
        const permId = `FAC_${factionId}_${chestId}`;

        // Ensure it exists? loadChest logic handles creation if not found.
        console.log(`[FACTION] Calling Inventory:OpenChest for Permanent ID: ${permId}`);
        player.call('Faction:Client:OpenChest', [permId, 'permanent', canPut, canTake, true]);
    }
});

// --- Faction Boss Menu Handlers ---

Chat.RegisterCommand('fmenu', async (player: PlayerMp) => {
    const playerData = Players.get(parseInt(player.rgscId));
    if (!playerData) return;

    // Find faction
    const factions = await Faction.findAll();
    let playerFaction = null;
    let memberData = null;

    for (const fac of factions) {
        const members = (fac as any).members || [];
        const found = members.find((m: any) => m.id === playerData.id);
        if (found) {
            playerFaction = fac;
            memberData = found;
            break;
        }
    }

    if (!playerFaction) {
        Chat.SendMessageToPlayer(player, "You are not in a faction.", 'error');
        return;
    }

    // Determine access
    const isBoss = memberData.rank && memberData.rank.isBoss === true;

    // Prepare Data
    const data = {
        id: (playerFaction as any).id,
        name: (playerFaction as any).name,
        money: (playerFaction as any).money || 0,
        members: (playerFaction as any).members || [],
        ranks: (playerFaction as any).ranks || [],
        vehicles: (playerFaction as any).vehicles || [],
        isBoss: isBoss,
        myRank: memberData.rank,
        factionType: (playerFaction as any).factionType,
        logs: (playerFaction as any).logs || []
    };

    console.log(`[FACTION] Opening Menu for ${player.name}. IsBoss: ${isBoss}`);
    player.call('Faction:Client:OpenMenu', [JSON.stringify(data)]);
}, 0);

mp.events.addProc('Faction:UpdateVehicleRank', async (player: PlayerMp, factionId: number, vehicleId: number, minRank: number) => {
    // Note: vehicleId here refers to the index in the vehicles array or a unique ID if present?
    // Usually vehicles in JSONB might not have IDs. Using index is risky if array changes.
    // Assuming user UI sends current index or we have an ID.
    // Let's assume vehicles have an 'id' or we use index.
    // If user says "certain vehicles", implies identification.
    // Let's rely on an ID field in the vehicle object, or iterate to find match by plate/etc?
    // Factions.ts says vehicles is JSONB default [].
    // Let's look at `index.ts` to see how vehicles are managed?
    // Usually via `garagemanager`? Step 874 line 103 calls `GarageAdmin:OpenMenu`.

    // I will assume we try to match by a unique property if possible, or index if passed.
    // Let's accept 'vehicleIdx' for now as simple solution, assuming array consistency.
    // UI should pass index.

    const playerData = Players.get(parseInt(player.rgscId));
    const faction = await Faction.findByPk(factionId);
    if (!faction || !playerData) return false;

    const members = (faction as any).members || [];
    const me = members.find((m: any) => m.id === playerData.id);
    if (!me || !me.rank?.isBoss) return false;

    const vehicles = (faction as any).vehicles || [];
    if (vehicleId < 0 || vehicleId >= vehicles.length) return false;

    // Update
    vehicles[vehicleId].minRank = minRank;

    // Save
    await faction.update({ vehicles });
    FactionManager.addLog(factionId, `Leader ${playerData.name} updated vehicle ${vehicles[vehicleId].model} (index ${vehicleId}) minimum rank to ${minRank}.`);
    return true;
});

mp.events.addProc('Faction:WithdrawMoney', async (player: PlayerMp, factionId: number, amount: number) => {
    const playerData = Players.get(parseInt(player.rgscId));
    if (!playerData) return false;

    const faction = await Faction.findByPk(factionId);
    if (!faction) return false;

    // Check membership & rank
    const members = (faction as any).members || [];
    const member = members.find((m: any) => m.id === playerData.id);
    if (!member || !member.rank?.isBoss) return false; // Only boss can withdraw

    const currentMoney = (faction as any).money || 0;
    if (currentMoney < amount) return false;

    // Update Faction
    await faction.update({ money: currentMoney - amount });

    // Give money to player
    if ((player as any).data) {
        (player as any).data.money += amount;
        player.call('updateMoney', [(player as any).data.money]);
    }

    return true;
});

mp.events.addProc('Faction:DepositMoney', async (player: PlayerMp, factionId: number, amount: number) => {
    const playerData = Players.get(parseInt(player.rgscId));
    if (!playerData) return false;

    // Check player money
    if ((player as any).data.money < amount) return false;

    const faction = await Faction.findByPk(factionId);
    if (!faction) return false;

    // Check membership
    const members = (faction as any).members || [];
    const member = members.find((m: any) => m.id === playerData.id);
    if (!member) return false;

    // Take money
    (player as any).data.money -= amount;
    player.call('updateMoney', [(player as any).data.money]);

    // Update Faction
    const currentMoney = (faction as any).money || 0;
    await faction.update({ money: currentMoney + amount });

    return true;
});

mp.events.addProc('Faction:Leader:KickMember', async (player: PlayerMp, factionId: number, targetId: number) => {
    console.log(`[FACTION] KickMember: Player=${player.name}, Fac=${factionId}, Target=${targetId}`);
    const playerData = Players.get(parseInt(player.rgscId));
    const faction = await Faction.findByPk(factionId);
    if (!faction || !playerData) return false;

    const members = (faction as any).members || [];
    const me = members.find((m: any) => m.id === playerData.id);

    // Only Boss can kick
    if (!me || !me.rank?.isBoss) return false;

    // Cannot kick self (optional check, but safer)
    if (targetId === playerData.id) return false;

    const result = await FactionManager.removeMember(factionId, targetId);
    if (result) {
        // Find member name for log?
        // We have 'members' array before removal.
        const kickedMember = members.find((m: any) => m.id === targetId);
        if (kickedMember) FactionManager.addLog(factionId, `Leader ${playerData.name} kicked ${kickedMember.name}.`);
    }

    // Notify target if online?
    // Optional: Find target player and notify them
    return result;
});

mp.events.addProc('Faction:Leader:SetRank', async (player: PlayerMp, factionId: number, targetId: number, rankId: number) => {
    console.log(`[FACTION] SetRank: Player=${player.name}, Fac=${factionId}, Target=${targetId}, RankId=${rankId}`);
    const playerData = Players.get(parseInt(player.rgscId));
    const faction = await Faction.findByPk(factionId);
    if (!faction || !playerData) return false;

    const members = (faction as any).members || [];
    const me = members.find((m: any) => m.id === playerData.id);

    if (!me || !me.rank?.isBoss) return false;

    // Find rank object to validate it exists
    const ranks = (faction as any).ranks || [];
    const newRank = ranks.find((r: any) => r.id === rankId);
    if (!newRank) return false;

    // Pass only the numeric ID, not the full object
    const result = await FactionManager.updateMemberRank(factionId, targetId, rankId);
    if (result) {
        const targetMember = members.find((m: any) => m.id === targetId);
        if (targetMember) FactionManager.addLog(factionId, `Leader ${playerData.name} set rank of ${targetMember.name} to ${newRank.name}.`);
    }
    return result;
});

mp.events.addProc('Faction:Leader:Invite', async (player: PlayerMp, factionId: number, targetSource: number) => {
    // 1. Validate Boss
    const leaderData = Players.get(parseInt(player.rgscId));
    const faction = await Faction.findByPk(factionId);
    if (!faction || !leaderData) return false;

    const members = (faction as any).members || [];
    const me = members.find((m: any) => m.id === leaderData.id);
    if (!me || !me.rank?.isBoss) return false;

    // 2. Find Target
    const targetPlayer = mp.players.at(targetSource);
    if (!targetPlayer || !mp.players.exists(targetPlayer)) return "Player not found";

    const targetData = Players.get(parseInt(targetPlayer.rgscId));
    if (!targetData) return "Player data not found";

    // 3. Add Member (Rank 0) - pass only the numeric ID

    // Reuse FactionManager.addMember logic - pass only ID
    const success = await FactionManager.addMember(factionId, targetData.id, targetData.name, 0);

    if (success) {
        targetPlayer.outputChatBox(`!{green}You have been invited to ${(faction as any).name}!`);
        FactionManager.addLog(factionId, `Leader ${leaderData.name} invited ${targetData.name}.`);
        return true;
    }
    return "Failed to add member (already in faction?)";
});

mp.events.add('faction:enterGarage', async (player: PlayerMp, factionId: number, garageIndex: number) => {
    try {
        const faction = await Faction.findByPk(factionId);
        if (!faction) return;

        const playerData = Players.get(parseInt(player.rgscId));
        if (!playerData) return;

        const members = (faction as any).members || [];
        const member = members.find((m: any) => m.id === playerData.id);
        if (!member) {
            player.outputChatBox("!{red}You are not a member of this faction.");
            return;
        }

        const garages = (faction as any).garages || [];
        const garage = garages[garageIndex];
        const garageType = garage?.type || 'land';

        const playerRankId = member.rank ? (typeof member.rank === 'object' ? member.rank.id : member.rank) : 0;
        const factionVehicles = (faction as any).vehicles || [];
        const factionRanks = (faction as any).ranks || [];
        const myRankData = factionRanks.find((r: any) => r.id === playerRankId);
        const isBoss = myRankData?.isBoss || myRankData?.isLeader || false;

        console.log(`[FACTION] Garage Enter: Faction=${factionId}, Vehicles Count=${factionVehicles.length}, GarageType=${garageType}, PlayerRank=${playerRankId}, IsBoss=${isBoss}`);

        // Map to UI format
        const uiVehicles = factionVehicles.map((v: any, index: number) => {
            const uiV = {
                id: `FAC_${factionId}_${index}`,
                model: v.model,
                name: v.name || v.model,
                type: v.type || 'car',
                plate: v.plate,
                parked: true,
                spawned: isVehicleSpawned(v.plate, player.rgscId),
                requiredRank: v.requiredrank || v.requiredRank || v.minRank || 0
            };
            return uiV;
        }).filter((v: any) => {
            // Filter by Garage Type
            const garageTypeNorm = (garageType === 'land' || !garageType) ? 'car' : garageType;
            const vehTypeNorm = (v.type === 'land' || !v.type) ? 'car' : v.type;
            const matchedType = vehTypeNorm === garageTypeNorm;

            // Filter by Rank
            const matchedRank = isBoss || playerRankId >= v.requiredRank;

            console.log(`[FACTION] Vehicle Filter: Model=${v.model}, VehType=${v.type}, GarageType=${garageType}, MatchType=${matchedType}, ReqRank=${v.requiredRank}, PlayerRank=${playerRankId}, MatchRank=${matchedRank}`);

            return matchedType && matchedRank;
        });

        player.call('Garage:Open', [JSON.stringify(uiVehicles)]);
    } catch (e) {
        console.error('[FACTION] Error entering garage:', e);
    }
});
