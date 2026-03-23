import ytsr from 'ytsr';
export { renderers } from '../../renderers.mjs';

const prerender = false;
const searchCache = /* @__PURE__ */ new Map();
const CACHE_TTL = 5 * 60 * 1e3;
const POST = async ({ request }) => {
  try {
    const body = await request.json();
    const query = body.query;
    const limit = body.limit || 10;
    console.log("[YouTube Search] Searching for:", query, "limit:", limit);
    if (!query) {
      return new Response(JSON.stringify({ error: "Search query is required" }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }
    const cacheKey = `${query}:${limit}`;
    const cached = searchCache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
      console.log("[YouTube Search] Returning cached results");
      return new Response(JSON.stringify({ results: cached.results }), {
        status: 200,
        headers: { "Content-Type": "application/json" }
      });
    }
    const searchResults = await ytsr(query, {
      limit,
      requestOptions: {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36",
          "Accept-Language": "en-US,en;q=0.9",
          "Referer": "https://www.youtube.com/"
        }
      }
    });
    const videos = searchResults.items.filter((item) => {
      if (item.type === "video") return true;
      return false;
    }).map((video) => ({
      videoId: video.id,
      title: video.title,
      duration: video.duration,
      thumbnail: video.bestThumbnail?.url || video.thumbnails?.[0]?.url || "",
      url: video.url,
      author: video.author?.name || "Unknown",
      views: video.views,
      uploadedAt: video.uploadedAt
    })).filter((video) => video.videoId && video.url);
    searchCache.set(cacheKey, {
      results: videos,
      timestamp: Date.now()
    });
    if (searchCache.size > 100) {
      const now = Date.now();
      for (const [key, value] of searchCache.entries()) {
        if (now - value.timestamp > CACHE_TTL) {
          searchCache.delete(key);
        }
      }
    }
    console.log("[YouTube Search] Found", videos.length, "videos");
    return new Response(JSON.stringify({ results: videos }), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });
  } catch (error) {
    console.error("[YouTube Search] Error:", error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return new Response(JSON.stringify({
      error: "Failed to search YouTube",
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
    message: 'Send a POST request with { "query": "search term" } in the body'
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
