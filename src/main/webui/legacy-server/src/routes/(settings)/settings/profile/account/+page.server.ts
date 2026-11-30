import { getUserFromCookies } from '$lib/server/auth';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = ({ cookies }) => {
	const user = getUserFromCookies(cookies);

	return {
		user
	};
};
