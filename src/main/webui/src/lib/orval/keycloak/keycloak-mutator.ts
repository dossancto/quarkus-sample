import { keycloak } from '$lib/keycloak/config';

export type KeycloakRequestInit = RequestInit;

type KeycloakResponse = {
	status: number;
	data: unknown;
	headers: Headers;
};

async function parseResponseBody(response: Response) {
	const text = await response.text();

	if (!text) {
		return undefined;
	}

	const contentType = response.headers.get('content-type') ?? '';

	return contentType.includes('json') ? JSON.parse(text) : text;
}

/**
 * Transport for the Keycloak OpenID Connect endpoints.
 *
 * Requests go straight to Keycloak (`PUBLIC_KEYCLOAK_URL`), not through the backend.
 */
export const keycloakFetch = async <T>(
	requestPath: string,
	options: KeycloakRequestInit = {}
): Promise<T> => {
	const response = await fetch(`${keycloak.url}${requestPath}`, options);

	const result: KeycloakResponse = {
		status: response.status,
		data: await parseResponseBody(response),
		headers: response.headers
	};

	return result as T;
};
