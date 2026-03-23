import { NUI } from '@/nui/browser';
import { Chat } from '@/nui/chat';
import { blipManager } from '../index';



export const MDTClient = {
    openMDT: async () => {
        try {
            mp.console.logInfo('[MDT CLIENT] Command /mdt executed');

            // Check access
            mp.console.logInfo('[MDT CLIENT] Calling mdt:checkAccess...');
            const accessJson = await mp.events.callRemoteProc('mdt:checkAccess');
            mp.console.logInfo('[MDT CLIENT] Received access response: ' + accessJson);

            const accessData = JSON.parse(accessJson)
            mp.console.logInfo('[MDT CLIENT] Parsed access data: ' + JSON.stringify(accessData));

            if (!accessData.success || !accessData.isPolice) {
                mp.console.logInfo('[MDT CLIENT] Access denied - not police');
                // Chat.push('Nu esti membru al politiei!');
                return;
            }

            mp.console.logInfo('[MDT CLIENT] Access granted - opening MDT');

            // Send access data to UI
            mp.console.logInfo('[MDT CLIENT] Sending access data to UI');
            NUI.call('mdt:setAccess', JSON.stringify(accessData));

            mp.console.logInfo('[MDT CLIENT] Calling mdt:open');
            NUI.call('mdt:open');

            mp.console.logInfo('[MDT CLIENT] Setting NUI focus');
            NUI.SetFocus(true, true);

            mp.console.logInfo('[MDT CLIENT] MDT opened successfully');
        } catch (e) {
            console.error('[MDT] Error opening MDT:', e);
            mp.console.logInfo('[MDT CLIENT] Error opening MDT: ' + String(e));
            // Chat.push('Eroare la deschiderea MDT-ului');
        }
    },

    closeMDT: () => {
        NUI.SetFocus(false, false);
    }
};


mp.events.add('mdtpolitie:open', () => {
    MDTClient.openMDT();
})

// UI Events
mp.events.add('mdt:close', () => {
    MDTClient.closeMDT();
});

// Records
mp.events.add('mdt:records:getAll', async () => {
    try {
        const result = await mp.events.callRemoteProc('mdt:records:getAll');
        NUI.call('mdt:records:receiveAll', result);
    } catch (e) {
        console.error('[MDT] Error getting records:', e);
    }
});

mp.events.add('mdt:records:getById', async (id: number) => {
    try {
        const result = await mp.events.callRemoteProc('mdt:records:getById', id);
        NUI.call('mdt:records:receiveById', result);
    } catch (e) {
        console.error('[MDT] Error getting record:', e);
    }
});

mp.events.add('mdt:records:search', async (query: string) => {
    try {
        const result = await mp.events.callRemoteProc('mdt:records:search', query);
        NUI.call('mdt:records:receiveSearch', result);
    } catch (e) {
        console.error('[MDT] Error searching records:', e);
    }
});

mp.events.add('mdt:records:create', async (dataJson: string) => {
    try {
        const result = await mp.events.callRemoteProc('mdt:records:create', dataJson);
        NUI.call('mdt:records:receiveCreate', result);
    } catch (e) {
        console.error('[MDT] Error creating record:', e);
    }
});

mp.events.add('mdt:records:update', async (id: number, dataJson: string) => {
    try {
        const result = await mp.events.callRemoteProc('mdt:records:update', id, dataJson);
        NUI.call('mdt:records:receiveUpdate', result);
    } catch (e) {
        console.error('[MDT] Error updating record:', e);
    }
});

mp.events.add('mdt:records:delete', async (id: number) => {
    try {
        const result = await mp.events.callRemoteProc('mdt:records:delete', id);
        NUI.call('mdt:records:receiveDelete', result);
    } catch (e) {
        console.error('[MDT] Error deleting record:', e);
    }
});

// Incidents
mp.events.add('mdt:incidents:getAll', async () => {
    try {
        const result = await mp.events.callRemoteProc('mdt:incidents:getAll');
        NUI.call('mdt:incidents:receiveAll', result);
    } catch (e) {
        console.error('[MDT] Error getting incidents:', e);
    }
});

mp.events.add('mdt:incidents:getById', async (id: number) => {
    try {
        const result = await mp.events.callRemoteProc('mdt:incidents:getById', id);
        NUI.call('mdt:incidents:receiveById', result);
    } catch (e) {
        console.error('[MDT] Error getting incident:', e);
    }
});

mp.events.add('mdt:incidents:search', async (query: string) => {
    try {
        const result = await mp.events.callRemoteProc('mdt:incidents:search', query);
        NUI.call('mdt:incidents:receiveSearch', result);
    } catch (e) {
        console.error('[MDT] Error searching incidents:', e);
    }
});

mp.events.add('mdt:incidents:create', async (dataJson: string) => {
    try {
        const result = await mp.events.callRemoteProc('mdt:incidents:create', dataJson);
        NUI.call('mdt:incidents:receiveCreate', result);
    } catch (e) {
        console.error('[MDT] Error creating incident:', e);
    }
});

mp.events.add('mdt:incidents:update', async (id: number, dataJson: string) => {
    try {
        const result = await mp.events.callRemoteProc('mdt:incidents:update', id, dataJson);
        NUI.call('mdt:incidents:receiveUpdate', result);
    } catch (e) {
        console.error('[MDT] Error updating incident:', e);
    }
});

mp.events.add('mdt:incidents:delete', async (id: number) => {
    try {
        const result = await mp.events.callRemoteProc('mdt:incidents:delete', id);
        NUI.call('mdt:incidents:receiveDelete', result);
    } catch (e) {
        console.error('[MDT] Error deleting incident:', e);
    }
});

// Fines
mp.events.add('mdt:fines:getAll', async () => {
    try {
        const result = await mp.events.callRemoteProc('mdt:fines:getAll');
        NUI.call('mdt:fines:receiveAll', result);
    } catch (e) {
        console.error('[MDT] Error getting fines:', e);
    }
});

mp.events.add('mdt:fines:getById', async (id: number) => {
    try {
        const result = await mp.events.callRemoteProc('mdt:fines:getById', id);
        NUI.call('mdt:fines:receiveById', result);
    } catch (e) {
        console.error('[MDT] Error getting fine:', e);
    }
});

mp.events.add('mdt:fines:search', async (query: string) => {
    try {
        const result = await mp.events.callRemoteProc('mdt:fines:search', query);
        NUI.call('mdt:fines:receiveSearch', result);
    } catch (e) {
        console.error('[MDT] Error searching fines:', e);
    }
});

mp.events.add('mdt:fines:create', async (dataJson: string) => {
    try {
        const result = await mp.events.callRemoteProc('mdt:fines:create', dataJson);
        NUI.call('mdt:fines:receiveCreate', result);
    } catch (e) {
        console.error('[MDT] Error creating fine:', e);
    }
});

mp.events.add('mdt:fines:update', async (id: number, dataJson: string) => {
    try {
        const result = await mp.events.callRemoteProc('mdt:fines:update', id, dataJson);
        NUI.call('mdt:fines:receiveUpdate', result);
    } catch (e) {
        console.error('[MDT] Error updating fine:', e);
    }
});

mp.events.add('mdt:fines:delete', async (id: number) => {
    try {
        const result = await mp.events.callRemoteProc('mdt:fines:delete', id);
        NUI.call('mdt:fines:receiveDelete', result);
    } catch (e) {
        console.error('[MDT] Error deleting fine:', e);
    }
});

// Vehicles
mp.events.add('mdt:vehicles:getAll', async () => {
    try {
        const result = await mp.events.callRemoteProc('mdt:vehicles:getAll');
        NUI.call('mdt:vehicles:receiveAll', result);
    } catch (e) {
        console.error('[MDT] Error getting vehicles:', e);
    }
});

mp.events.add('mdt:vehicles:getById', async (id: number) => {
    try {
        const result = await mp.events.callRemoteProc('mdt:vehicles:getById', id);
        NUI.call('mdt:vehicles:receiveById', result);
    } catch (e) {
        console.error('[MDT] Error getting vehicle:', e);
    }
});

mp.events.add('mdt:vehicles:search', async (query: string) => {
    try {
        const result = await mp.events.callRemoteProc('mdt:vehicles:search', query);
        NUI.call('mdt:vehicles:receiveSearch', result);
    } catch (e) {
        console.error('[MDT] Error searching vehicles:', e);
    }
});

mp.events.add('mdt:vehicles:create', async (dataJson: string) => {
    try {
        const result = await mp.events.callRemoteProc('mdt:vehicles:create', dataJson);
        NUI.call('mdt:vehicles:receiveCreate', result);
    } catch (e) {
        console.error('[MDT] Error creating vehicle:', e);
    }
});

mp.events.add('mdt:vehicles:update', async (id: number, dataJson: string) => {
    try {
        const result = await mp.events.callRemoteProc('mdt:vehicles:update', id, dataJson);
        NUI.call('mdt:vehicles:receiveUpdate', result);
    } catch (e) {
        console.error('[MDT] Error updating vehicle:', e);
    }
});

mp.events.add('mdt:vehicles:delete', async (id: number) => {
    try {
        const result = await mp.events.callRemoteProc('mdt:vehicles:delete', id);
        NUI.call('mdt:vehicles:receiveDelete', result);
    } catch (e) {
        console.error('[MDT] Error deleting vehicle:', e);
    }
});

mp.events.add('mdt:vehicles:getOwnedById', async (id: number) => {
    try {
        const result = await mp.events.callRemoteProc('mdt:vehicles:getOwnedById', id);
        NUI.call('mdt:vehicles:receiveOwnedById', result);
    } catch (e) {
        console.error('[MDT] Error getting owned vehicle:', e);
    }
});

// Reports
mp.events.add('mdt:reports:getAll', async () => {
    try {
        const result = await mp.events.callRemoteProc('mdt:reports:getAll');
        NUI.call('mdt:reports:receiveAll', result);
    } catch (e) {
        console.error('[MDT] Error getting reports:', e);
    }
});

mp.events.add('mdt:reports:getById', async (id: number) => {
    try {
        const result = await mp.events.callRemoteProc('mdt:reports:getById', id);
        NUI.call('mdt:reports:receiveById', result);
    } catch (e) {
        console.error('[MDT] Error getting report:', e);
    }
});

mp.events.add('mdt:reports:search', async (query: string) => {
    try {
        const result = await mp.events.callRemoteProc('mdt:reports:search', query);
        NUI.call('mdt:reports:receiveSearch', result);
    } catch (e) {
        console.error('[MDT] Error searching reports:', e);
    }
});

mp.events.add('mdt:reports:create', async (dataJson: string) => {
    try {
        const result = await mp.events.callRemoteProc('mdt:reports:create', dataJson);
        NUI.call('mdt:reports:receiveCreate', result);
    } catch (e) {
        console.error('[MDT] Error creating report:', e);
    }
});

mp.events.add('mdt:reports:update', async (id: number, dataJson: string) => {
    try {
        const result = await mp.events.callRemoteProc('mdt:reports:update', id, dataJson);
        NUI.call('mdt:reports:receiveUpdate', result);
    } catch (e) {
        console.error('[MDT] Error updating report:', e);
    }
});

mp.events.add('mdt:reports:delete', async (id: number) => {
    try {
        const result = await mp.events.callRemoteProc('mdt:reports:delete', id);
        NUI.call('mdt:reports:receiveDelete', result);
    } catch (e) {
        console.error('[MDT] Error deleting report:', e);
    }
});

mp.events.add('mdt:reports:submit', async (id: number) => {
    try {
        const result = await mp.events.callRemoteProc('mdt:reports:submit', id);
        NUI.call('mdt:reports:receiveSubmit', result);
    } catch (e) {
        console.error('[MDT] Error submitting report:', e);
    }
});

mp.events.add('mdt:reports:approve', async (id: number) => {
    try {
        const result = await mp.events.callRemoteProc('mdt:reports:approve', id);
        NUI.call('mdt:reports:receiveApprove', result);
    } catch (e) {
        console.error('[MDT] Error approving report:', e);
    }
});

// Complaints
mp.events.add('mdt:complaints:getAll', async () => {
    try {
        const result = await mp.events.callRemoteProc('mdt:complaints:getAll');
        NUI.call('mdt:complaints:receiveAll', result);
    } catch (e) {
        console.error('[MDT] Error getting complaints:', e);
    }
});

mp.events.add('mdt:complaints:getById', async (id: number) => {
    try {
        const result = await mp.events.callRemoteProc('mdt:complaints:getById', id);
        NUI.call('mdt:complaints:receiveById', result);
    } catch (e) {
        console.error('[MDT] Error getting complaint:', e);
    }
});

mp.events.add('mdt:complaints:search', async (query: string) => {
    try {
        const result = await mp.events.callRemoteProc('mdt:complaints:search', query);
        NUI.call('mdt:complaints:receiveSearch', result);
    } catch (e) {
        console.error('[MDT] Error searching complaints:', e);
    }
});

mp.events.add('mdt:complaints:create', async (dataJson: string) => {
    try {
        const result = await mp.events.callRemoteProc('mdt:complaints:create', dataJson);
        NUI.call('mdt:complaints:receiveCreate', result);
    } catch (e) {
        console.error('[MDT] Error creating complaint:', e);
    }
});

mp.events.add('mdt:complaints:update', async (id: number, dataJson: string) => {
    try {
        const result = await mp.events.callRemoteProc('mdt:complaints:update', id, dataJson);
        NUI.call('mdt:complaints:receiveUpdate', result);
    } catch (e) {
        console.error('[MDT] Error updating complaint:', e);
    }
});

mp.events.add('mdt:complaints:delete', async (id: number) => {
    try {
        const result = await mp.events.callRemoteProc('mdt:complaints:delete', id);
        NUI.call('mdt:complaints:receiveDelete', result);
    } catch (e) {
        console.error('[MDT] Error deleting complaint:', e);
    }
});

// Logs
mp.events.add('mdt:logs:getAll', async (filtersJson?: string) => {
    try {
        const result = await mp.events.callRemoteProc('mdt:logs:getAll', filtersJson);
        NUI.call('mdt:logs:receiveAll', result);
    } catch (e) {
        console.error('[MDT] Error getting logs:', e);
    }
});

mp.events.add('mdt:logs:getById', async (id: number) => {
    try {
        const result = await mp.events.callRemoteProc('mdt:logs:getById', id);
        NUI.call('mdt:logs:receiveById', result);
    } catch (e) {
        console.error('[MDT] Error getting log:', e);
    }
});

// Roster
mp.events.add('mdt:roster:getAll', async () => {
    try {
        const result = await mp.events.callRemoteProc('mdt:roster:getAll');
        NUI.call('mdt:roster:receiveAll', result);
    } catch (e) {
        console.error('[MDT] Error getting roster:', e);
    }
});

mp.events.add('mdt:roster:getById', async (playerId: number) => {
    try {
        const result = await mp.events.callRemoteProc('mdt:roster:getById', playerId);
        NUI.call('mdt:roster:receiveById', result);
    } catch (e) {
        console.error('[MDT] Error getting officer:', e);
    }
});

mp.events.add('mdt:roster:getOfficer', async (playerId: string) => {
    try {
        const result = await mp.events.callRemoteProc('mdt:roster:getById', playerId);
        NUI.call('mdt:roster:receiveOfficer', result);
    } catch (e) {
        console.error('[MDT] Error getting officer:', e);
    }
});

mp.events.add('mdt:roster:update', async (playerId: number, dataJson: string) => {
    try {
        const result = await mp.events.callRemoteProc('mdt:roster:update', playerId, dataJson);
        NUI.call('mdt:roster:receiveUpdate', result);
    } catch (e) {
        console.error('[MDT] Error updating officer:', e);
    }
});

mp.events.add('mdt:roster:updateOfficer', async (dataJson: string) => {
    try {
        const data = JSON.parse(dataJson);
        const result = await mp.events.callRemoteProc('mdt:roster:update', data.id, dataJson);
        NUI.call('mdt:roster:receiveUpdate', result);
    } catch (e) {
        console.error('[MDT] Error updating officer:', e);
    }
});

// Toggle duty status
mp.events.add('mdt:roster:toggleDuty', async () => {
    try {
        const result = await mp.events.callRemoteProc('mdt:roster:toggleDuty');
        NUI.call('mdt:dutyToggled', result);
    } catch (e) {
        console.error('[MDT] Error toggling duty:', e);
    }
});

// Get ranks
mp.events.add('mdt:roster:getRanks', async () => {
    try {
        const result = await mp.events.callRemoteProc('mdt:roster:getRanks');
        NUI.call('mdt:roster:receiveRanks', result);
    } catch (e) {
        console.error('[MDT] Error getting ranks:', e);
    }
});

// Dashboard
mp.events.add('mdt:dashboard:getStats', async () => {
    try {
        const result = await mp.events.callRemoteProc('mdt:dashboard:getStats');
        NUI.call('mdt:dashboard:receiveStats', result);
    } catch (e) {
        console.error('[MDT] Error getting dashboard stats:', e);
    }
});

// Wanted persons
mp.events.add('mdt:records:getWanted', async () => {
    try {
        const result = await mp.events.callRemoteProc('mdt:records:getWanted');
        NUI.call('mdt:records:receiveWanted', result);
    } catch (e) {
        console.error('[MDT] Error getting wanted persons:', e);
    }
});

// Map - Request blips when map page is opened
mp.events.add('mdt:map:requestBlips', () => {
    try {
        mp.console.logInfo('[MDT CLIENT] Map page requested blips');
        const allBlips = blipManager.getAllBlipsData();
        mp.console.logInfo('[MDT CLIENT] Sending ' + allBlips.length + ' blips to MDT');
        if (allBlips.length > 0) {
        }
        NUI.call('mdt:map:setBlips', JSON.stringify(allBlips));
    } catch (e) {
        mp.console.logInfo('[MDT CLIENT] Error sending blips: ' + String(e));
    }
});

// Map - Receive live officer positions
mp.events.add('mdt:map:updateOfficers', (dataJson: string) => {
    try {
        NUI.call('mdt:map:updateOfficers', dataJson);
    } catch (e) {
        console.error('[MDT] Error forwarding officer positions to NUI:', e);
    }
});

// Map - Receive tracked vehicle positions
mp.events.add('mdt:map:updateTrackedVehicles', (dataJson: string) => {
    try {
        NUI.call('mdt:map:updateTrackedVehicles', dataJson);
    } catch (e) {
        console.error('[MDT] Error forwarding tracked vehicle positions to NUI:', e);
    }
});

// Map - Start/stop tracking a vehicle by plate (called from CEF)
mp.events.add('mdt:map:startTrackVehicle', async (plate: string) => {
    try {
        await mp.events.callRemoteProc('mdt:map:startTrackVehicle', plate);
    } catch (e) {
        console.error('[MDT] Error starting vehicle tracking:', e);
    }
});

mp.events.add('mdt:map:stopTrackVehicle', async (plate?: string) => {
    try {
        await mp.events.callRemoteProc('mdt:map:stopTrackVehicle', plate || '');
    } catch (e) {
        console.error('[MDT] Error stopping vehicle tracking:', e);
    }
});

// Import backup system
import './backup';

console.log('✅ MDT Client loaded');
