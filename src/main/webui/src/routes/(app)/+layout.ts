import { redirect } from '@sveltejs/kit';
import { resolve } from '$app/paths';
import { getAccessToken, getSessionUser } from '$lib/auth/session';
import { normalizeOperationsViewMode } from '$lib/operations-view-mode.svelte';
import type { LayoutLoad } from './$types';

export const load: LayoutLoad = async ({ url }) => {
	const accessToken = await getAccessToken();

	if (!accessToken) {
		const returnTo = `${url.pathname}${url.search}`;
		throw redirect(
			307,
			`${resolve('/(site)/account/login')}?returnTo=${encodeURIComponent(returnTo)}`
		);
	}

	return {
		sidebarOpen: true,
		operationsViewMode: normalizeOperationsViewMode(undefined),
		user: getSessionUser(),
		organization: {
			id: null,
			name: '',
			logoUrl: null
		}
	};
};
