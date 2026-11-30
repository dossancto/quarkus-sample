import { keycloak } from '$lib/keycloak/config';

const PENDING_AUTH_KEY = 'shasha.pending-auth';

export const CALLBACK_PATH = '/account/callback';

type PendingAuth = {
	verifier: string;
	state: string;
};

/**
 * Keycloak has no public REST endpoint to create users, so account creation happens on Keycloak's
 * own registration page. This starts an authorization code flow with PKCE and sends the browser there.
 */
export async function startRegistration() {
	const verifier = randomBase64Url(32);
	const state = randomBase64Url(16);

	sessionStorage.setItem(
		PENDING_AUTH_KEY,
		JSON.stringify({ verifier, state } satisfies PendingAuth)
	);

	const params = new URLSearchParams({
		client_id: keycloak.clientId,
		redirect_uri: `${window.location.origin}${CALLBACK_PATH}`,
		response_type: 'code',
		scope: 'openid',
		state,
		code_challenge: await sha256Base64Url(verifier),
		code_challenge_method: 'S256'
	});

	window.location.assign(
		`${keycloak.url}/realms/${keycloak.realm}/protocol/openid-connect/registrations?${params}`
	);
}

export function getRedirectUri() {
	return `${window.location.origin}${CALLBACK_PATH}`;
}

/** Returns the PKCE verifier and state saved by `startRegistration` and forgets them. */
export function takePendingAuth(): PendingAuth | null {
	const raw = sessionStorage.getItem(PENDING_AUTH_KEY);
	sessionStorage.removeItem(PENDING_AUTH_KEY);

	if (!raw) {
		return null;
	}

	try {
		return JSON.parse(raw) as PendingAuth;
	} catch {
		return null;
	}
}

function randomBase64Url(byteLength: number) {
	return base64UrlEncode(crypto.getRandomValues(new Uint8Array(byteLength)));
}

async function sha256Base64Url(value: string) {
	const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
	return base64UrlEncode(new Uint8Array(digest));
}

function base64UrlEncode(bytes: Uint8Array) {
	let binary = '';
	for (const byte of bytes) {
		binary += String.fromCharCode(byte);
	}

	return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
