import { mapCustomIdentityApiConfirmEmail } from '$lib/orval/generated/identity/identity';
import { getUserFromCookies, isEmailConfirmed } from '$lib/server/auth';
import { refreshAuthTokens } from '$lib/server/auth-controlls';
import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

function getReturnPath(value: string | null) {
	if (!value || !value.startsWith('/') || value.startsWith('//')) {
		return '/app';
	}

	return value;
}

export const load: PageServerLoad = async ({ url, cookies }) => {
	const user = getUserFromCookies(cookies);
	const returnTo = getReturnPath(url.searchParams.get('returnTo'));
	const userId = url.searchParams.get('userId');
	const code = url.searchParams.get('code');
	const changedEmail = url.searchParams.get('changedEmail') ?? undefined;

	if (userId && code) {
		try {
			await mapCustomIdentityApiConfirmEmail({ userId, code, changedEmail });
		} catch {
			return { confirmed: false };
		}
	}

	const refreshedTokens = await refreshAuthTokens(cookies);

	const accessToken = refreshedTokens.accessToken;

	if (accessToken && isEmailConfirmed(accessToken)) {
		throw redirect(303, returnTo);
	}

	return { confirmed: false, user };
};
