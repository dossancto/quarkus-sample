<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';

	interface Props extends HTMLAttributes<HTMLDivElement> {
		class?: string;
	}

	let { class: className = '', ...props }: Props = $props();
</script>

<div class={`animate-pulse rounded bg-muted ${className}`} aria-hidden="true" {...props}></div>
