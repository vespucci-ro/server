import { mkdir, writeFile } from 'fs/promises';
import { resolve, join } from 'path';
import { Buffer } from 'buffer';
export { renderers } from '../../../renderers.mjs';

const prerender = false;
const POST = async ({ request }) => {
  try {
    const contentType = request.headers.get("content-type") || "";
    console.log("[CAMERA API] Content-Type:", contentType);
    console.log("[CAMERA API] X-Photo-Id:", request.headers.get("x-photo-id"));
    console.log("[CAMERA API] Request body type:", typeof request.body);
    let photoId;
    let imageBuffer = null;
    if (contentType.includes("application/octet-stream") || contentType.startsWith("image/") || contentType === "") {
      photoId = request.headers.get("x-photo-id") || void 0;
      console.log("[CAMERA API] Attempting to read arrayBuffer...");
      const arrayBuffer = await request.arrayBuffer();
      console.log("[CAMERA API] ArrayBuffer size:", arrayBuffer.byteLength);
      if (arrayBuffer && arrayBuffer.byteLength > 0) {
        imageBuffer = Buffer.from(arrayBuffer);
        console.log("[CAMERA API] Buffer created, size:", imageBuffer.length);
      }
    } else if (contentType.includes("multipart/form-data")) {
      const form = await request.formData();
      photoId = String(form.get("photoId") || "");
      const file = form.get("file");
      if (file && typeof file !== "string") {
        const arrayBuffer = await file.arrayBuffer();
        imageBuffer = Buffer.from(arrayBuffer);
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
      photoId = body.photoId;
      if (body.imageData) {
        const base64Data = body.imageData.replace(/^data:image\/\w+;base64,/, "");
        imageBuffer = Buffer.from(base64Data, "base64");
      }
    }
    console.log("[CAMERA API] Received request:", { photoId });
    console.log("[CAMERA API] process.cwd():", process.cwd());
    if (!photoId || !imageBuffer) {
      return new Response(
        JSON.stringify({
          success: false,
          message: "Missing photoId or image data"
        }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" }
        }
      );
    }
    const publicDir = resolve(process.cwd(), "public");
    const phonePhotosDir = join(publicDir, "phonephotos");
    console.log("[CAMERA API] Public dir:", publicDir);
    console.log("[CAMERA API] Phone photos dir:", phonePhotosDir);
    try {
      await mkdir(phonePhotosDir, { recursive: true });
      console.log("[CAMERA API] Phone photos directory created/verified");
    } catch (mkdirError) {
      console.error("[CAMERA API] Error creating directories:", mkdirError);
      return new Response(
        JSON.stringify({
          success: false,
          message: "Failed to create phone photos directory",
          error: String(mkdirError)
        }),
        {
          status: 500,
          headers: { "Content-Type": "application/json" }
        }
      );
    }
    const destPath = join(phonePhotosDir, `${photoId}.webp`);
    console.log("[CAMERA API] Destination path:", destPath);
    try {
      console.log("[CAMERA API] Image buffer size:", imageBuffer.length);
      await writeFile(destPath, imageBuffer);
      console.log("[CAMERA API] Image written to destination");
    } catch (fileError) {
      console.error("[CAMERA API] Error writing file:", fileError);
      return new Response(
        JSON.stringify({
          success: false,
          message: "Failed to write image file"
        }),
        {
          status: 500,
          headers: { "Content-Type": "application/json" }
        }
      );
    }
    console.log("[CAMERA API] Photo saved:", {
      photoId,
      path: destPath
    });
    return new Response(
      JSON.stringify({
        success: true,
        photoId,
        path: `/phonephotos/${photoId}.webp`
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" }
      }
    );
  } catch (error) {
    console.error("[CAMERA API] Error saving photo:", error);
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
