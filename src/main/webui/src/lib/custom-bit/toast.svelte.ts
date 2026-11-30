import type { Component } from 'svelte';

export type ToastLevel = 'success' | 'error' | 'info' | 'warning';

export type ToastPosition =
	'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right';

export interface ToastOptions {
	title: string;
	body?: string;
	level?: ToastLevel;
	icon?: Component;
	/** Falls back to the Toaster's default position when omitted. */
	position?: ToastPosition;
	/** Milliseconds before auto-dismiss. Use `Infinity` to keep it open. */
	duration?: number;
}

export interface ToastItem extends ToastOptions {
	id: number;
	level: ToastLevel;
	duration: number;
}

const DEFAULT_DURATION = 4000;

let nextId = 0;

export const toasts = $state<ToastItem[]>([]);

function show(options: ToastOptions) {
	const id = ++nextId;
	toasts.push({
		...options,
		id,
		level: options.level ?? 'info',
		duration: options.duration ?? DEFAULT_DURATION
	});
	return id;
}

function dismiss(id?: number) {
	if (id === undefined) {
		toasts.length = 0;
		return;
	}

	const index = toasts.findIndex((item) => item.id === id);
	if (index !== -1) toasts.splice(index, 1);
}

type LevelOptions = Omit<ToastOptions, 'title' | 'level'>;

function byLevel(level: ToastLevel) {
	return (title: string, options: LevelOptions = {}) => show({ ...options, title, level });
}

export const toast = Object.assign(show, {
	success: byLevel('success'),
	error: byLevel('error'),
	info: byLevel('info'),
	warning: byLevel('warning'),
	dismiss
});
