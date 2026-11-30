<script lang="ts">
	import type { resolve } from '$app/paths';
	import { ChevronLeft } from '@lucide/svelte';

	interface Props {
		items?: { label: string; href?: ReturnType<typeof resolve> }[];
	}

	let { items = [] }: Props = $props();
</script>

<div class="mb-6 flex items-center gap-2 text-sm text-muted-foreground">
	{#each items as item, index}
		{#if item.href && index < items.length - 1}
			<a href={item.href} class="hover:text-foreground">{item.label}</a>
		{:else}
			<span class={index === items.length - 1 ? 'text-foreground' : ''}>{item.label}</span>
		{/if}
		{#if index < items.length - 1}
			<span>/</span>
		{/if}
	{/each}
</div>
