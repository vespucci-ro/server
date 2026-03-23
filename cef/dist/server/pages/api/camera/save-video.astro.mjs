import { mkdir, writeFile } from 'fs/promises';
import { resolve, join } from 'path';
import { Buffer } from 'buffer';
export { renderers } from '../../../renderers.mjs';

const prerender = false;
const POST = async ({ request }) => {
  try {
    const contentType = request.headers.get("content-type") || "";
    console.log("[CAMERA VIDEO API] Content-Type:", contentType);
    console.log("[CAMERA VIDEO API] X-Video-Id:", request.headers.get("x-video-id"));
    let videoId;
    let videoBuffer = null;
    if (contentType.includes("video/webm") || contentType.includes("application/octet-stream") || contentType.startsWith("image/") || contentType === "") {
      videoId = request.headers.get("x-video-id") || void 0;
      console.log("[CAMERA VIDEO API] Reading arrayBuffer for video/webm...");
      const arrayBuffer = await request.arrayBuffer();
      console.log("[CAMERA VIDEO API] ArrayBuffer size:", arrayBuffer.byteLength);
      if (arrayBuffer && arrayBuffer.byteLength > 0) {
        videoBuffer = Buffer.from(arrayBuffer);
        console.log("[CAMERA VIDEO API] Buffer created, size:", videoBuffer.length);
      }
    } else if (contentType.includes("multipart/form-data")) {
      const form = await request.formData();
      videoId = String(form.get("videoId") || "");
      const file = form.get("file");
      if (file && typeof file !== "string") {
        const arrayBuffer = await file.arrayBuffer();
        videoBuffer = Buffer.from(arrayBuffer);
      }
    } else {
      const rawBody = await request.text();
      if (!rawBody || !rawBody.trim()) {
        return new Response(
          JSON.stringify({
            success: false,
            message: "Empty request body"
          }),
          {
            status: 400,
            headers: { "Content-Type": "application/json" }
          }
        );
      }
      let body;
      try {
        body = JSON.parse(rawBody);
      } catch (parseError) {
        return new Response(
          JSON.stringify({
            success: false,
            message: `Invalid JSON body: ${String(parseError)}`
          }),
          {
            status: 400,
            headers: { "Content-Type": "application/json" }
          }
        );
      }
      videoId = body.videoId;
      if (body.data) {
        const base64Data = body.data.replace(/^data:image\/\w+;base64,/, "");
        videoBuffer = Buffer.from(base64Data, "base64");
      }
    }
    if (!videoId || !videoBuffer) {
      console.log("[CAMERA VIDEO API] Validation failed - videoId:", videoId, "bufferSize:", videoBuffer?.length || 0);
      return new Response(
        JSON.stringify({
          success: false,
          message: "Missing videoId or video data"
        }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" }
        }
      );
    }
    console.log("[CAMERA VIDEO API] Saving video:", videoId, "size:", videoBuffer.length);
    const publicDir = resolve(process.cwd(), "public");
    const phoneVideosDir = join(publicDir, "phonevideos");
    await mkdir(phoneVideosDir, { recursive: true });
    const fileExtension = contentType.includes("video/webm") ? ".webm" : ".gif";
    const destPath = join(phoneVideosDir, `${videoId}${fileExtension}`);
    console.log("[CAMERA VIDEO API] Writing to:", destPath);
    await writeFile(destPath, videoBuffer);
    console.log("[CAMERA VIDEO API] File written successfully");
    return new Response(
      JSON.stringify({
        success: true,
        videoId,
        path: `/phonevideos/${videoId}${fileExtension}`
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" }
      }
    );
  } catch (error) {
    console.error("[CAMERA VIDEO API] Error saving video:", error);
    return new Response(
      JSON.stringify({
        success: false,
        message: `Internal server error: ${String(error)}`
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" }
      }
    );
  }
};

const _page = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
	__proto__: null,
	POST,
	prerender
}, Symbol.toStringTag, { value: 'Module' }));

const page = () => _page;

export { page };
