<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import type { Snippet } from 'svelte';

	interface Props extends HTMLAttributes<HTMLDivElement> {}

	let { children, ...props }: Props & { children?: Snippet } = $props();
</script>

<div class="text-sm font-semibold text-foreground" {...props}>
	{@render children?.()}
</div>
