<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	interface Props extends HTMLAttributes<HTMLDivElement> {
		children: Snippet;
	}

	let { children, ...rest }: Props = $props();
</script>

<div class="sidebar-content" {...rest}>
	{@render children()}
</div>

<style>
	.sidebar-content {
		display: flex;
		flex: 1;
		flex-direction: column;
		gap: 0.25rem;
		min-height: 0;
		padding: 0.25rem 0;
		/* With many items the list must scroll instead of spilling over the footer. */
		overflow-x: hidden;
		overflow-y: auto;
		overscroll-behavior: contain;
		scrollbar-width: thin;
		scrollbar-color: var(--border) transparent;
	}

	@media (max-width: 768px) {
		.sidebar-content {
			flex-direction: row;
			align-items: center;
			gap: 0.125rem;
			padding: 0;
			overflow: visible;
		}
	}
</style>
