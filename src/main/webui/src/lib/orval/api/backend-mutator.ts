import { browser } from '$app/environment';

export type OrvalRequestInit = RequestInit & {
	/**
	 * Optional fetch implementation for SSR prefetching.
	 * Pass SvelteKit's `fetch` from server load functions when available.
	 */
	customFetch?: typeof fetch;
};

type OrvalResponse = {
	status: number;
	data: unknown;
	headers: Headers;
};

function normalizePath(requestPath: string) {
	return requestPath.startsWith('/') ? requestPath : `/${requestPath}`;
}

// Errors arrive as `application/problem+json`, which a plain `application/json` check misses and
// would leave as text, hiding fields like `code` from the caller.
function isJson(contentType: string) {
	const mediaType = contentType.split(';')[0].trim().toLowerCase();
	return mediaType === 'application/json' || mediaType.endsWith('+json');
}

async function parseResponseBody(response: Response) {
	const contentType = response.headers.get('content-type') ?? '';

	if (isJson(contentType)) {
		return response.json();
	}

	if (contentType.split(';')[0].trim().toLowerCase().startsWith('text/')) {
		return response.text();
	}

	return response.arrayBuffer();
}

async function toOrvalResponse(response: Response): Promise<OrvalResponse> {
	return {
		status: response.status,
		data: response.body ? await parseResponseBody(response) : undefined,
		headers: response.headers
	};
}

async function getServerFetch() {
	const { getRequestEvent } = await import('$app/server');
	return getRequestEvent().fetch;
}

async function fetchThroughBff(
	requestPath: string,
	options: OrvalRequestInit
): Promise<OrvalResponse> {
	const { customFetch, ...init } = options;
	const fetchFn = customFetch ?? (browser ? fetch : await getServerFetch());
	const response = await fetchFn(`/api${normalizePath(requestPath)}`, init);

	return toOrvalResponse(response);
}

/**
 * Shared Orval transport.
 *
 * Browser calls always go through the local `/api/...` BFF proxy.
 * Server calls default to the backend directly so SSR and server prefetches reuse the
 * same generated methods without extra caller boilerplate.
 */
export const customFetch = async <T>(
	requestPath: string,
	options: OrvalRequestInit = {}
): Promise<T> => {
	const response = await fetchThroughBff(requestPath, options);

	return response as T;
};
