import { browser } from '$app/environment';
import { keycloak } from '$lib/keycloak/config';
import {
	postKeycloakLogout,
	postKeycloakToken,
	TokenRequestGrantType,
	type TokenResponse
} from '$lib/orval/keycloak/generated/keycloak';

const STORAGE_KEY = 'shasha.session';

// Refresh the access token this long before it expires, so requests never leave with an expired one.
const REFRESH_MARGIN_MS = 30_000;

export type Session = {
	accessToken: string;
	refreshToken: string;
	accessExpiresAt: number;
	refreshExpiresAt: number;
};

export type SessionUser = {
	id: string;
	userId: string;
	username: string;
	email: string | null;
	name: string;
	uniqueName: string;
	organizationId: string | null;
	role: string[];
	roles: string[];
};

type AccessTokenClaims = {
	sub?: string;
	preferred_username?: string;
	email?: string;
	name?: string;
	given_name?: string;
	family_name?: string;
	realm_access?: { roles?: string[] };
};

let refreshing: Promise<string | null> | null = null;

export function writeSession(tokens: TokenResponse) {
	const now = Date.now();

	const session: Session = {
		accessToken: tokens.access_token,
		refreshToken: tokens.refresh_token,
		accessExpiresAt: now + tokens.expires_in * 1000,
		refreshExpiresAt: now + tokens.refresh_expires_in * 1000
	};

	localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
}

export function readSession(): Session | null {
	if (!browser) {
		return null;
	}

	const raw = localStorage.getItem(STORAGE_KEY);

	if (!raw) {
		return null;
	}

	try {
		const session = JSON.parse(raw) as Session;
		return session.accessToken && session.refreshToken ? session : null;
	} catch {
		return null;
	}
}

export function clearSession() {
	if (browser) {
		localStorage.removeItem(STORAGE_KEY);
	}
}

export function isLoggedIn() {
	const session = readSession();
	return session !== null && session.refreshExpiresAt > Date.now();
}

/**
 * Returns a usable access token, refreshing it with the refresh token when needed.
 * Concurrent callers share one refresh request. Returns null when the user has to log in again.
 */
export async function getAccessToken(): Promise<string | null> {
	const session = readSession();

	if (!session || session.refreshExpiresAt <= Date.now()) {
		clearSession();
		return null;
	}

	if (session.accessExpiresAt - REFRESH_MARGIN_MS > Date.now()) {
		return session.accessToken;
	}

	refreshing ??= refreshTokens(session.refreshToken).finally(() => {
		refreshing = null;
	});

	return refreshing;
}

async function refreshTokens(refreshToken: string): Promise<string | null> {
	try {
		const response = await postKeycloakToken(keycloak.realm, {
			grant_type: TokenRequestGrantType.refresh_token,
			client_id: keycloak.clientId,
			refresh_token: refreshToken
		});

		if (response.status !== 200) {
			clearSession();
			return null;
		}

		writeSession(response.data);
		return response.data.access_token;
	} catch {
		return null;
	}
}

export async function signOut() {
	const session = readSession();

	if (session) {
		try {
			await postKeycloakLogout(keycloak.realm, {
				client_id: keycloak.clientId,
				refresh_token: session.refreshToken
			});
		} catch {
			// The local session is dropped either way.
		}
	}

	clearSession();
}

export function getSessionUser(): SessionUser | null {
	const session = readSession();

	if (!session) {
		return null;
	}

	const claims = decodeAccessToken(session.accessToken);

	if (!claims) {
		return null;
	}

	const username = claims.preferred_username ?? claims.email ?? '';

	return {
		id: claims.sub ?? '',
		username,
		email: claims.email ?? null,
		name:
			claims.name ??
			([claims.given_name, claims.family_name].filter(Boolean).join(' ') || username),
		userId: claims.sub ?? '',
		uniqueName: username,
		organizationId: null,
		role: claims.realm_access?.roles ?? [],
		roles: claims.realm_access?.roles ?? []
	};
}

function decodeAccessToken(token: string): AccessTokenClaims | null {
	try {
		const payload = token.split('.')[1];
		const normalized = payload.replace(/-/g, '+').replace(/_/g, '/');
		const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=');

		return JSON.parse(atob(padded)) as AccessTokenClaims;
	} catch {
		return null;
	}
}
