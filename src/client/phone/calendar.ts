import { NUI } from '@/nui/browser';

export const CalendarClient = {
	// Get events for a date range
	getEvents: async (startDate?: string, endDate?: string) => {
		try {
			const resultJson = await mp.events.callRemoteProc('phone:calendar:getEvents', startDate, endDate);
			const result = JSON.parse(resultJson);

			if (result.success) {
				NUI.call('phone:calendar:receiveEvents', JSON.stringify(result.events));
			} else {
				console.error('[CALENDAR] Failed to fetch events:', result.message);
				NUI.call('phone:calendar:error', result.message);
			}
		} catch (e) {
			console.error('[CALENDAR] Error fetching events:', e);
			NUI.call('phone:calendar:error', 'Failed to fetch events');
		}
	},

	// Create a new event
	createEvent: async (eventData: any) => {
		try {
			console.log('[CALENDAR CLIENT] Calling server to create event:', eventData);
			const dataJson = JSON.stringify(eventData);
			const resultJson = await mp.events.callRemoteProc('phone:calendar:createEvent', dataJson);
			console.log('[CALENDAR CLIENT] Server response:', resultJson);
			const result = JSON.parse(resultJson);

			if (result.success) {
				console.log('[CALENDAR CLIENT] Event created successfully:', result.event);
				NUI.call('phone:calendar:eventCreated', JSON.stringify(result.event));
			} else {
				console.error('[CALENDAR] Failed to create event:', result.message);
				NUI.call('phone:calendar:error', result.message);
			}
		} catch (e) {
			console.error('[CALENDAR] Error creating event:', e);
			NUI.call('phone:calendar:error', 'Failed to create event');
		}
	},

	// Update an existing event
	updateEvent: async (eventId: number, eventData: any) => {
		try {
			const dataJson = JSON.stringify(eventData);
			const resultJson = await mp.events.callRemoteProc('phone:calendar:updateEvent', eventId, dataJson);
			const result = JSON.parse(resultJson);

			if (result.success) {
				NUI.call('phone:calendar:eventUpdated', JSON.stringify(result.event));
			} else {
				console.error('[CALENDAR] Failed to update event:', result.message);
				NUI.call('phone:calendar:error', result.message);
			}
		} catch (e) {
			console.error('[CALENDAR] Error updating event:', e);
			NUI.call('phone:calendar:error', 'Failed to update event');
		}
	},

	// Delete an event
	deleteEvent: async (eventId: number) => {
		try {
			const resultJson = await mp.events.callRemoteProc('phone:calendar:deleteEvent', eventId);
			const result = JSON.parse(resultJson);

			if (result.success) {
				NUI.call('phone:calendar:eventDeleted', eventId);
			} else {
				console.error('[CALENDAR] Failed to delete event:', result.message);
				NUI.call('phone:calendar:error', result.message);
			}
		} catch (e) {
			console.error('[CALENDAR] Error deleting event:', e);
			NUI.call('phone:calendar:error', 'Failed to delete event');
		}
	},
};

// Register UI event listeners
mp.events.add('phone:calendar:load', (startDate?: string, endDate?: string) => {
	console.log('[CALENDAR CLIENT] Loading events:', startDate, endDate);
	CalendarClient.getEvents(startDate, endDate);
});

mp.events.add('phone:calendar:create', (eventDataJson: string) => {
	console.log('[CALENDAR CLIENT] Creating event:', eventDataJson);
	const eventData = JSON.parse(eventDataJson);
	CalendarClient.createEvent(eventData);
});

mp.events.add('phone:calendar:update', (eventId: number, eventDataJson: string) => {
	console.log('[CALENDAR CLIENT] Updating event:', eventId, eventDataJson);
	const eventData = JSON.parse(eventDataJson);
	CalendarClient.updateEvent(eventId, eventData);
});

mp.events.add('phone:calendar:delete', (eventId: number) => {
	console.log('[CALENDAR CLIENT] Deleting event:', eventId);
	CalendarClient.deleteEvent(eventId);
});
