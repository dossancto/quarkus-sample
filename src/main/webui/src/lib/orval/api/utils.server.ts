import { env } from '$env/dynamic/private';

export function getBackendUrl() {
	return env.BACKEND_URL;
}
