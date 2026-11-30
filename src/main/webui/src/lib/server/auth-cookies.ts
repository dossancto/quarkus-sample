import type { Cookies } from '@sveltejs/kit';
import { clearPendingTerm } from '$lib/server/pending-lgpd-term';

const tokenCookieOptions = {
	path: '/',
	httpOnly: true,
	secure: process.env.NODE_ENV === 'production',
	sameSite: 'strict' as const
};

export function setAuthTokens(cookies: Cookies, accessToken: string, refreshToken: string) {
	cookies.set('access_token', accessToken, {
		...tokenCookieOptions,
		expires: new Date(Date.now() + 60 * 1000 * 5), // 5 minutes
		maxAge: 60 * 5 // 5 minutes
	});
	cookies.set('refresh_token', refreshToken, {
		...tokenCookieOptions,
		expires: new Date(Date.now() + 60 * 1000 * 60 * 24 * 20), // 30 days
		maxAge: 60 * 60 * 24 * 20 // 30 days
	});
}

export function clearAuthTokens(cookies: Cookies) {
	cookies.delete('access_token', { path: '/' });
	cookies.delete('refresh_token', { path: '/' });
	clearPendingTerm(cookies);
}

export function getTokens(cookies: Cookies) {
	const accessToken = getAccessToken(cookies);
	const refreshToken = getRefreshToken(cookies);

	if (!accessToken || !refreshToken) {
		return null;
	}

	if (!isRefreshTokenValid(refreshToken)) {
		return null;
	}

	const response = {
		accessToken: accessToken,
		refreshToken: refreshToken
	};

	return response;
}

export function isRefreshTokenValid(refreshToken: string) {
	try {
		const [, encodedPayload] = refreshToken.split('.');

		if (!encodedPayload) {
			return false;
		}

		const payload = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8')) as {
			exp?: unknown;
		};

		const isValid =
			typeof payload.exp === 'number' &&
			Number.isFinite(payload.exp) &&
			payload.exp * 1000 > Date.now();

		return isValid;
	} catch {
		return false;
	}
}

function getAccessToken(cookies: Cookies) {
	const accessToken = cookies.get('access_token');
	return accessToken;
}

export function getRefreshToken(cookies: Cookies) {
	return cookies.get('refresh_token');
}
