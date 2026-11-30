import { getRequestEvent } from '$app/server';

export function getServerRequestEvent() {
	return getRequestEvent();
}
