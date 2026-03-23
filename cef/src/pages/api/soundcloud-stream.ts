import type { APIRoute } from 'astro';

export const prerender = false;

const CLIENT_ID_CACHE_TTL = 60 * 60 * 1000;
const STREAM_CACHE_TTL = 5 * 60 * 1000;

let cachedClientId: { value: string; timestamp: number } | null = null;
const resolvedStreamCache = new Map<string, { streamUrl: string; mimeType: string; timestamp: number }>();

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

const resolveTrackFromApi = async (clientId: string, trackId: string) => {
    const endpoint = `https://api-v2.soundcloud.com/tracks/${encodeURIComponent(trackId)}?client_id=${encodeURIComponent(clientId)}`;
    const response = await fetch(endpoint, {
        headers: {
            'Accept': 'application/json',
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36'
        }
    });

    if (!response.ok) {
        throw new Error(`SoundCloud track resolve failed: ${response.status}`);
    }

    return response.json();
};

const resolvePlayableStream = async (clientId: string, trackId: string) => {
    const cacheKey = `track:${trackId}`;
    const cached = resolvedStreamCache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < STREAM_CACHE_TTL) {
        return cached;
    }

    const track = await resolveTrackFromApi(clientId, trackId);
    const transcodings = Array.isArray(track?.media?.transcodings) ? track.media.transcodings : [];

    if (!transcodings.length) {
        throw new Error('No transcodings available for this track');
    }

    const preferred =
        transcodings.find((t: any) => t?.format?.protocol === 'progressive') ||
        transcodings.find((t: any) => t?.format?.protocol === 'hls') ||
        transcodings[0];

    const resolveUrl = `${preferred.url}?client_id=${encodeURIComponent(clientId)}`;
    const resolved = await fetch(resolveUrl, {
        headers: {
            'Accept': 'application/json',
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36'
        }
    });

    if (!resolved.ok) {
        throw new Error(`Transcoding resolve failed: ${resolved.status}`);
    }

    const payload = await resolved.json();
    if (!payload?.url) {
        throw new Error('Resolved stream URL missing');
    }

    const streamInfo = {
        streamUrl: String(payload.url),
        mimeType: preferred?.format?.mime_type || 'audio/mpeg',
        timestamp: Date.now()
    };

    resolvedStreamCache.set(cacheKey, streamInfo);
    return streamInfo;
};

export const GET: APIRoute = async ({ url, request }) => {
    try {
        const trackId = String(url.searchParams.get('trackId') || '').trim();
        if (!trackId) {
            return new Response(JSON.stringify({ error: 'trackId is required' }), {
                status: 400,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        const clientId = await getSoundCloudClientId();
        const { streamUrl, mimeType } = await resolvePlayableStream(clientId, trackId);

        const upstreamHeaders: Record<string, string> = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36'
        };

        const incomingRange = request.headers.get('range');
        if (incomingRange) {
            upstreamHeaders.Range = incomingRange;
        }

        const streamResponse = await fetch(streamUrl, {
            headers: upstreamHeaders
        });

        if (!streamResponse.ok) {
            throw new Error(`Stream fetch failed: ${streamResponse.status}`);
        }

        const headers = new Headers();
        headers.set('Content-Type', streamResponse.headers.get('content-type') || mimeType);
        headers.set('Access-Control-Allow-Origin', '*');
        headers.set('Cache-Control', 'public, max-age=120');
        headers.set('Accept-Ranges', streamResponse.headers.get('accept-ranges') || 'bytes');

        const length = streamResponse.headers.get('content-length');
        if (length) headers.set('Content-Length', length);

        const contentRange = streamResponse.headers.get('content-range');
        if (contentRange) headers.set('Content-Range', contentRange);

        const disposition = streamResponse.headers.get('content-disposition');
        if (disposition) headers.set('Content-Disposition', disposition);

        return new Response(streamResponse.body, { status: streamResponse.status, headers });
    } catch (error) {
        const message = error instanceof Error ? error.message : 'Unknown error';
        console.error('[SoundCloud Stream] Error:', message);
        return new Response(JSON.stringify({ error: 'Failed to stream SoundCloud track', details: message }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
};
