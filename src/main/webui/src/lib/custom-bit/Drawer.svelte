<script lang="ts">
	import { m } from '$lib/paraglide/messages.js';
	import { onMount } from 'svelte';
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	type DrawerDirection = 'right' | 'left' | 'bottom' | 'top';

	interface Props extends HTMLAttributes<HTMLElement> {
		open?: boolean;
		direction?: DrawerDirection;
		mobileDirection?: DrawerDirection | null;
		title?: string;
		closeOnBackdrop?: boolean;
		closeOnEscape?: boolean;
		trigger?: Snippet;
		children: Snippet;
		class?: string;
	}

	let {
		open = $bindable(false),
		direction = 'right',
		mobileDirection = null,
		title = m['custom_bits.drawer.title'](),
		closeOnBackdrop = true,
		closeOnEscape = true,
		trigger,
		children,
		class: className,
		...rest
	}: Props = $props();

	let isMobile = $state(false);
	const effectiveDirection = $derived(isMobile && mobileDirection ? mobileDirection : direction);

	function updateViewport() {
		isMobile = window.matchMedia('(max-width: 767px)').matches;
	}

	function openDrawer() {
		open = true;
	}

	function closeDrawer() {
		open = false;
	}

	function handleBackdropClick() {
		if (!closeOnBackdrop) return;
		closeDrawer();
	}

	function handleTriggerKeydown(event: KeyboardEvent) {
		if (event.key !== 'Enter' && event.key !== ' ') return;
		event.preventDefault();
		openDrawer();
	}

	function handleWindowKeydown(event: KeyboardEvent) {
		if (!open || !closeOnEscape) return;
		if (event.key !== 'Escape') return;
		closeDrawer();
	}

	onMount(() => {
		updateViewport();
		window.addEventListener('resize', updateViewport);

		return () => {
			window.removeEventListener('resize', updateViewport);
		};
	});
</script>

<svelte:window onkeydown={handleWindowKeydown} />

{#if trigger}
	<div
		class="drawer-trigger"
		role="button"
		tabindex="0"
		onclick={openDrawer}
		onkeydown={handleTriggerKeydown}
	>
		{@render trigger()}
	</div>
{/if}

{#if open}
	<button
		class="drawer-backdrop"
		type="button"
		aria-label={m['custom_bits.drawer.close']()}
		onclick={handleBackdropClick}
	></button>
	<aside
		class={`drawer-panel ${className ?? ''}`}
		data-direction={effectiveDirection}
		role="dialog"
		aria-modal="true"
		aria-label={title}
		{...rest}
	>
		{@render children()}
	</aside>
{/if}

<style>
	.drawer-trigger {
		display: contents;
	}

	.drawer-backdrop {
		position: fixed;
		inset: 0;
		background: rgb(0 0 0 / 0.45);
		z-index: 45;
	}

	.drawer-panel {
		position: fixed;
		overflow: auto;
		background: var(--card);
		z-index: 50;
		box-shadow: 0 10px 30px rgb(0 0 0 / 0.2);
	}

	.drawer-panel[data-direction='right'] {
		top: 0;
		right: 0;
		height: 100dvh;
		width: min(28rem, 94vw);
		border-left: 1px solid color-mix(in srgb, var(--border) 90%, transparent);
		animation: drawer-right-in 180ms ease-out;
	}

	.drawer-panel[data-direction='left'] {
		top: 0;
		left: 0;
		height: 100dvh;
		width: min(28rem, 94vw);
		border-right: 1px solid color-mix(in srgb, var(--border) 90%, transparent);
		animation: drawer-left-in 180ms ease-out;
	}

	.drawer-panel[data-direction='bottom'] {
		left: 0;
		right: 0;
		bottom: 0;
		width: 100%;
		max-height: 84dvh;
		border-top: 1px solid color-mix(in srgb, var(--border) 90%, transparent);
		border-top-left-radius: 1rem;
		border-top-right-radius: 1rem;
		animation: drawer-bottom-in 180ms ease-out;
	}

	.drawer-panel[data-direction='top'] {
		left: 0;
		right: 0;
		top: 0;
		width: 100%;
		max-height: 84dvh;
		border-bottom: 1px solid color-mix(in srgb, var(--border) 90%, transparent);
		border-bottom-left-radius: 1rem;
		border-bottom-right-radius: 1rem;
		animation: drawer-top-in 180ms ease-out;
	}

	@keyframes drawer-right-in {
		from {
			transform: translateX(100%);
			opacity: 0;
		}
		to {
			transform: translateX(0);
			opacity: 1;
		}
	}

	@keyframes drawer-left-in {
		from {
			transform: translateX(-100%);
			opacity: 0;
		}
		to {
			transform: translateX(0);
			opacity: 1;
		}
	}

	@keyframes drawer-bottom-in {
		from {
			transform: translateY(100%);
			opacity: 0;
		}
		to {
			transform: translateY(0);
			opacity: 1;
		}
	}

	@keyframes drawer-top-in {
		from {
			transform: translateY(-100%);
			opacity: 0;
		}
		to {
			transform: translateY(0);
			opacity: 1;
		}
	}
</style>
