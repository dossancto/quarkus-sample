<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import type { Snippet } from 'svelte';
	import type { HTMLAnchorAttributes } from 'svelte/elements';

	interface Props extends HTMLAnchorAttributes {
		href: ReturnType<typeof resolve>;
		children: Snippet;
	}

	let { href, children, class: className = '', ...rest }: Props = $props();
	const isActive = $derived(page.url.pathname === href);
</script>

<a
	class={`navbar-link ${isActive ? 'active' : ''} ${className}`}
	{href}
	aria-current={isActive ? 'page' : undefined}
	{...rest}
>
	{@render children()}
</a>

<style>
	.navbar-link {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-height: 2.5rem;
		padding: 0.225rem 0.475rem;
		color: var(--muted-foreground);
		text-decoration: none;
	}

	.navbar-link.active,
	.navbar-link:hover {
		border-bottom: 1px solid var(--border);
		border-radius: 0.125rem;
		color: var(--foreground);
		border-color: var(--primary);
		background: var(--background);
	}
</style>
