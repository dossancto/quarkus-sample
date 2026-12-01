import { redirect } from '@sveltejs/kit';
import { resolve } from '$app/paths';
import { getAccessToken, getSessionUser } from '$lib/auth/session';
import type { LayoutLoad } from './$types';

export const load: LayoutLoad = async ({ url }) => {
	if (!(await getAccessToken())) {
		throw redirect(
			307,
			`${resolve('/(site)/account/login')}?returnTo=${encodeURIComponent(`${url.pathname}${url.search}`)}`
		);
	}

	return {
		sidebarOpen: true,
		themeMode: 'light',
		user: getSessionUser(),
		organization: {
			id: null,
			name: '',
			logoUrl: null
		}
	};
};
