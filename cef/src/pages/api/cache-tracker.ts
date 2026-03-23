import type { APIRoute } from 'astro';
import fs from 'fs';
import path from 'path';

export const prerender = false;

// Track file usage for intelligent caching
interface CacheEntry {
    videoId: string;
    filePath: string;
    lastAccessed: number;
    isPlaying: boolean;
    playbackEndTime?: number;
}

// You could move this into a shared module
const cacheTracker = new Map<string, CacheEntry>();

// --- CONFIG ---
const CACHE_DIR = './cache';
const CACHE_LIFETIME_MS = 1000 * 60 * 60; // 1 hour

async function ensureCacheDir() {
    try {
        await fs.promises.mkdir(CACHE_DIR, { recursive: true });
    } catch {
        // ignore
    }
}

async function cleanOldCacheFiles() {
    try {
        await ensureCacheDir();
        const files = await fs.promises.readdir(CACHE_DIR);
        const now = Date.now();
        for (const file of files) {
            const filePath = path.join(CACHE_DIR, file);
            try {
                const stats = await fs.promises.stat(filePath);
                // Use mtimeMs (modified time) which is portable
                const age = now - stats.mtimeMs;
                if (age > CACHE_LIFETIME_MS) {
                    await fs.promises.unlink(filePath);
                    console.log(`[Cache Cleaner] Deleted old cache file: ${file}`);
                }
            } catch (innerErr: any) {
                // If file disappeared or is unreadable, try to unlink safely
                if (innerErr && innerErr.code !== 'ENOENT') {
                    try { await fs.promises.unlink(filePath); } catch { }
                }
            }
        }
    } catch (err: any) {
        if (err && err.code === 'ENOENT') {
            // Folder doesn’t exist yet — that’s fine (ensureCacheDir already attempted)
            return;
        }
        console.error('[Cache Cleaner] Error reading cache folder:', err);
    }
}

export const POST: APIRoute = async ({ request }) => {
    try {
        const body = await request.json();
        const { videoId, action } = body;

        if (!videoId || !action) {
            return new Response(JSON.stringify({ error: 'videoId and action required' }), {
                status: 400,
                headers: { 'Content-Type': 'application/json' },
            });
        }

        // Await the cleaner so expired files are reliably removed on each call
        await cleanOldCacheFiles();

        const existing = cacheTracker.get(videoId);
        const entry: CacheEntry = existing ?? {
            videoId,
            filePath: path.join(CACHE_DIR, `${videoId}.mp3`),
            lastAccessed: Date.now(),
            isPlaying: false,
            playbackEndTime: undefined,
        };

        // Update lastAccessed when we have an existing entry
        entry.lastAccessed = Date.now();

        switch (action) {
            case 'playing':
                entry.isPlaying = true;
                entry.playbackEndTime = undefined;
                console.log(`[Cache Tracker] ${videoId} is now playing`);
                break;

            case 'stopped':
                entry.isPlaying = false;
                entry.playbackEndTime = Date.now();
                console.log(`[Cache Tracker] ${videoId} stopped`);
                break;

            case 'paused':
                entry.isPlaying = false;
                console.log(`[Cache Tracker] ${videoId} paused`);
                break;

            default:
                return new Response(JSON.stringify({ error: 'unknown action' }), {
                    status: 400,
                    headers: { 'Content-Type': 'application/json' },
                });
        }

        cacheTracker.set(videoId, entry);

        return new Response(JSON.stringify({ success: true }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
        });

    } catch (error) {
        console.error('[Cache Tracker] Error:', error);
        return new Response(JSON.stringify({ error: 'Internal error' }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' },
        });
    }
};
