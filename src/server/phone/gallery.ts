import { Players } from '../players/livecache';
import { CameraPhoto } from '../database/models/CameraPhoto';
import { CameraVideo } from '../database/models/CameraVideo';
import { PhoneContact } from '../database/models/PhoneContacts';
import { PhoneMessages } from '../database/models/PhoneMessages';
import { PhoneSettings } from '../database/models/PhoneSettings';

// Normalize phone number (add dash if needed)
const normalizePhone = (phone: string) => {
	if (!phone) return '';
	const trimmed = phone.trim();
	if (trimmed.length === 6 && !trimmed.includes('-')) {
		return `${trimmed.slice(0, 3)}-${trimmed.slice(3)}`;
	}
	return trimmed;
};

class GalleryServer {
	// Get all photos for a player
	async getPhotos(playerId: number) {
		try {
			const photos = await CameraPhoto.findAll({
				where: { ownerId: playerId },
				order: [['timestamp', 'DESC']],
			});

			const videos = await CameraVideo.findAll({
				where: { ownerId: playerId },
				order: [['timestamp', 'DESC']],
			});

			const photoList = photos.map((photo) => ({
				mediaId: photo.photoId,
				mediaUrl: `/phonephotos/${photo.photoId}.jpg`,
				mediaType: 'photo',
				createdAt: photo.timestamp,
				ownerId: photo.ownerId,
			}));

			const videoList = videos.map((video) => {
				const fs = require('fs');
				const path = require('path');
				const webmPath = path.join(process.cwd(), 'cef', 'public', 'phonevideos', `${video.videoId}.webm`);
				const gifPath = path.join(process.cwd(), 'cef', 'public', 'phonevideos', `${video.videoId}.gif`);

				const extension = fs.existsSync(webmPath) ? '.webm' : '.gif';

				return {
					mediaId: video.videoId,
					mediaUrl: `/phonevideos/${video.videoId}${extension}`,
					mediaType: 'video',
					createdAt: video.timestamp,
					ownerId: video.ownerId,
				};
			});

			const mediaList = [...photoList, ...videoList].sort((a, b) => {
				return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
			});

			console.log(`[GALLERY] Retrieved ${mediaList.length} media items for player ${playerId}`);

			return { success: true, photos: mediaList };
		} catch (error) {
			console.error('[GALLERY] Error getting photos:', error);
			return { success: false, photos: [] };
		}
	}

	// Get contacts for sharing
	async getContacts(playerId: number) {
		try {
			const contacts = await PhoneContact.findAll({
				where: { ownerId: playerId },
				order: [['name', 'ASC']],
			});

			const contactList = contacts.map((contact) => {
				const contactData = contact.toJSON() as any;
				return {
					id: contactData.id,
					name: contactData.name,
					phone: contactData.phone,
				};
			});

			console.log(`[GALLERY] Retrieved ${contactList.length} contacts for player ${playerId}`, contactList);

			return { success: true, contacts: contactList };
		} catch (error) {
			console.error('[GALLERY] Error getting contacts:', error);
			return { success: false, contacts: [] };
		}
	}

	// Share photo via message
	async sharePhoto(data: { ownerId: number; photoId: string; photoUrl: string; contactPhone: string }) {
		try {
			const { ownerId, photoId, photoUrl, contactPhone } = data;

			console.log(`[GALLERY] Player ${ownerId} sharing photo ${photoId} to ${contactPhone}`);

			// Get sender's phone number
			console.log(`[GALLERY] Looking up sender's phone settings for ownerId ${ownerId}`);
			const senderSettings = await PhoneSettings.findOne({ where: { ownerId } });
			if (!senderSettings) {
				console.error(`[GALLERY] Sender phone settings not found for ownerId ${ownerId}`);
				return { success: false, message: 'Your phone number not found' };
			}
			const senderPhone = (senderSettings.toJSON() as any).phoneNumber;
			console.log(`[GALLERY] Sender phone: ${senderPhone}`);

			// Find the recipient by phone number
			console.log(`[GALLERY] Looking up recipient by phone: ${contactPhone}`);
			const normalizedPhone = normalizePhone(contactPhone);
			console.log(`[GALLERY] Normalized phone: ${normalizedPhone}`);

			let receiverSettings = await PhoneSettings.findOne({ where: { phoneNumber: normalizedPhone } });
			// Try without dash if not found
			if (!receiverSettings && normalizedPhone.includes('-')) {
				console.log(`[GALLERY] Trying without dash: ${normalizedPhone.replace('-', '')}`);
				receiverSettings = await PhoneSettings.findOne({ where: { phoneNumber: normalizedPhone.replace('-', '') } });
			}
			// Try with dash if not found
			if (!receiverSettings && !normalizedPhone.includes('-') && normalizedPhone.length === 6) {
				const withDash = `${normalizedPhone.slice(0, 3)}-${normalizedPhone.slice(3)}`;
				console.log(`[GALLERY] Trying with dash: ${withDash}`);
				receiverSettings = await PhoneSettings.findOne({ where: { phoneNumber: withDash } });
			}

			if (!receiverSettings) {
				console.error(`[GALLERY] Recipient not found for phone ${contactPhone} (tried: ${normalizedPhone})`);
				return { success: false, message: 'Recipient not found' };
			}
			const receiverData = receiverSettings.toJSON() as any;
			const receiverId = receiverData.ownerId;
			const receiverPhone = receiverData.phoneNumber;
			console.log(`[GALLERY] Receiver ID: ${receiverId}, phone: ${receiverPhone}`);

			// Create a message with photo attachment
			console.log(`[GALLERY] Creating message in database...`);
			const message = await PhoneMessages.create({
				senderId: ownerId,
				receiverId: receiverId,
				senderPhone: senderPhone,
				receiverPhone: receiverPhone,
				message: '📷 Photo',
				photoUrl: photoUrl,
				timestamp: new Date(),
				read: false,
			});

			console.log(`[GALLERY] Photo message created:`, message.toJSON());

			const messagePayload = {
				id: (message.toJSON() as any).id,
				senderPhone: senderPhone,
				receiverPhone: receiverPhone,
				message: '📷 Photo',
				photoUrl: photoUrl,
				timestamp: (message.toJSON() as any).timestamp,
				read: false,
			};

			// Find sender player to notify them
			const sender = Array.from(Players.entries()).find(([_, playerData]) => {
				return playerData.id === ownerId;
			});

			// Notify sender (update their UI)
			if (sender) {
				const [senderPlayerMpId] = sender;
				console.log(`[GALLERY] Notifying sender (player ${senderPlayerMpId}) about photo message`);
				mp.players.at(senderPlayerMpId)?.call('phone:messages:new', [JSON.stringify(messagePayload)]);
			} else {
				console.log(`[GALLERY] Sender player not found in Players cache`);
			}

			// Notify recipient if online
			const recipient = Array.from(Players.entries()).find(([_, playerData]) => {
				return playerData.phoneNumber === receiverPhone;
			});

			if (recipient) {
				const [recipientPlayerMpId] = recipient;
				console.log(`[GALLERY] Notifying recipient (player ${recipientPlayerMpId}) about photo message`);
				mp.players.at(recipientPlayerMpId)?.call('phone:messages:new', [JSON.stringify(messagePayload)]);
			} else {
				console.log(`[GALLERY] Recipient not online or not found`);
			}

			console.log(`[GALLERY] Photo shared successfully to ${contactPhone}`);

			return {
				success: true,
				message: 'Photo sent successfully',
			};
		} catch (error) {
			console.error('[GALLERY] Error sharing photo:', error);
			return { success: false, message: 'Failed to share photo' };
		}
	}

	// Delete photo or video
	async deleteMedia(playerId: number, mediaId: string, mediaType: 'photo' | 'video') {
		try {
			const fs = require('fs').promises;
			const path = require('path');

			if (mediaType === 'video') {
				const deleted = await CameraVideo.destroy({
					where: {
						ownerId: playerId,
						videoId: mediaId,
					},
				});

				if (deleted > 0) {
					const videoPath = path.join(process.cwd(), 'cef', 'public', 'phonevideos', `${mediaId}.gif`);
					try {
						await fs.unlink(videoPath);
						console.log(`[GALLERY] Deleted video file: ${videoPath}`);
					} catch (fileError) {
						console.error(`[GALLERY] Error deleting video file:`, fileError);
					}

					console.log(`[GALLERY] Deleted video ${mediaId} for player ${playerId}`);
					return { success: true };
				}

				console.log(`[GALLERY] Video ${mediaId} not found for player ${playerId}`);
				return { success: false, message: 'Video not found' };
			}

			const deleted = await CameraPhoto.destroy({
				where: {
					ownerId: playerId,
					photoId: mediaId,
				},
			});

			if (deleted > 0) {
				const photoPath = path.join(process.cwd(), 'cef', 'public', 'phonephotos', `${mediaId}.jpg`);
				try {
					await fs.unlink(photoPath);
					console.log(`[GALLERY] Deleted photo file: ${photoPath}`);
				} catch (fileError) {
					console.error(`[GALLERY] Error deleting photo file:`, fileError);
				}

				console.log(`[GALLERY] Deleted photo ${mediaId} for player ${playerId}`);
				return { success: true };
			}

			console.log(`[GALLERY] Photo ${mediaId} not found for player ${playerId}`);
			return { success: false, message: 'Photo not found' };
		} catch (error) {
			console.error('[GALLERY] Error deleting media:', error);
			return { success: false, message: 'Failed to delete media' };
		}
	}
}

const galleryServer = new GalleryServer();

// RPC handlers
mp.events.addProc('phone:gallery:getPhotos', async (player: PlayerMp) => {
	const playerData = Players.get(parseInt(player.rgscId));
	if (!playerData) {
		console.error('[GALLERY] Player data not found for rgscId:', player.rgscId);
		return { success: false, photos: [] };
	}
	return await galleryServer.getPhotos(playerData.id);
});

mp.events.addProc('phone:gallery:getContacts', async (player: PlayerMp) => {
	const playerData = Players.get(parseInt(player.rgscId));
	if (!playerData) {
		console.error('[GALLERY] Player data not found for rgscId:', player.rgscId);
		return { success: false, contacts: [] };
	}
	return await galleryServer.getContacts(playerData.id);
});

mp.events.addProc('phone:gallery:sharePhoto', async (player: PlayerMp, dataJson: string) => {
	const playerData = Players.get(parseInt(player.rgscId));
	if (!playerData) {
		console.error('[GALLERY] Player data not found for rgscId:', player.rgscId);
		return { success: false, message: 'Player not found' };
	}
	const data = JSON.parse(dataJson);
	return await galleryServer.sharePhoto({
		ownerId: playerData.id,
		photoId: data.photoId,
		photoUrl: data.photoUrl,
		contactPhone: data.contactPhone,
	});
});

mp.events.addProc('phone:gallery:deleteMedia', async (player: PlayerMp, dataJson: string) => {
	const playerData = Players.get(parseInt(player.rgscId));
	if (!playerData) {
		console.error('[GALLERY] Player data not found for rgscId:', player.rgscId);
		return { success: false, message: 'Player not found' };
	}
	const data = JSON.parse(dataJson);
	return await galleryServer.deleteMedia(playerData.id, data.mediaId, data.mediaType);
});

console.log('[GALLERY] Gallery server initialized');

export { galleryServer };
