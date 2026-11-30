import { getUserFromCookies, type UserFromToken } from '$lib/server/auth';
import { redirect, type Handle, type RequestEvent, type ResolveOptions } from '@sveltejs/kit';

export const handleOrganizationOnboarding: Handle = ({ event, resolve }) => {
	const pathName = event.url.pathname;

	const isAccountRoute = pathName.startsWith('/account/');

	if (isAccountRoute) {
		return resolve(event);
	}

	const user = getUserFromCookies(event.cookies);

	if (!user) {
		return resolve(event);
	}

	const isOnboardingPage = pathName.startsWith('/onbording');

	if (isOnboardingPage) {
		return resolve(event);
	}

	return outsideOnbordingPage({
		pathname: pathName,
		user,
		event,
		resolve
	});
};

type OnbordingPageArgs = {
	pathname: string;
	user: UserFromToken;
	event: RequestEvent;
	resolve: (event: RequestEvent, opts?: ResolveOptions) => any;
};

function outsideOnbordingPage({ pathname, user, event, resolve }: OnbordingPageArgs) {
	const isAppRoute = pathname.startsWith('/app');

	const considerOnbording = isAppRoute;

	if (!considerOnbording) {
		return resolve(event);
	}

	if (!user.organizationId?.trim()) {
		throw redirect(303, '/onbording');
	}

	// TODO: Enable this when we have a plan
	// if (!user.plan?.trim()) {
	// 	throw redirect(303, '/onbording');
	// }

	return resolve(event);
}
