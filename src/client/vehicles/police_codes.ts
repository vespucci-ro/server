import { Chat } from '@/nui/chat';
import { NUI } from '@/nui/browser';
import { PlayerData } from '@/players/data';

const normalizeFactionName = (value: any): string => {
    return String(value || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .trim()
        .toLowerCase();
};

const hasLocalPoliceHint = (): boolean => {
    const factionCandidates = [
        PlayerData?.factionName,
        PlayerData?.faction,
        PlayerData?.faction_name,
        PlayerData?.job,
        PlayerData?.jobName,
        PlayerData?.department
    ];

    return factionCandidates.some((entry) => normalizeFactionName(entry).includes('politia romana'));
};

let cachedPoliceStatus = false;
let cachedPoliceStatusUntil = 0;

const canUsePoliceCodes = async (): Promise<boolean> => {
    if (hasLocalPoliceHint()) {
        cachedPoliceStatus = true;
        cachedPoliceStatusUntil = Date.now() + 3000;
        return true;
    }

    if (Date.now() < cachedPoliceStatusUntil) {
        return cachedPoliceStatus;
    }

    try {
        const raw = await mp.events.callRemoteProc('inventory:isPoliceOfficer');
        const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
        cachedPoliceStatus = Boolean(parsed?.isPolice);
    } catch {
        cachedPoliceStatus = false;
    }

    cachedPoliceStatusUntil = Date.now() + 3000;
    return cachedPoliceStatus;
};

Chat.RegisterCommand('coduri', async () => {
    const allowed = await canUsePoliceCodes();
    if (!allowed) {
        Chat.AddMessage('Comanda disponibila doar pentru Politia Romana.', 'error');
        return;
    }

    NUI.call('PoliceCodes:Toggle');
}, 0);
