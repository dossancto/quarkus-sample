import { customFetch } from '$lib/orval/api/backend-mutator';

const AUTH_PATH = '/api/auth';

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

type AuthResponse<T> = {
	status: number;
	data: T;
};

// Tokens never reach the browser. The BFF keeps them server-side behind an HttpOnly session cookie,
// so this module only talks to the BFF and never stores anything itself.
function postJson(body: unknown): RequestInit {
	return {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify(body)
	};
}

/** Returns false for invalid credentials. */
export async function signIn(username: string, password: string): Promise<boolean> {
	const response = await customFetch<AuthResponse<SessionUser>>(
		`${AUTH_PATH}/login`,
		postJson({ username, password })
	);

	return response.status === 200;
}

/** Completes the authorization code flow started by the registration page. Returns false when Keycloak rejects it. */
export async function exchangeAuthorizationCode(params: {
	code: string;
	redirectUri: string;
	codeVerifier: string;
}): Promise<boolean> {
	const response = await customFetch<AuthResponse<SessionUser>>(
		`${AUTH_PATH}/callback`,
		postJson(params)
	);

	return response.status === 200;
}

export async function getSessionUser(): Promise<SessionUser | null> {
	const response = await customFetch<AuthResponse<SessionUser>>(`${AUTH_PATH}/session`);

	return response.status === 200 ? response.data : null;
}

export async function isLoggedIn() {
	return (await getSessionUser()) !== null;
}

export async function signOut() {
	await customFetch(`${AUTH_PATH}/logout`, { method: 'POST' });
}
