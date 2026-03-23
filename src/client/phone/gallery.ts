import { NUI } from '@/nui/browser';

// Get photos
mp.events.add('phone:gallery:getPhotos', async () => {
    console.log('[GALLERY CLIENT] Getting photos');
    try {
        const photos = await mp.events.callRemoteProc('phone:gallery:getPhotos');
        console.log('[GALLERY CLIENT] Photos received from server:', photos);

        NUI.call('phone:gallery:photosReceived', JSON.stringify(photos));
    } catch (error) {
        console.error('[GALLERY CLIENT] Error getting photos:', error);
        NUI.call('phone:gallery:photosReceived', JSON.stringify({ photos: [] }));
    }
});

// Get contacts for sharing
mp.events.add('phone:gallery:getContacts', async () => {
    console.log('[GALLERY CLIENT] Getting contacts');
    try {
        const contacts = await mp.events.callRemoteProc('phone:gallery:getContacts');
        console.log('[GALLERY CLIENT] Contacts received from server:', contacts);

        NUI.call('phone:gallery:contactsReceived', JSON.stringify(contacts));
    } catch (error) {
        console.error('[GALLERY CLIENT] Error getting contacts:', error);
        NUI.call('phone:gallery:contactsReceived', JSON.stringify({ contacts: [] }));
    }
});

// Share photo
mp.events.add('phone:gallery:sharePhoto', async (dataJson: string) => {
    console.log('[GALLERY CLIENT] Sharing photo:', dataJson);
    try {
        const data = JSON.parse(dataJson);

        const result = await mp.events.callRemoteProc('phone:gallery:sharePhoto', JSON.stringify({
            photoId: data.photoId,
            photoUrl: data.photoUrl,
            contactId: data.contactId,
            contactPhone: data.contactPhone
        }));

        console.log('[GALLERY CLIENT] Photo shared result:', result);
        NUI.call('phone:gallery:photoShared', JSON.stringify(result));

        if (result.success) {
            mp.gui.chat.push(`Photo sent to ${data.contactPhone}`);
        }
    } catch (error) {
        console.error('[GALLERY CLIENT] Error sharing photo:', error);
    }
});

// Delete photo
mp.events.add('phone:gallery:deleteMedia', async (payloadJson: string) => {
    console.log('[GALLERY CLIENT] Deleting media:', payloadJson);
    try {
        const payload = JSON.parse(payloadJson);
        const result = await mp.events.callRemoteProc('phone:gallery:deleteMedia', JSON.stringify({
            mediaId: payload.mediaId,
            mediaType: payload.mediaType,
        }));

        console.log('[GALLERY CLIENT] Photo deleted result:', result);

        if (result.success) {
            NUI.call('phone:gallery:mediaDeleted', payload.mediaId);
            mp.gui.chat.push('Media deleted');
        } else {
            mp.gui.chat.push('Failed to delete media');
        }
    } catch (error) {
        console.error('[GALLERY CLIENT] Error deleting media:', error);
    }
});

// Set wallpaper
mp.events.add('phone:gallery:setWallpaper', (photoUrl: string) => {
    console.log('[GALLERY CLIENT] Setting wallpaper:', photoUrl);
    NUI.call('phone:settings:setWallpaper', photoUrl);
    mp.gui.chat.push('Wallpaper updated');
});

console.log('[GALLERY CLIENT] Gallery client initialized');

