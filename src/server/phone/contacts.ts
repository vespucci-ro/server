import { Players } from '@/players/livecache';
import { PhoneContact } from '../database/models/PhoneContacts';


export const PhoneContactsServer = {
    // Get all contacts for a player
    getAll: async (player: PlayerMp) => {
        try {
            const playerData = Players.get(parseInt(player.rgscId));
            if (!playerData) {
                return JSON.stringify({ success: false, message: 'Player data not found' });
            }

            const contacts = await PhoneContact.findAll({
                where: { ownerId: playerData.id },
                order: [['name', 'ASC']]
            });

            return JSON.stringify({
                success: true,
                contacts: contacts.map(c => c.toJSON())
            });
        } catch (e) {
            console.error('[PHONE CONTACTS] Error getting contacts:', e);
            return JSON.stringify({ success: false, message: 'Database error' });
        }
    },

    // Add a new contact
    add: async (player: PlayerMp, dataJson: string) => {
        try {
            const playerData = Players.get(parseInt(player.rgscId));
            if (!playerData) {
                return JSON.stringify({ success: false, message: 'Player data not found' });
            }

            const data = JSON.parse(dataJson);

            if (!data.name || !data.phone) {
                return JSON.stringify({ success: false, message: 'Name and phone are required' });
            }

            const contact = await PhoneContact.create({
                ownerId: playerData.id,
                name: data.name,
                phone: data.phone,
                email: data.email || ''
            });

            return JSON.stringify({
                success: true,
                contact: contact.toJSON()
            });
        } catch (e) {
            console.error('[PHONE CONTACTS] Error adding contact:', e);
            return JSON.stringify({ success: false, message: 'Database error' });
        }
    },

    // Edit an existing contact
    edit: async (player: PlayerMp, contactId: number, dataJson: string) => {
        try {
            const playerData = Players.get(parseInt(player.rgscId));
            if (!playerData) {
                return JSON.stringify({ success: false, message: 'Player data not found' });
            }

            const data = JSON.parse(dataJson);

            const contact = await PhoneContact.findOne({
                where: {
                    id: contactId,
                    ownerId: playerData.id
                }
            });

            if (!contact) {
                return JSON.stringify({ success: false, message: 'Contact not found' });
            }

            if (!data.name || !data.phone) {
                return JSON.stringify({ success: false, message: 'Name and phone are required' });
            }

            await contact.update({
                name: data.name,
                phone: data.phone,
                email: data.email || ''
            });

            return JSON.stringify({
                success: true,
                contact: contact.toJSON()
            });
        } catch (e) {
            console.error('[PHONE CONTACTS] Error editing contact:', e);
            return JSON.stringify({ success: false, message: 'Database error' });
        }
    },

    // Remove a contact
    remove: async (player: PlayerMp, contactId: number) => {
        try {
            const playerData = Players.get(parseInt(player.rgscId));
            if (!playerData) {
                return JSON.stringify({ success: false, message: 'Player data not found' });
            }

            const contact = await PhoneContact.findOne({
                where: {
                    id: contactId,
                    ownerId: playerData.id
                }
            });

            if (!contact) {
                return JSON.stringify({ success: false, message: 'Contact not found' });
            }

            await contact.destroy();

            return JSON.stringify({ success: true });
        } catch (e) {
            console.error('[PHONE CONTACTS] Error removing contact:', e);
            return JSON.stringify({ success: false, message: 'Database error' });
        }
    }
};

// Register procedures
mp.events.addProc('phone:contacts:getAll', PhoneContactsServer.getAll);
mp.events.addProc('phone:contacts:add', PhoneContactsServer.add);
mp.events.addProc('phone:contacts:edit', PhoneContactsServer.edit);
mp.events.addProc('phone:contacts:remove', PhoneContactsServer.remove);
