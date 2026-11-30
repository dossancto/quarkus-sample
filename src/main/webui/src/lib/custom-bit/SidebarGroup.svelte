<script lang="ts">
	import { m } from '$lib/paraglide/messages.js';
	import { page } from '$app/state';
	import { Popover } from 'bits-ui';
	import { getContext } from 'svelte';
	import type { Snippet } from 'svelte';

	interface Props {
		children: Snippet;
		title: string;
		groupPath: string | string[];
		groupIcon: Snippet;
	}

	type SidebarContext = {
		isOpen: () => boolean;
		isMobile: () => boolean;
	};

	const SIDEBAR_CONTEXT_KEY = 'custom-bit-sidebar';
	const sidebar = getContext<SidebarContext>(SIDEBAR_CONTEXT_KEY);

	const props: Props = $props();
	let open = $state(false);
	let currentPathName: string = $derived(page.url.pathname);
	const isActive = $derived(
		(Array.isArray(props.groupPath) ? props.groupPath : [props.groupPath]).some((path) =>
			currentPathName.includes(path)
		)
	);
</script>

{#if sidebar.isMobile()}
	<Popover.Root bind:open>
		<Popover.Trigger
			class=""
			aria-label={props.title ?? m['custom_bits.sidebar.open_group_menu']()}
		>
			<div class={`sidebar-item ${isActive ? 'sidebar-group-active' : ''}`}>
				<span class="sidebar-item-icon">
					{@render props.groupIcon()}
				</span>
			</div>
		</Popover.Trigger>

		<Popover.Portal>
			<Popover.Content class="sidebar-group-menu" side="top" align="start" sideOffset={8}>
				<!-- svelte-ignore a11y_click_events_have_key_events -->
				<!-- svelte-ignore a11y_no_static_element_interactions -->
				<div
					class="sidebar-group-menu-inner rounded-4xl bg-background py-8"
					onclick={() => (open = false)}
				>
					{@render props.children()}
				</div>
			</Popover.Content>
		</Popover.Portal>
	</Popover.Root>
{:else}
	<div class="sidebar-group mt-2 gap-2">
		<div>
			{#if sidebar.isOpen()}
				<p class="ml-2 hidden text-xs font-bold text-muted-foreground md:block">{props.title}</p>
			{:else}
				<hr class="my-2" />
			{/if}
		</div>

		{@render props.children()}
	</div>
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

	.sidebar-item-icon {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
	}

	/* .sidebar-group-active { */
	/* 	border-bottom: 2px solid transparent; */
	/* } */

	.sidebar-group-active {
		border-color: var(--primary);
		background: var(--card);
		color: var(--foreground);
	}

	.sidebar-group-active::before {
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

	.sidebar-group-trigger {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 100%;
		height: 100%;
		padding: 0;
		background: transparent;
		color: inherit;
	}

	.sidebar-group-menu {
		min-width: 15rem;
		padding: 0.5rem;
		border: 1px solid var(--border);
		border-radius: 0.125rem;
		background: var(--background);
		box-shadow: 0 10px 20px rgb(0 0 0 / 0.08);
	}

	.sidebar-group-menu-inner {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
	}

	.sidebar-group-title {
		margin: 0 0 0.25rem;
		font-size: 0.75rem;
		font-weight: 700;
		text-transform: uppercase;
		color: var(--muted-foreground);
	}

	@media (max-width: 768px) {
		.sidebar-group-active {
			border-bottom-color: var(--primary);
		}

		.sidebar-group-menu :global(.sidebar-item) {
			width: 100%;
		}

		.sidebar-item {
			justify-content: center;
			min-width: 3rem;
			min-height: 3rem;
			padding: 0.75rem;
			border-radius: 0.125rem;
		}

		.sidebar-group-active::before {
			left: 50%;
			top: auto;
			bottom: -0.25rem;
			width: 1rem;
			height: 2px;
			transform: translateX(-50%);
		}
	}
</style>
