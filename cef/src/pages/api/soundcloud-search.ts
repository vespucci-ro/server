import type { APIRoute } from 'astro';

export const prerender = false;

type SoundCloudTrack = {
    id: number;
    title: string;
    duration: number;
    artwork_url?: string | null;
    permalink_url?: string;
    user?: {
        username?: string;
        avatar_url?: string | null;
    };
};

const SEARCH_CACHE_TTL = 5 * 60 * 1000;
const CLIENT_ID_CACHE_TTL = 60 * 60 * 1000;

const searchCache = new Map<string, { results: any[]; timestamp: number }>();
let cachedClientId: { value: string; timestamp: number } | null = null;

const getBestArtwork = (track: SoundCloudTrack) => {
    const raw = track.artwork_url || track.user?.avatar_url || '';
    if (!raw) return '';
    return raw.replace('-large.', '-t500x500.');
};

const formatDuration = (durationMs: number) => {
    const totalSeconds = Math.max(0, Math.floor((Number(durationMs) || 0) / 1000));
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${String(seconds).padStart(2, '0')}`;
};

const getSoundCloudClientId = async () => {
    if (cachedClientId && Date.now() - cachedClientId.timestamp < CLIENT_ID_CACHE_TTL) {
        return cachedClientId.value;
    }

    const homepage = await fetch('https://soundcloud.com', {
        headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36'
        }
    });

    if (!homepage.ok) {
        throw new Error(`SoundCloud homepage fetch failed: ${homepage.status}`);
    }

    const html = await homepage.text();
    const scriptMatches = [...html.matchAll(/<script\s+crossorigin\s+src="(https:\/\/a-v2\.sndcdn\.com\/assets\/[^\"]+\.js)"/g)];
    if (!scriptMatches.length) {
        throw new Error('Could not locate SoundCloud asset scripts');
    }

    for (const match of scriptMatches) {
        const scriptUrl = match[1];
        const scriptResponse = await fetch(scriptUrl, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36'
            }
        });

        if (!scriptResponse.ok) continue;

        const body = await scriptResponse.text();
        const clientIdMatch = body.match(/client_id\s*:\s*"([a-zA-Z0-9]{32})"/) || body.match(/client_id=([a-zA-Z0-9]{32})/);
        if (!clientIdMatch) continue;

        cachedClientId = {
            value: clientIdMatch[1],
            timestamp: Date.now()
        };

        return cachedClientId.value;
    }

    throw new Error('Could not extract SoundCloud client_id');
};

export const POST: APIRoute = async ({ request }) => {
    try {
        const body = await request.json();
        const query = String(body?.query || '').trim();
        const requestedLimit = Number(body?.limit || 15);
        const limit = Math.max(1, Math.min(30, requestedLimit));

        if (!query) {
            return new Response(JSON.stringify({ error: 'Search query is required' }), {
                status: 400,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        const cacheKey = `${query}:${limit}`;
        const cached = searchCache.get(cacheKey);
        if (cached && Date.now() - cached.timestamp < SEARCH_CACHE_TTL) {
            return new Response(JSON.stringify({ results: cached.results }), {
                status: 200,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        const clientId = await getSoundCloudClientId();
        const endpoint = new URL('https://api-v2.soundcloud.com/search/tracks');
        endpoint.searchParams.set('q', query);
        endpoint.searchParams.set('client_id', clientId);
        endpoint.searchParams.set('limit', String(limit));
        endpoint.searchParams.set('offset', '0');
        endpoint.searchParams.set('linked_partitioning', '1');

        const response = await fetch(endpoint.toString(), {
            headers: {
                'Accept': 'application/json',
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36'
            }
        });

        if (!response.ok) {
            throw new Error(`SoundCloud search failed: ${response.status}`);
        }

        const payload = await response.json();
        const collection = Array.isArray(payload?.collection) ? payload.collection as SoundCloudTrack[] : [];

        const results = collection.map((track) => {
            const durationMs = Number(track.duration || 0);
            return {
                id: track.id,
                title: track.title || 'Unknown Track',
                artist: track.user?.username || 'Unknown Artist',
                thumbnail: getBestArtwork(track),
                duration: Math.max(0, Math.floor(durationMs / 1000)),
                durationLabel: formatDuration(durationMs),
                permalink: track.permalink_url || '',
                streamUrl: `/api/soundcloud-stream?trackId=${encodeURIComponent(String(track.id))}`,
                defaultVolume: 0.3,
                minVolume: 0,
                maxVolume: 1
            };
        }).filter((track) => Boolean(track.id));

        searchCache.set(cacheKey, { results, timestamp: Date.now() });

        if (searchCache.size > 120) {
            const now = Date.now();
            for (const [key, value] of searchCache.entries()) {
                if (now - value.timestamp > SEARCH_CACHE_TTL) {
                    searchCache.delete(key);
                }
            }
        }

        return new Response(JSON.stringify({ results }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        });
    } catch (error) {
        const message = error instanceof Error ? error.message : 'Unknown error';
        console.error('[SoundCloud Search] Error:', message);
        return new Response(JSON.stringify({ error: 'Failed to search SoundCloud', details: message }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
};

export const GET: APIRoute = async () => {
    return new Response(JSON.stringify({
        error: 'Please use POST method',
        message: 'Send a POST request with { "query": "search term" } in the body'
    }), {
        status: 405,
        headers: { 'Content-Type': 'application/json' }
    });
};
