import { getUserFromCookies } from '$lib/server/auth';
import { getCurrentOrganization } from '$lib/orval/generated/organizations/organizations';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async ({ cookies, fetch }) => {
	const user = getUserFromCookies(cookies)!;
	const response = await getCurrentOrganization({ customFetch: fetch });
	const organization = response.status === 200 ? response.data : null;

	return {
		sidebarOpen: cookies.get('sidebar_open') !== 'false',
		user,
		organization: {
			name: organization?.name ?? '',
			logoUrl: organization?.logoUrl ?? null
		}
	};
};
