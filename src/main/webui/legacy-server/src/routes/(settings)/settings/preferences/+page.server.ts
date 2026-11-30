import type { PageServerLoad } from './$types';

export const load: PageServerLoad = ({ cookies }) => {
	const themeMode = cookies.get('theme_mode');

	return {
		themeMode: themeMode === 'dark' || themeMode === 'light' ? themeMode : 'light'
	};
};
