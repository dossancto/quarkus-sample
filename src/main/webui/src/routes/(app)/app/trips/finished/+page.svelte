<script lang="ts">
	import ArrowLeftBold from '@iconify-svelte/solar/arrow-left-bold';
	import ArrowRightUpBold from '@iconify-svelte/solar/arrow-right-up-bold';
	import RouteBold from '@iconify-svelte/solar/route-bold';
	import { resolve } from '$app/paths';
	import { getContext, onDestroy } from 'svelte';
	import {
		Accordion,
		AccordionContent,
		AccordionHeader,
		AccordionItem,
		AccordionTrigger,
		InfiniteScroll,
		OperationsViewModeToggle
	} from '$lib/custom-bit';
	import {
		createGetApiTripsCardsInfinite,
		getApiTripsCards
	} from '$lib/orval/generated/trips/trips';
	import { TripStatus } from '$lib/orval/generated/retV1.schemas';
	import { m } from '$lib/paraglide/messages';
	import { debounce } from '$lib/utils/debounce';
	import { translateTripStatus } from '../_utils/status-translations';
	import {
		operationsViewModeKey,
		type OperationsViewModeState
	} from '$lib/operations-view-mode.svelte';

	let searchTerm = $state('');
	const viewMode = getContext<OperationsViewModeState>(operationsViewModeKey);
	const updateSearch = debounce((value: string) => (searchTerm = value), 350);
	onDestroy(() => updateSearch.cancel());

	function getNextPageParam(last: Awaited<ReturnType<typeof getApiTripsCards>>) {
		if (last.status !== 200) return undefined;
		const details = last.data.columns?.[0]?.cards?.details;
		return details?.hasMore ? Number(details.currentPage ?? 1) + 1 : undefined;
	}

	const completedQuery = createGetApiTripsCardsInfinite(
		() => ({ statuses: [TripStatus.Completed], page: 1, pageSize: 10 }),
		() => ({ query: { initialPageParam: 1, getNextPageParam } })
	);
	const cancelledQuery = createGetApiTripsCardsInfinite(
		() => ({ statuses: [TripStatus.Cancelled], page: 1, pageSize: 10 }),
		() => ({ query: { initialPageParam: 1, getNextPageParam } })
	);

	function itemsFor(query: typeof completedQuery, status: TripStatus) {
		return (
			query.data?.pages
				.flatMap((page) =>
					page.status === 200
						? (page.data.columns?.find((column) => column.status === status)?.cards?.items ?? [])
						: []
				)
				.filter((trip) =>
					(trip.carrierName ?? '').toLowerCase().includes(searchTerm.toLowerCase())
				) ?? []
		);
	}

	const columns = $derived([
		{
			status: TripStatus.Completed,
			query: completedQuery,
			items: itemsFor(completedQuery, TripStatus.Completed),
			color: 'bg-emerald-500'
		},
		{
			status: TripStatus.Cancelled,
			query: cancelledQuery,
			items: itemsFor(cancelledQuery, TripStatus.Cancelled),
			color: 'bg-destructive'
		}
	]);
</script>

<svelte:head><title>{m['trips.finished.title']()}</title></svelte:head>

<main
	class="flex h-full min-h-0 w-full max-w-full min-w-0 flex-1 flex-col gap-8 overflow-hidden px-2 py-4 text-foreground sm:px-4 lg:px-8"
>
	<header class="flex shrink-0 flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
		<div class="space-y-3">
			<a
				href={resolve('/app/trips')}
				class="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
				><ArrowLeftBold width="1rem" height="1rem" />{m['trips.details.back']()}</a
			>
			<h1 class="text-4xl font-semibold tracking-tight sm:text-5xl">
				{m['trips.finished.title']()}
			</h1>
			<p class="text-sm text-muted-foreground">{m['trips.finished.description']()}</p>
		</div>
		<div class="flex items-center gap-3">
			<OperationsViewModeToggle />
			<a
				href={resolve('/app/trips')}
				class="inline-flex items-center gap-2 rounded-full bg-muted/40 px-5 py-3 text-sm font-medium hover:bg-muted/70"
				><ArrowRightUpBold width="1rem" height="1rem" />{m['trips.finished.back_active']()}</a
			>
		</div>
	</header>

	<input
		value={searchTerm}
		oninput={(event) => updateSearch((event.currentTarget as HTMLInputElement).value)}
		placeholder={m['trips.finished.search']()}
		aria-label={m['trips.finished.search']()}
		class="h-11 max-w-xl rounded-full bg-card px-5 text-sm ring-1 ring-border outline-none focus:ring-primary"
	/>

	{#if viewMode.mode === 'list'}
		<div class="min-h-0 flex-1 overflow-y-auto pb-4">
			<Accordion value={columns.map((column) => String(column.status))}>
				{#each columns as column (column.status)}
					<AccordionItem value={String(column.status)}>
						<AccordionHeader>
							<AccordionTrigger>
								<span class="flex items-center gap-2">
									<span class={`size-2.5 rounded-full ${column.color}`}></span>
									<span class="font-semibold">{translateTripStatus(column.status)}</span>
								</span>
								<span class="rounded-full bg-muted/40 px-2.5 py-1 text-xs font-semibold"
									>{column.items.length}</span
								>
							</AccordionTrigger>
						</AccordionHeader>
						<AccordionContent>
							<InfiniteScroll
								hasMore={column.query.hasNextPage}
								hasItems={column.items.length > 0}
								isLoading={column.query.isPending}
								isLoadingMore={column.query.isFetchingNextPage}
								isError={column.query.isError}
								loadItems={() => column.query.fetchNextPage()}
								notMoreItemsLabel={m['trips.list.no_more']()}
								loadingItemsLabel={m['trips.list.loading']()}
								loadingMoreItemsLabel={m['trips.list.loading_more']()}
								failedToLoadItemsLabel={m['trips.list.error']()}
							>
								<div class="space-y-2">
									{#each column.items as trip (trip.id)}
										<a
											href={resolve(`/app/trips/${trip.id}/inprogress`)}
											class="block rounded-2xl bg-muted/20 p-4 transition-colors hover:bg-muted/40"
										>
											<div
												class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
											>
												<div class="min-w-0">
													<p class="font-semibold text-primary">V-{trip.displayId}</p>
													<p class="mt-1 truncate text-sm font-medium">{trip.carrierName}</p>
													<p class="mt-1 text-xs text-muted-foreground">
														{trip.deliveriesCount}
														{m['trips.list.deliveries']()}
													</p>
												</div>
												<RouteBold width="1.1rem" height="1.1rem" class="text-muted-foreground" />
											</div>
										</a>
									{/each}
								</div>
							</InfiniteScroll>
						</AccordionContent>
					</AccordionItem>
				{/each}
			</Accordion>
		</div>
	{:else}
		<div class="min-h-0 flex-1 overflow-x-auto overflow-y-hidden pb-4">
			<div class="flex h-full min-h-0 min-w-max items-stretch gap-5">
				{#each columns as column (column.status)}
					<section class="flex h-full min-h-0 w-80 shrink-0 flex-col rounded-3xl bg-card/60 p-4">
						<header class="mb-4 flex shrink-0 items-center justify-between gap-3">
							<div class="flex items-center gap-2">
								<span class={`size-2.5 rounded-full ${column.color}`}></span>
								<h2 class="font-semibold">{translateTripStatus(column.status)}</h2>
							</div>
							<span class="rounded-full bg-muted/40 px-2.5 py-1 text-xs font-semibold"
								>{column.items.length}</span
							>
						</header>
						<div class="min-h-0 flex-1 overflow-y-auto pr-1">
							<InfiniteScroll
								hasMore={column.query.hasNextPage}
								hasItems={column.items.length > 0}
								isLoading={column.query.isPending}
								isLoadingMore={column.query.isFetchingNextPage}
								isError={column.query.isError}
								loadItems={() => column.query.fetchNextPage()}
								notMoreItemsLabel={m['trips.list.no_more']()}
								loadingItemsLabel={m['trips.list.loading']()}
								loadingMoreItemsLabel={m['trips.list.loading_more']()}
								failedToLoadItemsLabel={m['trips.list.error']()}
							>
								<div class="space-y-4">
									{#each column.items as trip (trip.id)}
										<a href={resolve(`/app/trips/${trip.id}/inprogress`)} class="block"
											><article class="rounded-3xl border border-border p-5 shadow-sm">
												<div class="flex items-center justify-between gap-3">
													<span class="text-sm font-bold text-primary">V-{trip.displayId}</span
													><RouteBold width="1rem" height="1rem" class="text-muted-foreground" />
												</div>
												<div class="mt-5">
													<h3 class="truncate font-semibold">{trip.carrierName}</h3>
													<p class="mt-1 text-xs text-muted-foreground">
														{trip.fleetDescription ?? m['trips.list.fleet_unassigned']()}
													</p>
													<p class="mt-1 text-xs text-muted-foreground">
														{trip.deliveriesCount}
														{m['trips.list.deliveries']()}
													</p>
												</div>
											</article></a
										>
									{/each}
								</div>
							</InfiniteScroll>
						</div>
					</section>
				{/each}
			</div>
		</div>
	{/if}
</main>
