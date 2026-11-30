import { postRefresh } from '$lib/orval/generated/identity/identity';
import { clearAuthTokens, getTokens, setAuthTokens } from '$lib/server/auth-cookies';
import { syncPendingTerm } from '$lib/server/pending-lgpd-term';
import { redirect, type Cookies } from '@sveltejs/kit';

export async function refreshAuthTokens(cookies: Cookies) {
	try {
		const tokens = getTokens(cookies);

		const refreshToken = tokens?.refreshToken;

		if (!refreshToken) {
			clearAuthTokens(cookies);
			throw redirect(303, '/account/login');
		}

		const refreshed = await postRefresh({ refreshToken });

		if (refreshed.status !== 200) {
			clearAuthTokens(cookies);
			throw redirect(303, '/account/login');
		}

		setAuthTokens(cookies, refreshed.data.accessToken, refreshed.data.refreshToken);
		await syncPendingTerm(cookies, refreshed.data.accessToken);

		return {
			accessToken: refreshed.data.accessToken,
			refreshToken: refreshed.data.refreshToken
		};
	} catch {
		throw redirect(303, '/account/login');
	}
}
