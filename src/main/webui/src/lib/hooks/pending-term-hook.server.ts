import { getUserFromCookies } from '$lib/server/auth';
import { hasPendingTerm } from '$lib/server/pending-lgpd-term';
import { redirect, type Handle } from '@sveltejs/kit';

export const ACCEPT_TERM_PATH = '/terms/accept';

const gatedPathPrefixes = ['/app', '/onbording', '/settings'];

export const handlePendingTerm: Handle = ({ event, resolve }) => {
	const user = getUserFromCookies(event.cookies);

	const pathName = event.url.pathname;

	const isGatedRoute = gatedPathPrefixes.some((prefix) => pathName.startsWith(prefix));

	const noNewTerm = !isGatedRoute || !hasPendingTerm(event.cookies);
	const isGlobalAdmin = user?.role === 'GLOBAL_ADMIN' || user?.role?.includes('GLOBAL_ADMIN');

	if (noNewTerm || isGlobalAdmin) {
		return resolve(event);
	}

	const returnTo = `${pathName}${event.url.search}`;

	throw redirect(303, `${ACCEPT_TERM_PATH}?returnTo=${encodeURIComponent(returnTo)}`);
};
