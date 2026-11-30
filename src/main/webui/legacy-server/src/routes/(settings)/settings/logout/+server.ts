import { clearAuthTokens } from '$lib/server/auth-cookies';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = ({ cookies }) => {
	clearAuthTokens(cookies);
	return new Response(null, { status: 204 });
};
