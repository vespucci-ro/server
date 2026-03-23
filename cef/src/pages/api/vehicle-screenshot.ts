import type { APIRoute } from 'astro';
import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

export const prerender = false;

const SCREENSHOTS_DIR = path.join(process.cwd(), 'public', 'vehicle-screenshots');

// Ensure screenshots directory exists
if (!fs.existsSync(SCREENSHOTS_DIR)) {
    fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true });
}

// POST - Save a vehicle screenshot with green screen removed
export const POST: APIRoute = async ({ request }) => {
    try {
        const body = await request.json();
        const { carName, imageData } = body;

        if (!carName || !imageData) {
            return new Response(JSON.stringify({ error: 'Missing carName or imageData' }), {
                status: 400,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        console.log(`[Vehicle Screenshot API] Saving screenshot for vehicle: ${carName}`);

        // Convert base64 to buffer
        const base64Data = imageData.replace(/^data:image\/\w+;base64,/, '');
        const imageBuffer = Buffer.from(base64Data, 'base64');

        // Save with car name
        const filename = `${carName}.webp`;
        const destPath = path.join(SCREENSHOTS_DIR, filename);

        console.log(`[Vehicle Screenshot API] Will save to: ${destPath}`);

        // Save as PNG to preserve transparency
        await sharp(imageBuffer)
            .png({ 
                quality: 100,
                compressionLevel: 9 
            })
            .toFile(destPath);

        console.log(`[Vehicle Screenshot API] Screenshot saved: ${filename}`);

        // Return the URL path to the screenshot
        const screenshotUrl = `/vehicle-screenshots/${filename}`;

        return new Response(JSON.stringify({
            success: true,
            screenshotUrl,
            carName,
            timestamp: Date.now()
        }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        });
    } catch (error) {
        console.error('[Vehicle Screenshot API] Error saving screenshot:', error);
        return new Response(JSON.stringify({ error: 'Internal server error' }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
};

// GET - Get a specific vehicle screenshot
export const GET: APIRoute = async ({ url }) => {
    try {
        const carName = url.searchParams.get('carName');

        if (!carName) {
            // List all screenshots
            const files = fs.readdirSync(SCREENSHOTS_DIR)
                .filter(file => file.endsWith('.webp'))
                .map(file => ({
                    carName: file.replace('.webp', ''),
                    url: `/vehicle-screenshots/${file}`
                }));

            return new Response(JSON.stringify({ screenshots: files }), {
                status: 200,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        const filename = `${carName}.webp`;
        const screenshotPath = path.join(SCREENSHOTS_DIR, filename);

        if (!fs.existsSync(screenshotPath)) {
            return new Response(JSON.stringify({ error: 'Screenshot not found' }), {
                status: 404,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        return new Response(JSON.stringify({ 
            success: true,
            url: `/vehicle-screenshots/${filename}` 
        }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        });
    } catch (error) {
        console.error('[Vehicle Screenshot API] Error getting screenshot:', error);
        return new Response(JSON.stringify({ error: 'Internal server error' }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
};
