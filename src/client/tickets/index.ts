console.log("[Tickets] Client module loading...");
import { NUI } from "@/nui/browser";

// --- Events from Server ---

mp.events.add('tickets:openCreator', () => {
    console.log("[Tickets] Received 'tickets:openCreator' from server.");
    mp.console.logInfo("[Tickets] Received 'tickets:openCreator' from server. Opening NUI.");
    NUI.call('tickets:cef:openCreator');
    NUI.execute(`if(window.openTicketCreator) window.openTicketCreator()`);
    NUI.SetFocus(true, true);
});

mp.events.add('tickets:openAdmin', (json: string) => {
    mp.console.logInfo("[Tickets] Received 'tickets:openAdmin' from server. Opening Admin NUI.");
    NUI.call('tickets:cef:openAdmin', json);
    NUI.execute(`if(window.openTicketAdmin) window.openTicketAdmin('${json.replace(/'/g, "\\'")}')`);
    NUI.SetFocus(true, true);
});

mp.events.add('tickets:updateList', (json: string) => {
    mp.console.logInfo("[Tickets] Received 'tickets:updateList' from server. Syncing NUI.");
    NUI.call('tickets:cef:updateList', json);
});

// --- Events from NUI (Proxy to Server) ---

mp.events.add('tickets:client:submit', (formJson: string) => {
    mp.console.logInfo("[Tickets] NUI triggered 'tickets:client:submit'. Proxying to server.");
    mp.events.callRemote('tickets:client:submit', formJson);
    NUI.SetFocus(false, false);
});

mp.events.add('tickets:client:accept', (ticketId: string) => {
    mp.console.logInfo(`[Tickets] Admin accepted ticket ${ticketId} via NUI.`);
    mp.events.callRemote('tickets:client:accept', ticketId);
});

mp.events.add('tickets:client:delete', (ticketId: string) => {
    mp.console.logInfo(`[Tickets] Admin deleted ticket ${ticketId} via NUI.`);
    mp.events.callRemote('tickets:client:delete', ticketId);
});

mp.events.add('tickets:client:closeCreator', () => {
    mp.console.logInfo("[Tickets] NUI closed Creator. Releasing focus.");
    NUI.SetFocus(false, false);
});

mp.events.add('tickets:client:closeAdmin', () => {
    mp.console.logInfo("[Tickets] NUI closed Admin. Releasing focus.");
    NUI.SetFocus(false, false);
});

// --- Admin Raport ---

mp.events.add('tickets:cef:openRaport', (json: string) => {
    mp.console.logInfo("[Tickets] Received 'tickets:cef:openRaport' from server.");
    NUI.call('tickets:cef:openRaport', json);
    NUI.execute(`if(window.openAdminRaport) window.openAdminRaport('${json.replace(/'/g, "\\'")}')`);
    NUI.SetFocus(true, true);
});

mp.events.add('tickets:client:closeRaport', () => {
    mp.console.logInfo("[Tickets] NUI closed Raport. Releasing focus.");
    NUI.SetFocus(false, false);
});
