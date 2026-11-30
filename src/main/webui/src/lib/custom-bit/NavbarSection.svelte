<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	interface Props extends HTMLAttributes<HTMLDivElement> {
		children: Snippet;
		type?: 'start' | 'end';
	}

	let { children, type = 'start', class: className = '', ...rest }: Props = $props();
</script>

<div
	class={`navbar-section ${type === 'end' ? 'navbar-section-end' : 'navbar-section-start'} ${className}`}
	{...rest}
>
	{@render children()}
</div>

<style>
	.navbar-section {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		min-width: 0;
	}

	.navbar-section-start {
		justify-content: flex-start;
	}

	.navbar-section-end {
		margin-left: auto;
		justify-content: flex-end;
	}
</style>
