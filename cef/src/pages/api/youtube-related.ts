import type { APIRoute } from 'astro';
import ytsr from 'ytsr';

export const prerender = false;

// Cache related videos for 10 minutes
const relatedCache = new Map<string, { results: any[], timestamp: number }>();
const CACHE_TTL = 10 * 60 * 1000; // 10 minutes

export const POST: APIRoute = async ({ request }) => {
    try {
        const body = await request.json();
        const videoId = body.videoId;
        const title = body.title;
        const limit = body.limit || 10;

        console.log('[YouTube Related] Getting related videos for:', videoId, title);

        if (!videoId && !title) {
            return new Response(JSON.stringify({ error: 'Video ID or title is required' }), {
                status: 400,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        // Check cache
        const cacheKey = `${videoId}:${limit}`;
        const cached = relatedCache.get(cacheKey);
        if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
            console.log('[YouTube Related] Returning cached results');
            return new Response(JSON.stringify({ results: cached.results }), {
                status: 200,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        // Extract artist/song name from title (basic parsing)
        const searchQuery = title ? title.split(/[-–—|]/)[0].trim() : videoId;

        // Search for related videos with spoofed headers
        const searchResults = await ytsr(searchQuery, {
            limit: limit + 5,
            requestOptions: {
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36',
                    'Accept-Language': 'en-US,en;q=0.9',
                    'Referer': 'https://www.youtube.com/',
                }
            }
        });

        // Filter and format results to only include videos (exclude the current video)
        const videos = searchResults.items
            .filter((item: any) => item.type === 'video' && item.id !== videoId)
            .slice(0, limit)
            .map((video: any) => ({
                videoId: video.id,
                title: video.title,
                duration: video.duration,
                thumbnail: video.bestThumbnail?.url || video.thumbnails?.[0]?.url || '',
                url: video.url,
                author: video.author?.name || 'Unknown',
                views: video.views,
                uploadedAt: video.uploadedAt
            }));

        // Cache results
        relatedCache.set(cacheKey, {
            results: videos,
            timestamp: Date.now()
        });

        // Clean old cache entries
        if (relatedCache.size > 50) {
            const now = Date.now();
            for (const [key, value] of relatedCache.entries()) {
                if (now - value.timestamp > CACHE_TTL) {
                    relatedCache.delete(key);
                }
            }
        }

        console.log('[YouTube Related] Found', videos.length, 'related videos');

        return new Response(JSON.stringify({ results: videos }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        });

    } catch (error) {
        console.error('[YouTube Related] Error:', error);
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        return new Response(JSON.stringify({
            error: 'Failed to get related videos',
            details: errorMessage
        }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
};
