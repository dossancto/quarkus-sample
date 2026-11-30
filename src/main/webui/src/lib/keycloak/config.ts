import {
	PUBLIC_KEYCLOAK_CLIENT_ID,
	PUBLIC_KEYCLOAK_REALM,
	PUBLIC_KEYCLOAK_URL
} from '$env/static/public';

export const keycloak = {
	// Defaults keep a fresh clone runnable without creating a local .env file.
	url: (PUBLIC_KEYCLOAK_URL || 'http://localhost:8180').replace(/\/+$/, ''),
	realm: PUBLIC_KEYCLOAK_REALM || 'shasha',
	clientId: PUBLIC_KEYCLOAK_CLIENT_ID || 'shasha-app'
};
