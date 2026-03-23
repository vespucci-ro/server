/**
 * Client-side handler for trucking UI (trucker job menu and admin job creator)
 */

import { NUI } from '@/nui/browser';
import { Chat } from '@/nui/chat';

// Open trucker job selection UI
mp.events.add('client:trucker:openUI', () => {
    console.log('[TRUCKING] Received client:trucker:openUI event');
    NUI.SetFocus(true, true);
    NUI.call('trucker:open');
    console.log('[TRUCKING] Called NUI trucker:open');

    // Request jobs every time UI is opened to ensure fresh data
    mp.events.callRemote('server:trucking:loadJobs');
});

// Close trucker job selection UI
mp.events.add('tirist:ui:closed', () => {
    NUI.SetFocus(false, false);
    NUI.call('trucker:close');
});

// Open trucking job creator (admin)
mp.events.add('client:truckerAdmin:openUI', () => {
    NUI.SetFocus(true, true);
    NUI.call('truckerAdmin:open');
});

Chat.RegisterCommand('truckadmin', () => {
    NUI.SetFocus(true, true);
    NUI.call('truckerAdmin:open');
}, 6);

// Close job creator
mp.events.add('jobCreator:ui:closed', () => {
    NUI.SetFocus(false, false);
    NUI.call('truckerAdmin:close');
});

console.log('[TRUCKING] Trucking UI client handlers loaded');
