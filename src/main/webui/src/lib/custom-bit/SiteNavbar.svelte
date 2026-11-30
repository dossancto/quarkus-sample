<script lang="ts">
	import { m } from '$lib/paraglide/messages.js';
	import { onMount, setContext } from 'svelte';
	import { page } from '$app/state';
	import type { HTMLAttributes } from 'svelte/elements';

	interface NavItem {
		href: string;
		label: string;
	}

	interface Props extends HTMLAttributes<HTMLElement> {
		brandHref?: string;
		brandLabel?: string;
		navItems: NavItem[];
	}

	type SiteNavbarContext = {
		isOpen: () => boolean;
		isMobile: () => boolean;
		toggle: () => void;
	};

	const SITE_NAVBAR_CONTEXT_KEY = 'custom-bit-site-navbar';

	let { brandHref = '/', brandLabel = '', navItems, ...rest }: Props = $props();

	let mobileOpen = $state(false);
	let isMobile = $state(false);

	function updateIsMobile() {
		isMobile = window.innerWidth <= 768;
		if (!isMobile) mobileOpen = false;
	}

	function toggle() {
		mobileOpen = !mobileOpen;
	}

	onMount(() => {
		updateIsMobile();
	});

	setContext<SiteNavbarContext>(SITE_NAVBAR_CONTEXT_KEY, {
		isOpen: () => mobileOpen,
		isMobile: () => isMobile,
		toggle
	});
</script>

<svelte:window on:resize={updateIsMobile} />

<header class="site-navbar" {...rest}>
	<div class="site-brand-row">
		<a class="site-brand" href={brandHref}>
			<span class="site-brand-mark">O</span>
			<span class="site-brand-title">{brandLabel}</span>
		</a>

		{#if isMobile}
			<button
				type="button"
				class="site-menu-trigger"
				onclick={toggle}
				aria-label={m['custom_bits.navigation.open_menu']()}
			>
				<span class="site-menu-icon" aria-hidden="true"></span>
			</button>
		{/if}
	</div>

	<nav
		class={`site-nav ${mobileOpen || !isMobile ? 'open' : ''}`}
		aria-label={m['custom_bits.navigation.site_navigation']()}
	>
		{#each navItems as item (item.href)}
			{@const active = item.href === page.url.pathname}
			<a
				class={`site-nav-item ${active ? 'active' : ''}`}
				href={item.href}
				aria-current={active ? 'page' : undefined}
			>
				{item.label}
			</a>
		{/each}
	</nav>
</header>

<style>
	.site-navbar {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		padding: 0.75rem;
		background: var(--background);
		color: var(--foreground);
	}

	.site-brand-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		padding: 0.25rem;
		border: 1px solid var(--border);
		border-radius: 0.125rem;
		background: var(--card);
	}

	.site-brand {
		display: inline-flex;
		align-items: center;
		gap: 0.625rem;
		text-decoration: none;
		color: inherit;
	}

	.site-brand-mark {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 2rem;
		height: 2rem;
		border: 1px solid var(--border);
		border-radius: 0.125rem;
		background: var(--background);
		font-weight: 600;
	}

	.site-brand-title {
		font-weight: 600;
	}

	.site-menu-trigger {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 2rem;
		height: 2rem;
		padding: 0;
		border: 1px solid var(--border);
		border-radius: 0.125rem;
		background: var(--background);
		color: var(--foreground);
	}

	.site-menu-icon {
		width: 1rem;
		height: 2px;
		background: currentColor;
		position: relative;
		display: inline-block;
	}

	.site-menu-icon::before,
	.site-menu-icon::after {
		content: '';
		position: absolute;
		left: 0;
		width: 1rem;
		height: 2px;
		background: currentColor;
	}

	.site-menu-icon::before {
		top: -4px;
	}

	.site-menu-icon::after {
		top: 4px;
	}

	.site-nav {
		display: flex;
		gap: 0.5rem;
	}

	.site-nav-item {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-height: 2.5rem;
		padding: 0.625rem 0.875rem;
		border: 1px solid var(--border);
		border-radius: 0.125rem;
		background: var(--card);
		color: var(--muted-foreground);
		text-decoration: none;
	}

	.site-nav-item.active,
	.site-nav-item:hover {
		color: var(--foreground);
		border-color: var(--primary);
		background: var(--background);
	}

	.site-body {
		min-width: 0;
	}

	@media (max-width: 768px) {
		.site-nav {
			display: none;
			flex-direction: column;
		}

		.site-nav.open {
			display: flex;
		}
	}
</style>
