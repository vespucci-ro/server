import type { APIRoute } from 'astro';
import fs from 'fs';
import path from 'path';
import sharp from 'sharp';
import { randomUUID } from 'crypto';

export const prerender = false;

const PHOTOS_DIR = path.join(process.cwd(), 'public', 'phone-photos');

// Ensure photos directory exists
if (!fs.existsSync(PHOTOS_DIR)) {
    fs.mkdirSync(PHOTOS_DIR, { recursive: true });
}

// POST - Save a new photo
export const POST: APIRoute = async ({ request }) => {
    try {
        const body = await request.json();
        const { playerIdentifier, screenshotName, imageData } = body;

        if (!playerIdentifier || !screenshotName || !imageData) {
            return new Response(JSON.stringify({ error: 'Missing playerIdentifier, screenshotName, or imageData' }), {
                status: 400,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        // Generate a unique photo ID
        const photoId = randomUUID();
        console.log(`[Camera API] Saving photo for player ${playerIdentifier} with ID: ${photoId}`);

        // Create player directory if it doesn't exist
        const playerDir = path.join(PHOTOS_DIR, playerIdentifier);
        if (!fs.existsSync(playerDir)) {
            fs.mkdirSync(playerDir, { recursive: true });
        }

        // Convert base64 to buffer
        const base64Data = imageData.replace(/^data:image\/\w+;base64,/, '');
        const imageBuffer = Buffer.from(base64Data, 'base64');

        // Use UUID as filename
        const photoFilename = `${photoId}.webp`;
        const destPath = path.join(playerDir, photoFilename);

        console.log(`[Camera API] Will save to: ${destPath}`);

        // Target dimensions (9:16 ratio)
        const targetWidth = 1080;
        const targetHeight = 1920;

        await sharp(imageBuffer)
            .resize(targetWidth, targetHeight, {
                fit: 'cover', // Crop to fill the dimensions
                position: 'center', // Center the crop
                kernel: sharp.kernel.lanczos3
            })
            .jpeg({ quality: 90 })
            .toFile(destPath);

        console.log(`[Camera API] Photo cropped to 9:16 (${targetWidth}x${targetHeight}) and saved: ${photoFilename}`);

        // Return the URL path to the photo with the unique ID
        const photoUrl = `/phone-photos/${playerIdentifier}/${photoFilename}`;

        return new Response(JSON.stringify({
            success: true,
            photoUrl,
            photoId,
            timestamp: Date.now() // For sorting purposes only
        }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        });
    } catch (error) {
        console.error('[Camera API] Error saving photo:', error);
        return new Response(JSON.stringify({ error: 'Internal server error' }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
};

// GET - Get all photos for a player
export const GET: APIRoute = async ({ url }) => {
    try {
        const playerIdentifier = url.searchParams.get('playerIdentifier');

        if (!playerIdentifier) {
            return new Response(JSON.stringify({ error: 'Missing playerIdentifier' }), {
                status: 400,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        const playerDir = path.join(PHOTOS_DIR, playerIdentifier);

        if (!fs.existsSync(playerDir)) {
            return new Response(JSON.stringify({ photos: [] }), {
                status: 200,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        // Read all photos from player directory
        const files = fs.readdirSync(playerDir)
            .filter(file => file.endsWith('.webp'))
            .map(file => {
                const photoId = file.replace('.webp', '');
                const stats = fs.statSync(path.join(playerDir, file));
                return {
                    id: photoId,
                    url: `/phone-photos/${playerIdentifier}/${file}`,
                    timestamp: stats.mtimeMs // Use file modification time for sorting
                };
            })
            .sort((a, b) => b.timestamp - a.timestamp) // Most recent first
            .slice(0, 100); // Limit to 100 photos

        return new Response(JSON.stringify({ photos: files }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        });
    } catch (error) {
        console.error('[Camera API] Error getting photos:', error);
        return new Response(JSON.stringify({ error: 'Internal server error' }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
};

// DELETE - Delete a photo
export const DELETE: APIRoute = async ({ request }) => {
    try {
        const body = await request.json();
        const { playerIdentifier, photoId } = body;

        console.log(`[Camera API] Delete request - Player: ${playerIdentifier}, Photo ID: ${photoId}`);

        if (!playerIdentifier || !photoId) {
            console.log('[Camera API] Delete failed - Missing parameters');
            return new Response(JSON.stringify({ error: 'Missing playerIdentifier or photoId' }), {
                status: 400,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        const photoPath = path.join(PHOTOS_DIR, playerIdentifier, `${photoId}.webp`);
        console.log(`[Camera API] Checking for photo at: ${photoPath}`);

        if (!fs.existsSync(photoPath)) {
            console.log(`[Camera API] Photo not found at path: ${photoPath}`);
            return new Response(JSON.stringify({ error: 'Photo not found' }), {
                status: 404,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        fs.unlinkSync(photoPath);
        console.log(`[Camera API] Photo deleted successfully: ${photoId}`);

        return new Response(JSON.stringify({ success: true }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        });
    } catch (error) {
        console.error('[Camera API] Error deleting photo:', error);
        return new Response(JSON.stringify({ error: 'Internal server error' }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
};
