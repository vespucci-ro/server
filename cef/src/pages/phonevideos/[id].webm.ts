import type { APIRoute } from 'astro';
import fs from 'fs';
import path from 'path';

export const prerender = false;

export const GET: APIRoute = async ({ params }) => {
	const id = params.id;
	if (!id) {
		return new Response('Missing id', { status: 400 });
	}

	const videosDir = path.join(process.cwd(), 'public', 'phonevideos');
	const gifPath = path.join(videosDir, `${id}.gif`);

	if (fs.existsSync(gifPath)) {
		return new Response(null, {
			status: 302,
			headers: {
				Location: `/phonevideos/${id}.gif`,
			},
		});
	}

	return new Response('Not found', { status: 404 });
};
