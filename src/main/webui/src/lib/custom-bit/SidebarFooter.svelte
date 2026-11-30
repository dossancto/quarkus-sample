<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	interface Props extends HTMLAttributes<HTMLDivElement> {
		children?: Snippet;
	}

	let { children, ...rest }: Props = $props();
</script>

<div class="sidebar-footer" {...rest}>
	{#if children}
		{@render children()}
	{/if}
</div>

<style>
	.sidebar-footer {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		flex-shrink: 0;
		padding-top: 0.25rem;
		border-top: 1px solid var(--border);
	}

	@media (max-width: 768px) {
		.sidebar-footer {
			flex-direction: row;
			align-items: center;
			padding-top: 0;
			border-top: 0;
		}
	}
</style>
