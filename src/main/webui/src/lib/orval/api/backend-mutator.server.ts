import { env } from '$env/dynamic/private';
import { getServerRequestEvent } from '$lib/orval/api/request-context.server';
import { clearPendingTerm, syncPendingTerm } from '$lib/server/pending-lgpd-term';

type OrvalResponse = {
	status: number;
	data: unknown;
	headers: Headers;
};

type OrvalRequestInit = RequestInit;

type AuthTokens = {
	accessToken: string;
	refreshToken: string;
};

function normalizePath(requestPath: string) {
	return requestPath.startsWith('/') ? requestPath : `/${requestPath}`;
}

function buildBackendUrl(path: string, search = '') {
	const backendBaseUrl = env.BACKEND_URL.replace(/\/$/, '');

	const backendUrl = new URL(normalizePath(path), `${backendBaseUrl}/`);
	if (search) {
		backendUrl.search = search;
	}
	return backendUrl;
}

// Errors arrive as `application/problem+json`; matching only `application/json` left them as text,
// hiding fields like `detail` (e.g. "InvalidCredentials") from the caller.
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

/**
 * Anonymous endpoints whose 401 means "wrong credentials/token", not "session expired": refreshing
 * and redirecting to the login page would hide the real error from the caller.
 */
const ANONYMOUS_AUTH_PATHS = new Set([
	'/login',
	'/register',
	'/refresh',
	'/forgotPassword',
	'/resetPassword',
	'/resendConfirmationEmail',
	'/confirmEmail'
]);

function isAnonymousAuthPath(requestPath: string) {
	return ANONYMOUS_AUTH_PATHS.has(normalizePath(requestPath).split('?')[0]);
}

async function toOrvalResponse(response: Response): Promise<OrvalResponse> {
	return {
		status: response.status,
		data: response.body ? await parseResponseBody(response) : undefined,
		headers: response.headers
	};
}

function buildHeaders(options: RequestInit, accessToken?: string) {
	const headers = new Headers(options.headers);

	headers.delete('host');
	headers.delete('cookie');

	if (accessToken) {
		headers.set('Authorization', `Bearer ${accessToken}`);
	}

	return headers;
}

function getCookies() {
	return getServerRequestEvent().cookies;
}

function setAuthCookies(accessToken: string, refreshToken: string) {
	const event = getServerRequestEvent();
	const cookieOptions = {
		path: '/',
		httpOnly: true,
		secure: event.url.protocol === 'https:',
		sameSite: 'strict' as const
	};

	event.cookies.set('access_token', accessToken, cookieOptions);
	event.cookies.set('refresh_token', refreshToken, cookieOptions);
}

function clearAuthCookies() {
	const event = getServerRequestEvent();
	event.cookies.delete('access_token', { path: '/' });
	event.cookies.delete('refresh_token', { path: '/' });
	clearPendingTerm(event.cookies);
}

async function refreshServerTokens(): Promise<string> {
	const event = getServerRequestEvent();
	const refreshToken = getCookies().get('refresh_token');

	if (!refreshToken) {
		clearAuthCookies();
		throw new Response(null, { status: 401 });
	}

	const refreshed = await event.fetch(buildBackendUrl('/refresh'), {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ refreshToken })
	});

	if (!refreshed.ok) {
		clearAuthCookies();
		throw new Response(null, { status: 401 });
	}

	const tokens = (await refreshed.json()) as Partial<AuthTokens>;

	if (!tokens.accessToken || !tokens.refreshToken) {
		clearAuthCookies();
		throw new Response(null, { status: 401 });
	}

	setAuthCookies(tokens.accessToken, tokens.refreshToken);
	await syncPendingTerm(event.cookies, tokens.accessToken, event.fetch);

	return tokens.accessToken;
}

export async function fetchBackendWithRefresh(
	requestPath: string,
	options: OrvalRequestInit = {}
): Promise<OrvalResponse> {
	const event = getServerRequestEvent();
	const accessToken = getCookies().get('access_token');
	const headers = buildHeaders(options, accessToken ?? undefined);
	const backendUrl = buildBackendUrl(requestPath);
	const requestInit: RequestInit = {
		...options,
		headers
	};

	let response = await event.fetch(backendUrl, requestInit);

	if (isAnonymousAuthPath(requestPath)) {
		return toOrvalResponse(response);
	}

	if (response.status === 401) {
		const refreshedAccessToken = await refreshServerTokens();
		response = await event.fetch(backendUrl, {
			...requestInit,
			headers: buildHeaders(options, refreshedAccessToken)
		});
	}

	if (response.status === 401) {
		clearAuthCookies();
	}

	return toOrvalResponse(response);
}
