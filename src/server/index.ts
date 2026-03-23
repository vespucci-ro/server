import './setup';

import './discord';
/* Discord Bot RPC */

/* Players related stuff */
import './players/livecache';
import './players/join';
import './players/periodic-save';
import './players/afk';
import './players/hud-update';
import './players/needs';
import './players/creation';
import './players/animation';
import './players/interaction';
import './players/fingerpointing';
import './players/playerlist';
import './players/playerlist-actions';
import './players/laptop';
import './players/referral';
import './players/wheel';
/* Players related stuff */

/* Chat */
import './chat';
import './chat/commands';
import './chat/threedme';
import './chat/extra-commands';
/* Chat */

/* Inventory */
import './inventory';
import './inventory/commands';
import './inventory/radio';
import './inventory/trunk-access';
/* Inventory */

/* Keybinds */
import './keybinds';
/* Keybinds */

/* Admin */
import './admin/commands';
/* Admin */

/* Weather */
import './world/weather';
/* Weather */

/* Vehicles */
import './vehicles/vehicleshop';
import './vehicles/vehicleshop_admin';
import './vehicles/vip_vehicleshop';
import './vehicles/vip_vehicleshop_admin';
import './vehicles/garages';
import './vehicles/fuel';
import './vehicles/gasstations';
import './vehicles/oilwells';
import './vehicles/petrolist';
import './vehicles/tuning';
import './vehicles/mechanic';
import './vehicles/security';
import './vehicles/engine';
import './vehicles/drift';
import './weapons/attachments';
import './weapons/damage';
import './shops/clothing';
import './shops/clothingitems';
import './shops/hairstyle';
import './shops/tattoo';
import './markets';
import './banking';
import './death/index';
import './vehicles/airride';
import './vehicles/carwash';
import './vehicles/management';
import './vehicles/speedcams';
import './vehicles/givecar';
import './vehicles/scoalasoferi';
import './inventory/usables';
/* Vehicles */

import './doors';
import './factions';
import './tickets';

/* MDT System */
import './mdt';
import './mdt/jailpolitie';
/* MDT System */
import './players/idcards';

import './cnn';

/* Phone System */
import './phone/contacts';
import './phone/settings';
import './phone/calls';
import './phone/phone-calls';
import './phone/messages';
import './phone/maps';
import './phone/calendar';
import './phone/camera';
import './phone/gallery';
import './phone/fotogram';
import './phone/banking';
import './phone/garage';
import './phone/auctions';
import './phone/vaymo';
import './phone/appstore';
/* Phone System */
import './players/voice';
import './miscs/attachments';
import './miscs/polyzones';
import './players/emotes';

/* Gamemode */
import './gamemode/contract';
import './gamemode/contract/vehicle_sale';
/* Gamemode */

import './stats';
import './shop';
import './jobs';
import './jobs/fireman';
import './jobs/cleaner';
import './jobs/taxi';
import './jobs/oilwell';
import './jobs/petrolist';
import './jobs/transportforestier';
import './jobs/electrician';
import './jobs/trucking';
import './jobs/miner';
import './jobs/curier';
/* Jobs *//* Jobs */

import './vehicles/trailer_sync';
import './vehicles/vehicle_sync';
import './vehicles/utillitruck';
import './core/auth';
import './police/fines';
import './features/dicegame';
import './features/blackjack';
import { spawn } from 'child_process';
import axios from 'axios';

const DISCORD_WEBHOOK_URL = "https://discord.com/api/webhooks/1478202234540920954/HSLECnP54Q8nK2NBdmCYDDOYHe81DhqO2oBta72bf39pcvCMAhbwxCpIryMxCuy3Qjmc";
const BAN_TIMEOUT_MS = 120000;
const SPAM_THRESHOLD = 500; // Limită pachete mari per fereastră
const SPAM_WINDOW_MS = 30000;

interface PendingConnection {
    timer: NodeJS.Timeout;
}

interface SpamTracker {
    count: number;
    lastSeen: number;
}

const pendingIPs: Map<string, PendingConnection> = new Map();
const spamTracker: Map<string, SpamTracker> = new Map();
const GAME_PORTS = ["22005", "22006"];

async function sendDiscord(title: string, description: string, color: number) {
    try {
        await axios.post(DISCORD_WEBHOOK_URL, {
            embeds: [{ title, description, color, timestamp: new Date().toISOString() }]
        });
    } catch (e: any) { console.error("Discord Error:", e.message); }
}

// Monitorizăm log-ul de kernel
const tail = spawn('sudo', ['tail', '-f', '/var/log/kern.log']);

tail.stdout.on('data', (data: Buffer) => {
    const lines = data.toString().split('\n');
    for (const line of lines) {
        if (line.includes("NEW_CONN:")) {
            const ipMatch = line.match(/SRC=([0-9\.]+)/);
            const portMatch = line.match(/DPT=([0-9]+)/);
            const sizeMatches = line.match(/LEN=([0-9]+)/g);
            const packetSize = sizeMatches ? sizeMatches[sizeMatches.length - 1].split('=')[1] : "Unknown";

            if (ipMatch && portMatch) {
                const ip = ipMatch[1];
                const port = portMatch[1];

                if (ip !== '127.0.0.1' && GAME_PORTS.includes(port)) {
                    checkSpam(ip, port, packetSize);
                    if (!pendingIPs.has(ip)) {
                        handleExternalDetection(ip, port, packetSize);
                    }
                }
            }
        }
    }
});

function checkSpam(ip: string, port: string, size: string) {
    const now = Date.now();
    const stats = spamTracker.get(ip) || { count: 0, lastSeen: now };

    if (now - stats.lastSeen > SPAM_WINDOW_MS) stats.count = 1;
    else stats.count++;

    stats.lastSeen = now;
    spamTracker.set(ip, stats);

    if (stats.count > SPAM_THRESHOLD) {
        executeBan(ip, `Anti-Spam: Prea multe pachete mari (${size} bytes)`);
    }
}

function handleExternalDetection(ip: string, _port: string, size: string) {
    sendDiscord("🔍 Conexiune Nouă", `IP: **${ip}**\nPort: **${_port}**\nSize: **${size} bytes**`, 3447003);

    const timer = setTimeout(() => {
        executeBan(ip, "Handshake Timeout (30s)");
    }, BAN_TIMEOUT_MS);

    pendingIPs.set(ip, { timer });
}

// @ts-ignore
mp.events.add('incomingConnection', (ip: string, serial: string, rgscName: string) => {
    const connection = pendingIPs.get(ip);
    if (connection) {
        clearTimeout(connection.timer);
        pendingIPs.delete(ip);
        spamTracker.delete(ip);
        sendDiscord("✅ Validat", `IP: **${ip}**\nJucător: **${rgscName}**`, 3066993);
        spawn('sudo', ['ipset', 'add', 'active_players', ip]);
    }
});

function executeBan(ip: string, reason: string) {
    const connection = pendingIPs.get(ip);
    if (connection) clearTimeout(connection.timer);
    pendingIPs.delete(ip);
    // sendDiscord("🚫 POC BAN", `IP: **${ip}**\nMotiv: ${reason}`, 15158528);
    // spawn('sudo', ['ipset', 'add', 'blacklist', ip]);
}