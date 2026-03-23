import fs from 'fs';
import path from 'path';
export { renderers } from '../../renderers.mjs';

const prerender = false;
const GET = async ({ params }) => {
  const id = params.id;
  if (!id) {
    return new Response("Missing id", { status: 400 });
  }
  const videosDir = path.join(process.cwd(), "public", "phonevideos");
  const gifPath = path.join(videosDir, `${id}.gif`);
  if (fs.existsSync(gifPath)) {
    return new Response(null, {
      status: 302,
      headers: {
        Location: `/phonevideos/${id}.gif`
      }
    });
  }
  return new Response("Not found", { status: 404 });
};

const _page = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
	__proto__: null,
	GET,
	prerender
}, Symbol.toStringTag, { value: 'Module' }));

const page = () => _page;

export { page };
