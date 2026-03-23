import { Players } from '../players/livecache';
import { CameraPhoto } from '../database/models/CameraPhoto';
import { CameraVideo } from '../database/models/CameraVideo';

// Generate unique ID without external library
function generateUniqueId(): string {
	return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

class CameraServer {
	// Save only metadata to database (photo already saved in public)
	async savePhotoMeta(playerId: number, photoId: string) {
		try {
			const photo = await CameraPhoto.create({
				ownerId: playerId,
				photoId: photoId,
				timestamp: new Date(),
			});

			console.log(`[CAMERA] Saved photo meta ${photoId} for player ${playerId}`);

			return { success: true, photo: photo.toJSON() };
		} catch (error) {
			console.error('[CAMERA] Error saving photo meta:', error);
			return { success: false, message: 'Failed to save photo meta' };
		}
	}

	// Save only metadata to database (video already saved in public)
	async saveVideoMeta(playerId: number, videoId: string) {
		try {
			const video = await CameraVideo.create({
				ownerId: playerId,
				videoId: videoId,
				timestamp: new Date(),
			});

			console.log(`[CAMERA] Saved video meta ${videoId} for player ${playerId}`);

			return { success: true, video: video.toJSON() };
		} catch (error) {
			console.error('[CAMERA] Error saving video meta:', error);
			return { success: false, message: 'Failed to save video meta' };
		}
	}
	// Save a photo from a file (reads screenshot file and sends to API)
	async savePhotoFromFile(playerId: number, playerIdentifier: string, filename: string, isSelfieMode: boolean) {
		try {
			const fs = require('fs').promises;
			const path = require('path');

			// Read the screenshot file
			const screenshotPath = path.join(process.cwd(), 'cef', 'public', 'screenshots', filename);
			console.log('[CAMERA SERVER] Reading screenshot from:', screenshotPath);

			const imageBuffer = await fs.readFile(screenshotPath);
			const base64Data = `data:image/png;base64,${imageBuffer.toString('base64')}`;

			console.log('[CAMERA SERVER] Screenshot read, size:', imageBuffer.length, 'bytes');

			// Call the Astro API to save the photo
			const response = await fetch('http://localhost:4321/api/camera-photo', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify({
					playerIdentifier,
					screenshotName: filename,
					imageData: base64Data,
				}),
			});

			const result = await response.json();

			if (result.success) {
				// Save to database
				const photo = await CameraPhoto.create({
					ownerId: playerId,
					photoId: result.photoId,
					timestamp: new Date(),
				});

				console.log(`[CAMERA] Saved photo ${result.photoId} for player ${playerId}`);

				// Clean up the temporary screenshot file
				try {
					await fs.unlink(screenshotPath);
					console.log('[CAMERA SERVER] Temp screenshot deleted');
				} catch (e) {
					console.log('[CAMERA SERVER] Could not delete temp screenshot:', e.message);
				}

				return { success: true, photo: photo.toJSON(), photoUrl: result.photoUrl, photoId: result.photoId };
			} else {
				return { success: false, error: result.error || 'Failed to save photo' };
			}
		} catch (error) {
			console.error('[CAMERA SERVER] Error saving photo from file:', error);
			return { success: false, error: 'Internal server error: ' + error.message };
		}
	}

	// Save a photo to database using base64 data
	async savePhotoBase64(playerId: number, playerIdentifier: string, base64Data: string, isSelfieMode: boolean) {
		try {
			// Call the Astro API to save the photo
			const response = await fetch('http://localhost:4321/api/camera-photo', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify({
					playerIdentifier,
					screenshotName: `photo_${Date.now()}`,
					imageData: base64Data,
				}),
			});

			const result = await response.json();

			if (result.success) {
				// Save to database
				const photo = await CameraPhoto.create({
					ownerId: playerId,
					photoId: result.photoId,
					timestamp: new Date(),
				});

				console.log(`[CAMERA] Saved photo ${result.photoId} for player ${playerId}`);

				return { success: true, photo: photo.toJSON(), photoUrl: result.photoUrl, photoId: result.photoId };
			} else {
				return { success: false, error: result.error || 'Failed to save photo' };
			}
		} catch (error) {
			console.error('[CAMERA SERVER] Error saving photo:', error);
			return { success: false, error: 'Internal server error' };
		}
	}

	// Save a photo to database (legacy method - keeping for compatibility)
	async savePhoto(playerId: number, photoId: string) {
		try {
			const photo = await CameraPhoto.create({
				ownerId: playerId,
				photoId: photoId,
				timestamp: new Date(),
			});

			console.log(`[CAMERA] Saved photo ${photoId} for player ${playerId}`);

			return {
				success: true,
				photo: photo.toJSON(),
			};
		} catch (error) {
			console.error('[CAMERA] Error saving photo:', error);
			return { success: false, message: 'Failed to save photo' };
		}
	}

	// Get all photos for a player
	async getPhotos(playerId: number) {
		try {
			const photos = await CameraPhoto.findAll({
				where: { ownerId: playerId },
				order: [['timestamp', 'DESC']],
			});

			return {
				success: true,
				photos: photos.map(p => {
					const data = p.toJSON();
					return {
						...data,
						url: `/phonephotos/${data.photoId}.jpg`,
					};
				}),
			};
		} catch (error) {
			console.error('[CAMERA] Error fetching photos:', error);
			return { success: false, message: 'Failed to fetch photos' };
		}
	}

	// Delete a photo
	async deletePhoto(playerId: number, photoId: string) {
		try {
			const photo = await CameraPhoto.findOne({
				where: { photoId, ownerId: playerId },
			});

			if (!photo) {
				return { success: false, message: 'Photo not found' };
			}

			await photo.destroy();

			console.log(`[CAMERA] Deleted photo ${photoId} for player ${playerId}`);

			return { success: true };
		} catch (error) {
			console.error('[CAMERA] Error deleting photo:', error);
			return { success: false, message: 'Failed to delete photo' };
		}
	}
}

const cameraServer = new CameraServer();

// Event handlers
mp.events.addProc('phone:camera:savePhotoFromFile', async (player: PlayerMp, playerIdentifier: string, filename: string, isSelfieMode: boolean) => {
	const playerData = Players.get(parseInt(player.rgscId));
	if (!playerData) return JSON.stringify({ success: false, error: 'Player not found' });

	const result = await cameraServer.savePhotoFromFile(playerData.id, playerIdentifier, filename, isSelfieMode);
	return JSON.stringify(result);
});

mp.events.addProc('phone:camera:savePhotoMeta', async (player: PlayerMp, photoId: string) => {
	const playerData = Players.get(parseInt(player.rgscId));
	if (!playerData) return JSON.stringify({ success: false, message: 'Player not found' });

	const result = await cameraServer.savePhotoMeta(playerData.id, photoId);
	return JSON.stringify(result);
});

mp.events.addProc('phone:camera:saveVideoMeta', async (player: PlayerMp, videoId: string) => {
	const playerData = Players.get(parseInt(player.rgscId));
	if (!playerData) return JSON.stringify({ success: false, message: 'Player not found' });

	const result = await cameraServer.saveVideoMeta(playerData.id, videoId);
	return JSON.stringify(result);
});

mp.events.addProc('phone:camera:savePhotoBase64', async (player: PlayerMp, playerIdentifier: string, base64Data: string, isSelfieMode: boolean) => {
	const playerData = Players.get(parseInt(player.rgscId));
	if (!playerData) return JSON.stringify({ success: false, error: 'Player not found' });

	const result = await cameraServer.savePhotoBase64(playerData.id, playerIdentifier, base64Data, isSelfieMode);
	return JSON.stringify(result);
});

// Legacy handler - keeping for compatibility
mp.events.addProc('phone:camera:savePhoto', async (player: PlayerMp, photoId: string, isSelfieMode: boolean) => {
	const playerData = Players.get(parseInt(player.rgscId));
	if (!playerData) return JSON.stringify({ success: false, message: 'Player not found' });

	const result = await cameraServer.savePhoto(playerData.id, photoId);

	// Trigger photo processing with crop parameters
	if (result.success) {
		// Send crop job to CEF for processing
		player.call('phone:camera:processCrop', [photoId, isSelfieMode]);
	}

	return JSON.stringify(result);
});

mp.events.addProc('phone:camera:getPhotos', async (player: PlayerMp) => {
	const playerData = Players.get(parseInt(player.rgscId));
	if (!playerData) return JSON.stringify({ success: false, message: 'Player not found' });

	const result = await cameraServer.getPhotos(playerData.id);
	return JSON.stringify(result);
});

mp.events.addProc('phone:camera:deletePhoto', async (player: PlayerMp, photoId: string) => {
	const playerData = Players.get(parseInt(player.rgscId));
	if (!playerData) return JSON.stringify({ success: false, message: 'Player not found' });

	const result = await cameraServer.deletePhoto(playerData.id, photoId);
	return JSON.stringify(result);
});
