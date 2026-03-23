import fs from 'fs';
import path from 'path';
export { renderers } from '../../renderers.mjs';

const prerender = false;
const cacheTracker = /* @__PURE__ */ new Map();
const CACHE_DIR = "./cache";
const CACHE_LIFETIME_MS = 1e3 * 60 * 60;
async function ensureCacheDir() {
  try {
    await fs.promises.mkdir(CACHE_DIR, { recursive: true });
  } catch {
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
        const age = now - stats.mtimeMs;
        if (age > CACHE_LIFETIME_MS) {
          await fs.promises.unlink(filePath);
          console.log(`[Cache Cleaner] Deleted old cache file: ${file}`);
        }
      } catch (innerErr) {
        if (innerErr && innerErr.code !== "ENOENT") {
          try {
            await fs.promises.unlink(filePath);
          } catch {
          }
        }
      }
    }
  } catch (err) {
    if (err && err.code === "ENOENT") {
      return;
    }
    console.error("[Cache Cleaner] Error reading cache folder:", err);
  }
}
const POST = async ({ request }) => {
  try {
    const body = await request.json();
    const { videoId, action } = body;
    if (!videoId || !action) {
      return new Response(JSON.stringify({ error: "videoId and action required" }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }
    await cleanOldCacheFiles();
    const existing = cacheTracker.get(videoId);
    const entry = existing ?? {
      videoId,
      filePath: path.join(CACHE_DIR, `${videoId}.mp3`),
      lastAccessed: Date.now(),
      isPlaying: false,
      playbackEndTime: void 0
    };
    entry.lastAccessed = Date.now();
    switch (action) {
      case "playing":
        entry.isPlaying = true;
        entry.playbackEndTime = void 0;
        console.log(`[Cache Tracker] ${videoId} is now playing`);
        break;
      case "stopped":
        entry.isPlaying = false;
        entry.playbackEndTime = Date.now();
        console.log(`[Cache Tracker] ${videoId} stopped`);
        break;
      case "paused":
        entry.isPlaying = false;
        console.log(`[Cache Tracker] ${videoId} paused`);
        break;
      default:
        return new Response(JSON.stringify({ error: "unknown action" }), {
          status: 400,
          headers: { "Content-Type": "application/json" }
        });
    }
    cacheTracker.set(videoId, entry);
    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });
  } catch (error) {
    console.error("[Cache Tracker] Error:", error);
    return new Response(JSON.stringify({ error: "Internal error" }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
};

const _page = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
    __proto__: null,
    POST,
    prerender
}, Symbol.toStringTag, { value: 'Module' }));

const page = () => _page;

export { page };
