import { createRequire } from 'module';
import path from 'path';
export { renderers } from '../../renderers.mjs';

const require = createRequire(import.meta.url);
const youtubedl = require("youtube-dl-exec");
const prerender = false;
const GET = async ({ url }) => {
  const videoUrl = url.searchParams.get("url");
  const videoId = videoUrl ? videoUrl.includes("v=") ? new URL(videoUrl).searchParams.get("v") : videoUrl.split("/").pop() : null;
  if (!videoId) {
    return new Response(JSON.stringify({ error: "Valid YouTube URL is required" }), {
      status: 400,
      headers: { "Content-Type": "application/json" }
    });
  }
  const fullUrl = `https://www.youtube.com/watch?v=${videoId}`;
  const cookiePath = path.resolve("./youtube_cookies.txt");
  try {
    console.log("[YouTube Stream] Attempting yt-dlp extraction with cookies for:", videoId);
    const output = await youtubedl(fullUrl, {
      dumpSingleJson: true,
      noCheckCertificates: true,
      noWarnings: true,
      preferFreeFormats: true,
      cookies: cookiePath,
      addHeader: ["referer:youtube.com", "user-agent:googlebot"]
    });
    if (output && output.url) {
      console.log(`[YouTube Stream] SUCCESS: Streaming via yt-dlp + cookies`);
      const streamResponse = await fetch(output.url, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
          "Range": "bytes=0-"
        }
      });
      const headers = new Headers();
      headers.set("Content-Type", "video/mp4");
      headers.set("Access-Control-Allow-Origin", "*");
      headers.set("Cache-Control", "public, max-age=3600");
      if (streamResponse.headers.get("content-length")) {
        headers.set("Content-Length", streamResponse.headers.get("content-length"));
      }
      return new Response(streamResponse.body, { headers });
    } else {
      throw new Error("yt-dlp could not find a stream URL.");
    }
  } catch (ytdlError) {
    console.warn("[YouTube Stream] yt-dlp failed, falling back to basic ytdl-core:", ytdlError instanceof Error ? ytdlError.message : String(ytdlError));
    try {
      const ytdl = require("@distube/ytdl-core");
      const requestOptions = {
        headers: {
          "User-Agent": "com.google.ios.youtube/19.29.1 (iPhone16,2; U; CPU iOS 17_5_1 like Mac OS X; en_US)",
          "X-Goog-Api-Format-Version": "2"
        }
      };
      const info = await ytdl.getInfo(fullUrl, { requestOptions });
      const format = ytdl.chooseFormat(info.formats, { quality: "highest", filter: "audioandvideo" });
      if (!format || !format.url) throw new Error("Fallback failed: No metadata.");
      const response = await fetch(format.url);
      return new Response(response.body, {
        headers: {
          "Content-Type": format.mimeType || "video/mp4",
          "Access-Control-Allow-Origin": "*",
          "Content-Length": format.contentLength || ""
        }
      });
    } catch (finalError) {
      console.error("[YouTube Stream] All extraction methods failed.");
      return new Response(JSON.stringify({
        error: "All extraction methods failed.",
        details: finalError instanceof Error ? finalError.message : String(finalError)
      }), { status: 500 });
    }
  }
};

const _page = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
    __proto__: null,
    GET,
    prerender
}, Symbol.toStringTag, { value: 'Module' }));

const page = () => _page;

export { page };
