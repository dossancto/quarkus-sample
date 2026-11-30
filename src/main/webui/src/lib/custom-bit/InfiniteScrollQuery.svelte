<script lang="ts">
	import { InfiniteScroll } from '.';

	interface Props {
		query: {
			hasNextPage: boolean;
			isPending: boolean;
			isFetchingNextPage: boolean;
			isError: boolean;
			fetchNextPage: () => void;
		};
		hasItems: boolean;
		children: any;
		notMoreItemsLabel?: string;
		loadingItemsLabel?: string;
		loadingMoreItemsLabel?: string;
		failedToLoadItemsLabel?: string;
	}

	let props: Props = $props();
</script>

<InfiniteScroll
	{...props}
	hasMore={props.query.hasNextPage}
	isLoading={props.query.isPending}
	isLoadingMore={props.query.isFetchingNextPage}
	isError={props.query.isError}
	loadItems={() => props.query.fetchNextPage()}
>
	{#snippet children()}
		{@render props.children()}
	{/snippet}
</InfiniteScroll>
