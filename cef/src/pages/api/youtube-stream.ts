import type { APIRoute } from 'astro';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const youtubedl = require('youtube-dl-exec');
import path from 'path';

export const prerender = false;

/**
 * YouTube Stream Proxy API - Authenticated extraction
 * Primary: yt-dlp with session cookies
 * Secondary: Local ytdl-core with iOS spoofing
 */
export const GET: APIRoute = async ({ url }) => {
    const videoUrl = url.searchParams.get('url');
    // Extract videoId from URL
    const videoId = videoUrl ? (videoUrl.includes('v=') ? new URL(videoUrl).searchParams.get('v') : videoUrl.split('/').pop()) : null;

    if (!videoId) {
        return new Response(JSON.stringify({ error: 'Valid YouTube URL is required' }), {
            status: 400,
            headers: { 'Content-Type': 'application/json' }
        });
    }

    const fullUrl = `https://www.youtube.com/watch?v=${videoId}`;
    const cookiePath = path.resolve('./youtube_cookies.txt');

    try {
        console.log('[YouTube Stream] Attempting yt-dlp extraction with cookies for:', videoId);

        // Try extracting with yt-dlp first (it's best at bypassing "Sign in" errors with cookies)
        const output = await youtubedl(fullUrl, {
            dumpSingleJson: true,
            noCheckCertificates: true,
            noWarnings: true,
            preferFreeFormats: true,
            cookies: cookiePath,
            addHeader: ['referer:youtube.com', 'user-agent:googlebot']
        });

        if (output && output.url) {
            console.log(`[YouTube Stream] SUCCESS: Streaming via yt-dlp + cookies`);
            
            // Note: In many cases yt-dlp returns a direct stream URL. 
            // We can redirect the player to this URL or proxy it.
            // Proxying is safer to avoid CORS and IP mismatch issues in player.
            
            const streamResponse = await fetch(output.url, {
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                    'Range': 'bytes=0-'
                }
            });

            const headers = new Headers();
            headers.set('Content-Type', 'video/mp4');
            headers.set('Access-Control-Allow-Origin', '*');
            headers.set('Cache-Control', 'public, max-age=3600');
            if (streamResponse.headers.get('content-length')) {
                headers.set('Content-Length', streamResponse.headers.get('content-length') as string);
            }

            return new Response(streamResponse.body, { headers });
        } else {
            throw new Error('yt-dlp could not find a stream URL.');
        }

    } catch (ytdlError) {
        console.warn('[YouTube Stream] yt-dlp failed, falling back to basic ytdl-core:', ytdlError instanceof Error ? ytdlError.message : String(ytdlError));
        
        // Fallback to the existing ytdl-core logic (sometimes works for non-restricted videos)
        try {
            const ytdl = require('@distube/ytdl-core');
            const requestOptions = {
                headers: {
                    'User-Agent': 'com.google.ios.youtube/19.29.1 (iPhone16,2; U; CPU iOS 17_5_1 like Mac OS X; en_US)',
                    'X-Goog-Api-Format-Version': '2',
                }
            };
            const info = await ytdl.getInfo(fullUrl, { requestOptions });
            const format = ytdl.chooseFormat(info.formats, { quality: 'highest', filter: 'audioandvideo' });

            if (!format || !format.url) throw new Error('Fallback failed: No metadata.');

            const response = await fetch(format.url);
            return new Response(response.body, {
                headers: {
                    'Content-Type': format.mimeType || 'video/mp4',
                    'Access-Control-Allow-Origin': '*',
                    'Content-Length': format.contentLength || ''
                }
            });
        } catch (finalError) {
            console.error('[YouTube Stream] All extraction methods failed.');
            return new Response(JSON.stringify({
                error: 'All extraction methods failed.',
                details: finalError instanceof Error ? finalError.message : String(finalError)
            }), { status: 500 });
        }
    }
};
