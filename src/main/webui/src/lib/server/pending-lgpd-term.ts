import { env } from '$env/dynamic/private';
import type { Cookies } from '@sveltejs/kit';

const PENDING_TERM_COOKIE = 'pending_lgpd_term';

const pendingTermCookieOptions = {
	path: '/',
	httpOnly: true,
	secure: process.env.NODE_ENV === 'production',
	sameSite: 'strict' as const
};

function buildPendingTermUrl() {
	const backendBaseUrl = env.BACKEND_URL.replace(/\/$/, '');

	return `${backendBaseUrl}/terms/lgpd/pending`;
}

export function hasPendingTerm(cookies: Cookies) {
	return cookies.get(PENDING_TERM_COOKIE) === 'true';
}

export function markPendingTerm(cookies: Cookies) {
	cookies.set(PENDING_TERM_COOKIE, 'true', pendingTermCookieOptions);
}

export function clearPendingTerm(cookies: Cookies) {
	cookies.delete(PENDING_TERM_COOKIE, { path: '/' });
}

export async function syncPendingTerm(
	cookies: Cookies,
	accessToken: string,
	fetchFn: typeof fetch = fetch
) {
	try {
		const response = await fetchFn(buildPendingTermUrl(), {
			headers: { Authorization: `Bearer ${accessToken}` }
		});

		if (response.status === 200) {
			markPendingTerm(cookies);
		}

		if (response.status === 204) {
			clearPendingTerm(cookies);
		}
	} catch {
		return;
	}
}
