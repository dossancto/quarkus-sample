import { sequence } from '@sveltejs/kit/hooks';
import type { Handle } from '@sveltejs/kit';
import { redirect } from '@sveltejs/kit';
import { getTextDirection } from '$lib/paraglide/runtime';
import { paraglideMiddleware } from '$lib/paraglide/server';
import { getJwtUserContext, isEmailConfirmed } from '$lib/server/auth';
import { resolve } from '$app/paths';
import { getTokens } from '$lib/server/auth-cookies';
import { handleOrganizationOnboarding } from '$lib/hooks/organization-hook.server';
import { handlePendingTerm } from '$lib/hooks/pending-term-hook.server';

const handleAuthentication: Handle = ({ event, resolve }) => {
	if (event.url.pathname.startsWith('/app') && !getTokens(event.cookies)) {
		const returnTo = `${event.url.pathname}${event.url.search}`;
		throw redirect(303, `/account/login?returnTo=${encodeURIComponent(returnTo)}`);
	}

	return resolve(event);
};

const handleEmailConfirmation: Handle = ({ event, resolve: resolver }) => {
	const accessToken = getTokens(event.cookies)?.accessToken;
	const isConfirmationPage = event.url.pathname === resolve('/confirm-email');
	const isAccountRoute = event.url.pathname.startsWith('/account/');

	const isAppRoute = event.url.pathname.startsWith('/app');

	const emailConfirmed = accessToken && isEmailConfirmed(accessToken);

	const shouldGoToConfirmationPage =
		!emailConfirmed && !isConfirmationPage && !isAccountRoute && isAppRoute;

	if (shouldGoToConfirmationPage) {
		const returnTo = `${event.url.pathname}${event.url.search}`;

		const targetUrl = resolve('/confirm-email');

		throw redirect(303, `${targetUrl}?returnTo=${encodeURIComponent(returnTo)}`);
	}

	return resolver(event);
};

const handleParaglide: Handle = ({ event, resolve }) =>
	paraglideMiddleware(event.request, ({ request, locale }) => {
		event.request = request;

		return resolve(event, {
			transformPageChunk: ({ html }) =>
				html
					.replace('%paraglide.lang%', locale)
					.replace('%paraglide.dir%', getTextDirection(locale))
		});
	});

/**
 * Handles the application theme based on the given event and resolves the appropriate style.
 *
 * The theme is stored in a cookie named `theme_mode` and can be either `dark` or `light`.
 *
 * If the cookie is not present, the default theme is `dark`.
 */
const handleApplicationTheme: Handle = ({ event, resolve }) => {
	const themeCookie = event.cookies.get('theme_mode');

	const formatedTheme = resolveTheme(themeCookie);

	const darkThemeClass = formatedTheme === 'dark' ? 'dark' : '';

	return resolve(event, {
		transformPageChunk: ({ html }) => html.replace('%themes.darkThemeClass%', darkThemeClass)
	});

	/** Resolve the theme from the cookie */
	function resolveTheme(theme: string | undefined): 'dark' | 'light' {
		const defaultTheme = 'light';

		if (theme === 'dark' || theme === 'light') {
			return theme;
		}

		return defaultTheme;
	}
};

/**
 * Drops the `Link` preload header SvelteKit adds to page responses.
 *
 * It lists every CSS/JS chunk of the page and grows past 4 KB on larger routes, the default
 * header buffer of reverse proxies like nginx, which then answer 502 on a full page load.
 * The same preloads are already emitted as `<link>` tags in the HTML head.
 */
const handleLinkHeader: Handle = async ({ event, resolve }) => {
	const response = await resolve(event);

	if (response.headers.has('link')) {
		response.headers.delete('link');
	}

	return response;
};

export const handle: Handle = sequence(
	handleLinkHeader,
	handleParaglide,
	handleApplicationTheme,
	handleAuthentication,
	handleEmailConfirmation,
	handlePendingTerm,
	handleOrganizationOnboarding
);
