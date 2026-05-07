/**
 * Welcome to Cloudflare Workers! This is your first worker.
 *
 * - Run "npm run dev" in your terminal to start a development server
 * - Open a browser tab at http://localhost:8787/ to see your worker in action
 * - Run "npm run deploy" to publish your worker
 *
 * Learn more at https://developers.cloudflare.com/workers/
 */

export default {
	async fetch(request, env) {
		try {
			const url = new URL(request.url);
			const key = url.pathname.slice(1);

			if (!env.MY_BUCKET) {
				return new Response("Error: R2 Bucket binding 'MY_BUCKET' belum dipasang di Settings.", { status: 500 });
			}

			const object = await env.MY_BUCKET.get(key);

			if (object === null) {
				return new Response("Object Not Found", { status: 404 });
			}

			const headers = new Headers();
			object.writeHttpMetadata(headers);
			headers.set("etag", object.httpEtag);

			headers.set("Cache-Control", "public, max-age=31536000");

			return new Response(object.body, {
				headers,
			});
		} catch (e) {
			return new Response(e.stack || e.message, { status: 500 });
		}
	}
};

