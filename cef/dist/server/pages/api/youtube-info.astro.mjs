import ytdl from '@distube/ytdl-core';
export { renderers } from '../../renderers.mjs';

const prerender = false;
const infoCache = /* @__PURE__ */ new Map();
const CACHE_TTL = 1e3 * 60 * 60;
function getVideoId(url) {
  const regex = /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/;
  const match = url.match(regex);
  return match ? match[1] : null;
}
const POST = async ({ request }) => {
  try {
    const body = await request.json();
    const youtubeUrl = body.url;
    console.log("[YouTube Info] Received URL:", youtubeUrl);
    if (!youtubeUrl) {
      return new Response(JSON.stringify({ error: "YouTube URL is required" }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }
    if (!youtubeUrl.includes("youtube.com") && !youtubeUrl.includes("youtu.be")) {
      return new Response(JSON.stringify({ error: "Invalid YouTube URL" }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }
    const videoId = getVideoId(youtubeUrl);
    if (!videoId) {
      return new Response(JSON.stringify({ error: "Could not extract video ID" }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }
    const cached = infoCache.get(videoId);
    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
      console.log("[YouTube Info] Serving from cache:", videoId);
      return new Response(JSON.stringify({
        videoId,
        title: cached.title,
        thumbnail: cached.thumbnail,
        duration: cached.duration,
        cached: true
      }), {
        status: 200,
        headers: { "Content-Type": "application/json" }
      });
    }
    console.log("[YouTube Info] Fetching metadata for:", videoId);
    const info = await ytdl.getInfo(youtubeUrl);
    const title = info.videoDetails.title || "Unknown Title";
    const duration = parseInt(info.videoDetails.lengthSeconds) || 0;
    let thumbnail = "";
    if (info.videoDetails.thumbnails && Array.isArray(info.videoDetails.thumbnails) && info.videoDetails.thumbnails.length > 0) {
      const sortedThumbnails = [...info.videoDetails.thumbnails].sort((a, b) => (b.height || 0) - (a.height || 0));
      thumbnail = sortedThumbnails[0]?.url || "";
    }
    infoCache.set(videoId, {
      title,
      thumbnail,
      duration,
      timestamp: Date.now()
    });
    console.log("[YouTube Info] Successfully fetched:", { videoId, title, duration });
    return new Response(JSON.stringify({
      videoId,
      title,
      thumbnail,
      duration,
      cached: false
    }), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });
  } catch (error) {
    console.error("[YouTube Info] Error fetching video info:", error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return new Response(JSON.stringify({
      error: "Failed to fetch video information",
      details: errorMessage
    }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
};
const GET = async () => {
  return new Response(JSON.stringify({
    error: "Please use POST method",
    message: 'Send a POST request with { "url": "youtube_url" } in the body'
  }), {
    status: 405,
    headers: { "Content-Type": "application/json" }
  });
};

const _page = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
    __proto__: null,
    GET,
    POST,
    prerender
}, Symbol.toStringTag, { value: 'Module' }));

const page = () => _page;

export { page };
