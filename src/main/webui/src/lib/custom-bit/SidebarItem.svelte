<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { getContext } from 'svelte';
	import type { Snippet } from 'svelte';

	interface Props {
		href?: ReturnType<typeof resolve>;
		title: string;
		icon: Snippet;
		onclick?: () => void;
		matchNested?: boolean;
	}

	type SidebarContext = {
		isOpen: () => boolean;
		isMobile: () => boolean;
	};

	const SIDEBAR_CONTEXT_KEY = 'custom-bit-sidebar';
	let { href, title, icon, onclick, matchNested = false }: Props = $props();
	const sidebar = getContext<SidebarContext>(SIDEBAR_CONTEXT_KEY);
	let currentPathName: string = $derived(page.url.pathname);
	const isActive = $derived(
		href !== undefined &&
			(currentPathName === href || (matchNested && currentPathName.startsWith(`${href}/`)))
	);
</script>

{#snippet content()}
	<span class="sidebar-item-icon">
		{@render icon()}
	</span>

	{#if sidebar.isMobile() || sidebar.isOpen()}
		<span class="sidebar-item-title">{title}</span>
	{/if}
{/snippet}

{#if onclick}
	<button
		type="button"
		class={`sidebar-item ${sidebar.isOpen() ? '' : 'sidebar-item-closed'} ${isActive ? 'sidebar-item-active' : ''}`}
		title={!sidebar.isMobile() && !sidebar.isOpen() ? title : undefined}
		{onclick}
	>
		{@render content()}
	</button>
{:else}
	<a
		{href}
		class={`sidebar-item ${sidebar.isOpen() ? '' : 'sidebar-item-closed'} ${isActive ? 'sidebar-item-active' : ''}`}
		title={!sidebar.isMobile() && !sidebar.isOpen() ? title : undefined}
		aria-current={isActive ? 'page' : undefined}
	>
		{@render content()}
	</a>
{/if}

<style>
	.sidebar-item {
		position: relative;
		display: flex;
		align-items: center;
		gap: 0.625rem;
		min-height: 2.5rem;
		padding: 0.625rem 0.75rem;
		border-radius: 0.125rem;
		color: var(--muted-foreground);
		text-decoration: none;
		transition:
			border-color 0.2s ease,
			background-color 0.2s ease,
			color 0.2s ease;
	}

	button.sidebar-item {
		width: 100%;
		border: 0;
		background: transparent;
		font: inherit;
		text-align: left;
		cursor: pointer;
	}

	.sidebar-item-closed {
		justify-content: center;
	}

	.sidebar-item:hover {
		border-color: var(--border);
		background: var(--card);
		color: var(--foreground);
	}

	.sidebar-item-active {
		border-color: var(--primary);
		background: var(--card);
		color: var(--foreground);
	}

	.sidebar-item-active::before {
		content: '';
		position: absolute;
		left: 0;
		top: 50%;
		width: 2px;
		height: 1rem;
		border-radius: 9999px;
		background: var(--primary);
		transform: translateY(-50%);
	}

	.sidebar-item-icon {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
	}

	.sidebar-item-title {
		font-size: 0.875rem;
		font-weight: 600;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	@media (max-width: 768px) {
		.sidebar-item {
			justify-content: center;
			min-width: 3rem;
			min-height: 3rem;
			padding: 0.75rem;
			border-radius: 0.125rem;
		}

		.sidebar-item-active::before {
			left: 50%;
			top: auto;
			bottom: -0.25rem;
			width: 1rem;
			height: 2px;
			transform: translateX(-50%);
		}

		.sidebar-item-title {
			display: none;
		}
	}
</style>
