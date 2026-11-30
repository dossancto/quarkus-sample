import type { Cookies } from '@sveltejs/kit';
import { getTokens } from './auth-cookies';
import type { ApplicationRoles } from '$lib/orval/generated/retv1.schemas';

type JwtClaims = {
	sub?: string;
	nameid?: string;
	organization_id?: string;
	unique_name?: string;
	plan?: string;
	role?: string;
	email_confirmed?: boolean | string;
};

export type UserFromToken = {
	userId: string;
	organizationId: string | null;
	uniqueName: string;
	plan: string | null;
	role: ApplicationRoles[] | ApplicationRoles | null;
	emailConfirmed: boolean;
};

function decodeBase64Url(input: string) {
	const normalized = input.replace(/-/g, '+').replace(/_/g, '/');
	const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=');
	return atob(padded);
}

export function getUserFromCookies(cookies: Cookies) {
	const tokens = getTokens(cookies);

	return tokens ? getJwtUserContext(tokens.accessToken) : null;
}

export function getJwtUserContext(jwtToken: string): UserFromToken | null {
	try {
		const payload = jwtToken.split('.')[1];

		if (!payload) {
			return null;
		}

		const claims = JSON.parse(decodeBase64Url(payload)) as JwtClaims;

		return {
			userId: claims.nameid ?? claims.sub ?? '',
			organizationId: claims.organization_id ?? null,
			uniqueName: claims.unique_name ?? '',
			plan: claims.plan ?? null,
			role: (claims.role as ApplicationRoles) ?? null,
			emailConfirmed:
				claims.email_confirmed === true ||
				claims.email_confirmed === 'true' ||
				claims.email_confirmed === 'True'
		};
	} catch {
		return null;
	}
}

export function isEmailConfirmed(jwtToken: string): boolean {
	return getJwtUserContext(jwtToken)?.emailConfirmed ?? false;
}
