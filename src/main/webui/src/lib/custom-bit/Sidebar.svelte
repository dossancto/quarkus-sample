<script lang="ts">
	import { m } from '$lib/paraglide/messages.js';
	import { onMount, setContext } from 'svelte';
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	interface Props extends HTMLAttributes<HTMLElement> {
		children: Snippet;
		title?: string;
		defaultOpen?: boolean;
		open?: boolean;
		onToggle?: (open: boolean) => void;
	}

	type SidebarContext = {
		isOpen: () => boolean;
		isMobile: () => boolean;
		toggle: () => void;
	};

	const SIDEBAR_CONTEXT_KEY = 'custom-bit-sidebar';

	let {
		children,
		title = m['custom_bits.navigation.title'](),
		defaultOpen = true,
		open = $bindable(),
		onToggle,
		class: className,
		...rest
	}: Props = $props();

	// svelte-ignore state_referenced_locally: Its fine, as defualt open should only be read once.
	let isOpen = $state(open ?? defaultOpen);
	let isMobile = $state(false);
	let hasMounted = $state(false);

	function updateIsMobile() {
		isMobile = window.innerWidth <= 768;
	}

	function toggle() {
		if (!isMobile) {
			isOpen = !isOpen;
			onToggle?.(isOpen);
		}
	}

	onMount(() => {
		updateIsMobile();
		requestAnimationFrame(() => (hasMounted = true));
	});

	$effect(() => {
		if (open !== undefined) {
			isOpen = open;
		}
	});

	setContext<SidebarContext>(SIDEBAR_CONTEXT_KEY, {
		isOpen: () => isOpen,
		isMobile: () => isMobile,
		toggle
	});
</script>

<svelte:window on:resize={updateIsMobile} />

<aside
	class={`sidebar ${isOpen ? 'sidebar-open' : 'sidebar-collapsed'} ${isMobile ? 'sidebar-mobile' : ''} ${hasMounted ? 'sidebar-ready' : ''} ${className ?? ''}`}
	data-open={isOpen}
	data-mobile={isMobile}
	aria-label={title}
	{...rest}
>
	{@render children()}
</aside>

<style>
	.sidebar {
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		gap: 0.75rem;
		width: 17rem;
		min-width: 17rem;
		height: 100dvh;
		padding: 0.75rem;
		border-right: 1px solid var(--border);
		background: var(--background);
		transition:
			width 0.2s ease,
			min-width 0.2s ease,
			padding 0.2s ease;
		box-sizing: border-box;
	}

	.sidebar-collapsed {
		width: 5.25rem;
		min-width: 5.25rem;
	}

	.sidebar-mobile {
		position: fixed;
		left: 50%;
		bottom: 1rem;
		transform: translateX(-50%);
		flex-direction: row;
		align-items: center;
		justify-content: space-between;
		width: auto;
		min-width: 0;
		height: auto;
		padding: 0.25rem;
		border: 1px solid var(--border);
		border-radius: 0.125rem;
		background: var(--card);
		box-shadow: 0 2px 10px rgb(0 0 0 / 0.06);
		z-index: 50;
		opacity: 0;
		visibility: hidden;
		transform: translate(-50%, 1rem);
		transition:
			opacity 0.25s ease,
			transform 0.25s ease,
			visibility 0s linear 0.25s;
	}

	.sidebar-mobile.sidebar-ready {
		opacity: 1;
		visibility: visible;
		transform: translate(-50%, 0);
		transition:
			opacity 0.25s ease,
			transform 0.25s ease,
			visibility 0s linear 0s;
	}

	@media (max-width: 768px) {
		.sidebar {
			position: fixed;
			left: 50%;
			bottom: 1rem;
			transform: translateX(-50%);
			flex-direction: row;
			align-items: center;
			justify-content: space-between;
			width: auto;
			min-width: 0;
			height: auto;
			padding: 0.25rem;
			border: 1px solid var(--border);
			border-radius: 0.125rem;
			background: var(--card);
			box-shadow: 0 2px 10px rgb(0 0 0 / 0.06);
			z-index: 50;
			opacity: 0;
		}

		.sidebar.sidebar-ready {
			opacity: 1;
			visibility: visible;
			transform: translate(-50%, 0);
		}
	}
</style>
