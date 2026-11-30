import { browser } from '$app/environment';

export type OperationsViewMode = 'kanban' | 'list';

export interface OperationsViewModeState {
	mode: OperationsViewMode;
}

export const operationsViewModeKey = Symbol('operations-view-mode');
export const operationsViewModeCookie = 'operations_view_mode';

export function normalizeOperationsViewMode(value?: string): OperationsViewMode {
	return value === 'list' ? 'list' : 'kanban';
}

export function setOperationsViewMode(value: OperationsViewModeState, mode: OperationsViewMode) {
	value.mode = mode;
	if (browser) {
		document.cookie = `${operationsViewModeCookie}=${mode}; path=/; max-age=31536000; samesite=lax`;
	}
}
