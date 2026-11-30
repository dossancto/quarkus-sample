import { redirect, type RequestHandler } from '@sveltejs/kit';
import { fetchBackendWithRefresh } from '$lib/orval/api/backend-mutator.server';

function toResponse(data: { status: number; headers: Headers; data: unknown }) {
	const headers = new Headers(data.headers);

	headers.delete('content-encoding');
	headers.delete('content-length');

	if (data.data === undefined || data.data === null) {
		return new Response(null, { status: data.status, headers });
	}

	const body =
		data.data instanceof ArrayBuffer
			? data.data
			: typeof data.data === 'string'
				? data.data
				: JSON.stringify(data.data);

	if (
		!(data.data instanceof ArrayBuffer) &&
		typeof data.data !== 'string' &&
		!headers.has('content-type')
	) {
		headers.set('content-type', 'application/json');
	}

	return new Response(body, {
		status: data.status,
		headers
	});
}

async function proxyRequest(event: Parameters<RequestHandler>[0]) {
	const { params, url } = event;
	const requestUrl = `/${params.path}${url.search}`;
	const body =
		event.request.method === 'GET' || event.request.method === 'HEAD'
			? undefined
			: await event.request.clone().arrayBuffer();

	try {
		const response = await fetchBackendWithRefresh(requestUrl, {
			method: event.request.method,
			headers: event.request.headers,
			body
		});

		return toResponse(response);
	} catch (error) {
		if (error instanceof Response && error.status === 401) {
			throw redirect(
				303,
				`/account/login?returnTo=${encodeURIComponent(`${url.pathname}${url.search}`)}`
			);
		}

		throw error;
	}
}

export const GET: RequestHandler = proxyRequest;
export const POST: RequestHandler = proxyRequest;
export const PUT: RequestHandler = proxyRequest;
export const PATCH: RequestHandler = proxyRequest;
export const DELETE: RequestHandler = proxyRequest;
