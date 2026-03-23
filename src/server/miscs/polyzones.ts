import { PolyZones } from '../database/models/PolyZones';
import { Core } from '../core';
import { promises as fs } from 'fs';
import path from 'path';

function sanitizeFileName(input: string): string {
    return String(input || 'polyzone')
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9_-]+/g, '_')
        .replace(/^_+|_+$/g, '') || 'polyzone';
}

// Load zones and send to client when they are ready
mp.events.add('playerReady', async (player: PlayerMp) => {
    try {
        const zones = await PolyZones.findAll();
        // Send all zones directly as a JSON string to a specific client event
        player.call('PolyZone:LoadInitial', [JSON.stringify(zones)]);
    } catch (e) {
        console.error('[PolyZone] Failed to load zones for player', e);
    }
});

// Event to save a newly created PolyZone from the wizard
mp.events.add('PolyZone:SaveToDB', async (player: PlayerMp, zoneDataStr: string) => {
    try {
        // Must be an admin/staff to save polyzones 
        const playerData = await Core.GetPlayerData(player);
        if (!playerData || (playerData.admin || 0) < 5) {
            player.call('Notifications:Show', ['error', 'Access Denied', 'You need admin level 5 or higher!']);
            return;
        }

        const data = JSON.parse(zoneDataStr);

        // Upsert the zone (Create if 'pz_new', Update if existing ID)
        let zoneId = data.id;

        // If it's a completely new zone with default ID, generate a unique one based on name
        if (zoneId === 'pz_new') {
            zoneId = `${data.name}_${Date.now()}`;
        } else {
            // Check if it exists, if name changed we might just update it
            const existing = await PolyZones.findByPk(zoneId);
            if (existing) {
                await existing.update({
                    name: data.name,
                    points: data.points,
                    color: data.color,
                    minZ: data.minZ,
                    maxZ: data.maxZ,
                    options: data.options
                });

                // Broadcast updated zone to all clients
                mp.players.call('PolyZone:ReceiveNew', [JSON.stringify({
                    id: zoneId,
                    name: data.name,
                    points: data.points,
                    color: data.color,
                    minZ: data.minZ,
                    maxZ: data.maxZ,
                    options: data.options
                })]);
                return;
            }
        }

        // Create new zone in DB
        const newZone = await PolyZones.create({
            id: zoneId,
            name: data.name,
            points: data.points,
            color: data.color,
            minZ: data.minZ,
            maxZ: data.maxZ,
            options: data.options
        });

        // Broadcast new zone to all clients
        mp.players.call('PolyZone:ReceiveNew', [JSON.stringify(newZone.toJSON())]);

    } catch (e) {
        console.error('[PolyZone] Failed to save zone', e);
    }
});

// Event to delete a PolyZone from the Database
mp.events.add('PolyZone:DeleteDB', async (player: PlayerMp, zoneId: string) => {
    try {
        console.log(`[PolyZone] DeleteDB requested by ${player.name} for ID: ${zoneId}`);
        const playerData = await Core.GetPlayerData(player);
        if (!playerData || (playerData.admin || 0) < 5) {
            console.log(`[PolyZone] DeleteDB blocked for ${player.name}: Not high enough admin level.`);
            player.call('Notifications:Show', ['error', 'Access Denied', 'You need admin level 5 or higher!']);
            return;
        }

        const existing = await PolyZones.findByPk(zoneId);
        if (existing) {
            await existing.destroy();
            console.log(`[PolyZone] Zone ${zoneId} successfully deleted from Database.`);
            // Broadcast deletion to all clients
            mp.players.call('PolyZone:Remove', [zoneId]);
        } else {
            console.log(`[PolyZone] DeleteDB failed: Zone ${zoneId} not found in Database.`);
        }
    } catch (e) {
        console.error('[PolyZone] Failed to delete zone', e);
    }
});

mp.events.add('PolyZone:ExportCodeToFile', async (player: PlayerMp, payloadStr: string) => {
    try {
        const playerData = await Core.GetPlayerData(player);
        if (!playerData || (playerData.admin || 0) < 5) {
            player.call('Notifications:Show', ['error', 'Access Denied', 'You need admin level 5 or higher!']);
            return;
        }

        const payload = JSON.parse(String(payloadStr || '{}'));
        const rawName = String(payload?.name || 'polyzone');

        // Build the code string on the server side from structured data.
        // Previously the client sent a pre-built string, but that got silently
        // truncated by RAGE:MP when there were many coordinate points in the payload.
        const pts: { x: number; y: number; z: number }[] = payload?.points || [];
        const color: number[] = payload?.color || [0, 200, 255, 120];
        const minZ: number = payload?.minZ ?? 0;
        const maxZ: number = payload?.maxZ ?? 50;
        const options = payload?.options || {};

        if (!pts.length) {
            player.call('Notifications:Show', ['error', 'PolyZone Export', 'No points received for export.']);
            return;
        }

        const pointsStr = pts
            .map(p => `new mp.Vector3(${p.x.toFixed(2)}, ${p.y.toFixed(2)}, 0)`)
            .join(', ');

        const code = `new PolyZone({
    id: "${rawName}",
    name: "${rawName}",
    points: [${pointsStr}],
    color: [${color.join(', ')}] as [number, number, number, number],
    minZ: ${minZ.toFixed(2)},
    maxZ: ${maxZ.toFixed(2)},
    options: ${JSON.stringify(options)}
});`;

        const safeName = sanitizeFileName(rawName);
        const exportDir = path.resolve(process.cwd(), 'saved_positions', 'polyzones_exports');
        await fs.mkdir(exportDir, { recursive: true });

        const fileName = `${safeName}_${Date.now()}.ts`;
        const filePath = path.join(exportDir, fileName);

        const fileContent = `// Auto-exported PolyZone\n${code}\n`;
        await fs.writeFile(filePath, fileContent, 'utf8');

        player.call('Notifications:Show', ['success', 'PolyZone Export', `Saved to ${fileName}`]);
    } catch (e) {
        console.error('[PolyZone] Failed to export zone code to file', e);
        player.call('Notifications:Show', ['error', 'PolyZone Export', 'Failed to save export file.']);
    }
});
