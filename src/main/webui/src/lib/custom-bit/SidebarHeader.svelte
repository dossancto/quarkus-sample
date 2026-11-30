<script lang="ts">
	import { m } from '$lib/paraglide/messages.js';
	import { getContext } from 'svelte';
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';
	import { Button } from '$lib/custom-bit';
	import AltArrowLeftBoldIcon from '@iconify-svelte/solar/alt-arrow-left-bold';
	import AltArrowRightBoldIcon from '@iconify-svelte/solar/alt-arrow-right-bold';

	interface Props extends HTMLAttributes<HTMLDivElement> {
		children?: Snippet;
		title?: string;
	}

	type SidebarContext = {
		isOpen: () => boolean;
		isMobile: () => boolean;
		toggle: () => void;
	};

	const SIDEBAR_CONTEXT_KEY = 'custom-bit-sidebar';
	let { children, title = m['custom_bits.sidebar.default_title'](), ...rest }: Props = $props();
	const sidebar = getContext<SidebarContext>(SIDEBAR_CONTEXT_KEY);
</script>

<div
	class="sidebar-section sidebar-header ${sidebar.isOpen() ? '' : 'flex flex-col-reverse gap-4'}"
	{...rest}
>
	{#if children}
		{@render children()}
	{:else}
		<div class="sidebar-brand">
			<span class="sidebar-brand-mark">O</span>
			{#if !sidebar.isMobile() && sidebar.isOpen()}
				<span class="sidebar-brand-title">{title}</span>
			{/if}
		</div>
	{/if}

	{#if !sidebar.isMobile()}
		<Button
			type="button"
			variant="ghost"
			size="sm"
			class="sidebar-trigger"
			onclick={sidebar.toggle}
			aria-label={m['custom_bits.sidebar.toggle']()}
		>
			{#if sidebar.isOpen()}
				<AltArrowLeftBoldIcon class="h-5 w-5" />
			{:else}
				<AltArrowRightBoldIcon class="h-5 w-5" />
			{/if}
		</Button>
	{/if}
</div>

<style>
	.sidebar-section {
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}

	.sidebar-header {
		justify-content: space-between;
		flex-shrink: 0;
		padding: 0.25rem;
		border-radius: 0.125rem;
		background: var(--card);
	}

	.sidebar-brand {
		display: flex;
		align-items: center;
		gap: 0.625rem;
		min-width: 0;
	}

	.sidebar-brand-mark {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 2rem;
		height: 2rem;
		border-radius: 0.125rem;
		border: 1px solid var(--border);
		background: var(--background);
		color: var(--foreground);
		font-size: 0.875rem;
		font-weight: 600;
		flex-shrink: 0;
	}

	.sidebar-brand-title {
		font-size: 0.875rem;
		font-weight: 600;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.sidebar-trigger {
		width: 2rem;
		height: 2rem;
		padding: 0;
		border-radius: 0.125rem;
	}
</style>
