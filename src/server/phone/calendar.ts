import { Players } from '../players/livecache';
import { CalendarEvent } from '../database/models/CalendarEvent';

class CalendarServer {
	// Get all events for a player within a date range
	async getEvents(playerId: number, startDate?: string, endDate?: string) {
		try {
			const where: any = { ownerId: playerId };

			if (startDate && endDate) {
				where.date = {
					[require('sequelize').Op.between]: [startDate, endDate]
				};
			}

			const events = await CalendarEvent.findAll({
				where,
				order: [['date', 'ASC'], ['startTime', 'ASC']],
			});

			return {
				success: true,
				events: events.map(e => e.toJSON()),
			};
		} catch (error) {
			console.error('[CALENDAR] Error fetching events:', error);
			return { success: false, message: 'Failed to fetch events' };
		}
	}

	// Create a new event
	async createEvent(playerId: number, eventData: any) {
		try {
			const event = await CalendarEvent.create({
				ownerId: playerId,
				title: eventData.title,
				description: eventData.description,
				date: eventData.date,
				startTime: eventData.startTime,
				endTime: eventData.endTime,
				color: eventData.color || '#ff3251',
				location: eventData.location,
				reminder: eventData.reminder,
			});

			console.log(`[CALENDAR] Created event "${event.title}" for player ${playerId} on ${event.date}`);

			return {
				success: true,
				event: event.toJSON(),
			};
		} catch (error) {
			console.error('[CALENDAR] Error creating event:', error);
			return { success: false, message: 'Failed to create event' };
		}
	}

	// Update an existing event
	async updateEvent(playerId: number, eventId: number, eventData: any) {
		try {
			const event = await CalendarEvent.findOne({
				where: { id: eventId, ownerId: playerId },
			});

			if (!event) {
				return { success: false, message: 'Event not found' };
			}

			await event.update({
				title: eventData.title,
				description: eventData.description,
				date: eventData.date,
				startTime: eventData.startTime,
				endTime: eventData.endTime,
				color: eventData.color,
				location: eventData.location,
				reminder: eventData.reminder,
			});

			console.log(`[CALENDAR] Updated event ${eventId} for player ${playerId}`);

			return {
				success: true,
				event: event.toJSON(),
			};
		} catch (error) {
			console.error('[CALENDAR] Error updating event:', error);
			return { success: false, message: 'Failed to update event' };
		}
	}

	// Delete an event
	async deleteEvent(playerId: number, eventId: number) {
		try {
			const event = await CalendarEvent.findOne({
				where: { id: eventId, ownerId: playerId },
			});

			if (!event) {
				return { success: false, message: 'Event not found' };
			}

			await event.destroy();

			console.log(`[CALENDAR] Deleted event ${eventId} for player ${playerId}`);

			return { success: true };
		} catch (error) {
			console.error('[CALENDAR] Error deleting event:', error);
			return { success: false, message: 'Failed to delete event' };
		}
	}
}

const calendarServer = new CalendarServer();

// Event handlers
mp.events.addProc('phone:calendar:getEvents', async (player: PlayerMp, startDate?: string, endDate?: string) => {
	const playerData = Players.get(parseInt(player.rgscId));
	if (!playerData) return JSON.stringify({ success: false, message: 'Player not found' });

	const result = await calendarServer.getEvents(playerData.id, startDate, endDate);
	return JSON.stringify(result);
});

mp.events.addProc('phone:calendar:createEvent', async (player: PlayerMp, eventDataJson: string) => {
	const playerData = Players.get(parseInt(player.rgscId));
	if (!playerData) return JSON.stringify({ success: false, message: 'Player not found' });

	const eventData = JSON.parse(eventDataJson);
	const result = await calendarServer.createEvent(playerData.id, eventData);
	return JSON.stringify(result);
});

mp.events.addProc('phone:calendar:updateEvent', async (player: PlayerMp, eventId: number, eventDataJson: string) => {
	const playerData = Players.get(parseInt(player.rgscId));
	if (!playerData) return JSON.stringify({ success: false, message: 'Player not found' });

	const eventData = JSON.parse(eventDataJson);
	const result = await calendarServer.updateEvent(playerData.id, eventId, eventData);
	return JSON.stringify(result);
});

mp.events.addProc('phone:calendar:deleteEvent', async (player: PlayerMp, eventId: number) => {
	const playerData = Players.get(parseInt(player.rgscId));
	if (!playerData) return JSON.stringify({ success: false, message: 'Player not found' });

	const result = await calendarServer.deleteEvent(playerData.id, eventId);
	return JSON.stringify(result);
});
