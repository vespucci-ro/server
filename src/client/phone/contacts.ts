import { NUI } from '@/nui/browser';

export const PhoneClient = {
    // Load contacts from server and send to UI
    loadContacts: async () => {
        try {
            const resultJson = await mp.events.callRemoteProc('phone:contacts:getAll');
            const result = JSON.parse(resultJson);

            if (result.success) {
                // Send contacts to UI as JSON string
                NUI.call('phone:contacts:receiveAll', JSON.stringify(result.contacts));
            } else {
                console.error('[PHONE] Failed to load contacts:', result.message);
            }
        } catch (e) {
            console.error('[PHONE] Error loading contacts:', e);
        }
    },

    // Add a new contact
    addContact: async (name: string, phone: string, email: string) => {
        try {
            const dataJson = JSON.stringify({ name, phone, email });
            const resultJson = await mp.events.callRemoteProc('phone:contacts:add', dataJson);
            const result = JSON.parse(resultJson);

            if (result.success) {
                // Send new contact to UI
                NUI.call('phone:contacts:receiveAdd', JSON.stringify(result.contact));
            } else {
                console.error('[PHONE] Failed to add contact:', result.message);
                NUI.call('phone:contacts:error', result.message);
            }
        } catch (e) {
            console.error('[PHONE] Error adding contact:', e);
            NUI.call('phone:contacts:error', 'Failed to add contact');
        }
    },

    // Edit an existing contact
    editContact: async (id: number, name: string, phone: string, email: string) => {
        try {
            const dataJson = JSON.stringify({ name, phone, email });
            const resultJson = await mp.events.callRemoteProc('phone:contacts:edit', id, dataJson);
            const result = JSON.parse(resultJson);

            if (result.success) {
                // Send updated contact to UI
                NUI.call('phone:contacts:receiveEdit', JSON.stringify(result.contact));
            } else {
                console.error('[PHONE] Failed to edit contact:', result.message);
                NUI.call('phone:contacts:error', result.message);
            }
        } catch (e) {
            console.error('[PHONE] Error editing contact:', e);
            NUI.call('phone:contacts:error', 'Failed to edit contact');
        }
    },

    // Remove a contact
    removeContact: async (id: number) => {
        try {
            const resultJson = await mp.events.callRemoteProc('phone:contacts:remove', id);
            const result = JSON.parse(resultJson);

            if (result.success) {
                // Notify UI to remove contact
                NUI.call('phone:contacts:receiveRemove', id);
            } else {
                console.error('[PHONE] Failed to remove contact:', result.message);
                NUI.call('phone:contacts:error', result.message);
            }
        } catch (e) {
            console.error('[PHONE] Error removing contact:', e);
            NUI.call('phone:contacts:error', 'Failed to remove contact');
        }
    }
};

// Register UI event listeners
mp.events.add('phone:contacts:load', () => {
    PhoneClient.loadContacts();
});

mp.events.add('phone:contacts:add', (name: string, phone: string, email: string) => {
    PhoneClient.addContact(name, phone, email);
});

mp.events.add('phone:contacts:edit', (id: number, name: string, phone: string, email: string) => {
    PhoneClient.editContact(id, name, phone, email);
});

mp.events.add('phone:contacts:remove', (id: number) => {
    PhoneClient.removeContact(id);
});
