<script lang="ts">
	import { m } from '$lib/paraglide/messages.js';
	import type { Snippet } from 'svelte';

	let {
		children,
		hasMore = false,
		hasItems = true,
		isLoading = false,
		isLoadingMore = false,
		isError = false,
		loadItems,
		notMoreItemsLabel = m['custom_bits.infinite_scroll.no_more_items'](),
		loadingItemsLabel = m['custom_bits.infinite_scroll.loading_items'](),
		loadingMoreItemsLabel = m['custom_bits.infinite_scroll.loading_more_items'](),
		failedToLoadItemsLabel = m['custom_bits.infinite_scroll.failed_to_load_items']()
	}: {
		children?: Snippet;
		hasMore?: boolean;
		hasItems?: boolean;
		isLoading?: boolean;
		isLoadingMore?: boolean;
		isError?: boolean;
		loadItems: () => void;
		notMoreItemsLabel?: string;
		loadingItemsLabel?: string;
		loadingMoreItemsLabel?: string;
		failedToLoadItemsLabel?: string;
	} = $props();

	let loadMoreSentinel = $state<HTMLDivElement>();

	$effect(() => {
		const sentinel = loadMoreSentinel;
		if (!sentinel || !hasMore) return;

		const observer = new IntersectionObserver(([entry]) => {
			if (entry.isIntersecting && !isLoadingMore) loadItems();
		});
		observer.observe(sentinel);

		return () => observer.disconnect();
	});
</script>

{@render children?.()}

{#if isLoading}
	<p class="py-3 text-center text-xs text-muted-foreground">{loadingItemsLabel}</p>
{:else if isError}
	<p class="py-3 text-center text-xs text-destructive">{failedToLoadItemsLabel}</p>
{:else if !hasItems}
	<p class="py-3 text-center text-xs text-muted-foreground">{notMoreItemsLabel}</p>
{/if}

<div bind:this={loadMoreSentinel} class="h-px" aria-hidden="true"></div>

{#if isLoadingMore}
	<p class="py-2 text-center text-xs text-muted-foreground">{loadingMoreItemsLabel}</p>
{:else if !isLoading && !isError && hasItems && !hasMore}
	<p class="py-2 text-center text-xs text-muted-foreground">{notMoreItemsLabel}</p>
{/if}
