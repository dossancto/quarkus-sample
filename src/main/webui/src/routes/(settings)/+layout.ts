import { redirect } from '@sveltejs/kit';
import { resolve } from '$app/paths';
import { getSessionUser } from '$lib/auth/session';
import type { LayoutLoad } from './$types';

export const load: LayoutLoad = async ({ url }) => {
	const user = await getSessionUser();

	if (!user) {
		throw redirect(
			307,
			`${resolve('/(site)/account/login')}?returnTo=${encodeURIComponent(`${url.pathname}${url.search}`)}`
		);
	}

	return {
		sidebarOpen: true,
		themeMode: 'light',
		user,
		organization: {
			id: null,
			name: '',
			logoUrl: null
		}
	};
};
