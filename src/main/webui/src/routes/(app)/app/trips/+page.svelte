<script lang="ts">
	import ArrowRightUpBold from '@iconify-svelte/solar/arrow-right-up-bold';
	import DeliveryBold from '@iconify-svelte/solar/delivery-bold';
	import { resolve } from '$app/paths';
	import { getContext, onDestroy } from 'svelte';
	import {
		Accordion,
		AccordionContent,
		AccordionHeader,
		AccordionItem,
		AccordionTrigger,
		Button,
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
	import { translateTripStatus } from './_utils/status-translations';
	import {
		operationsViewModeKey,
		type OperationsViewModeState
	} from '$lib/operations-view-mode.svelte';

	let searchTerm = $state('');
	const viewMode = getContext<OperationsViewModeState>(operationsViewModeKey);

	const updateSearch = debounce((value: string) => (searchTerm = value), 350);

	onDestroy(() => updateSearch.cancel());
	const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

	const pendingQuery = createGetApiTripsCardsInfinite(
		() => ({ statuses: [TripStatus.Pending], page: 1, pageSize: 10 }),
		() => ({ query: { initialPageParam: 1, getNextPageParam: getNextPageParam } })
	);
	const progressQuery = createGetApiTripsCardsInfinite(
		() => ({ statuses: [TripStatus.InProgress], page: 1, pageSize: 10 }),
		() => ({ query: { initialPageParam: 1, getNextPageParam: getNextPageParam } })
	);

	function getNextPageParam(last: Awaited<ReturnType<typeof getApiTripsCards>>) {
		if (last.status !== 200) return undefined;
		const details = last.data.columns?.[0]?.cards?.details;
		return details?.hasMore ? Number(details.currentPage ?? 1) + 1 : undefined;
	}

	function itemsFor(query: typeof pendingQuery, status: TripStatus) {
		return (
			query.data?.pages
				.flatMap((page) => {
					if (page.status !== 200) return [];
					return page.data.columns?.find((column) => column.status === status)?.cards?.items ?? [];
				})
				.filter((trip) =>
					(trip.carrierName ?? '').toLowerCase().includes(searchTerm.toLowerCase())
				) ?? []
		);
	}

	const pendingTrips = $derived(itemsFor(pendingQuery, TripStatus.Pending));
	const progressTrips = $derived(itemsFor(progressQuery, TripStatus.InProgress));

	function formatPrice(value?: number | string) {
		return currency.format(Number(value ?? 0));
	}
</script>

<svelte:head><title>{m['trips.list.title']()}</title></svelte:head>

<main
	class="flex h-full min-h-0 w-full max-w-full min-w-0 flex-1 flex-col gap-8 overflow-hidden px-2 py-4 text-foreground sm:px-4 lg:px-8"
>
	<header class="flex shrink-0 flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
		<div class="space-y-2">
			<h1 class="text-4xl font-semibold tracking-tight sm:text-5xl">{m['trips.list.title']()}</h1>
			<p class="text-sm text-muted-foreground">{m['trips.list.description']()}</p>
		</div>
		<div class="flex flex-col gap-3 sm:flex-row sm:items-center">
			<OperationsViewModeToggle />
			<a
				href={resolve('/app/trips/finished')}
				class="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-muted/40 px-5 text-sm font-medium hover:bg-muted/70"
				><ArrowRightUpBold width="1rem" height="1rem" />{m['trips.list.finished']()}</a
			>
			<a href={resolve('/app/trips/new')}
				><Button class="w-full gap-2 sm:w-auto"
					><DeliveryBold width="1.1rem" height="1.1rem" />{m['trips.list.create']()}</Button
				></a
			>
		</div>
	</header>

	{#if viewMode.mode === 'list'}
		<div class="min-h-0 flex-1 overflow-y-auto pb-4">
			<Accordion value={[String(TripStatus.Pending), String(TripStatus.InProgress)]}>
				{#each [{ status: TripStatus.Pending, query: pendingQuery, items: pendingTrips, color: 'bg-muted-foreground' }, { status: TripStatus.InProgress, query: progressQuery, items: progressTrips, color: 'bg-primary' }] as column (column.status)}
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
											href={resolve(`/(app)/app/trips/[id]/edit`, { id: trip.id! })}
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
												<strong>{formatPrice(Number(trip.carrierRepass ?? 0))}</strong>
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
				{#each [{ status: TripStatus.Pending, query: pendingQuery, items: pendingTrips, color: 'bg-muted-foreground' }, { status: TripStatus.InProgress, query: progressQuery, items: progressTrips, color: 'bg-primary' }] as column (column.status)}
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
										<a
											href={resolve(`/(app)/app/trips/[id]/edit`, {
												id: trip.id!
											})}
											class="block"
											><article
												class={`rounded-3xl border border-border p-5 shadow-sm ${column.status === TripStatus.InProgress ? 'ring-1 ring-primary/60' : ''}`}
											>
												<div class="flex items-center justify-between gap-3">
													<span class="text-sm font-bold text-primary">V-{trip.displayId}</span
													><span
														class="rounded-full bg-primary/15 px-2.5 py-1 text-[0.65rem] font-semibold text-primary"
														>{translateTripStatus(column.status)}</span
													>
												</div>
												<div class="mt-5">
													<h3 class="truncate font-semibold">{trip.carrierName}</h3>
													<p class="mt-1 text-xs text-muted-foreground">
														{trip.deliveriesCount}
														{m['trips.list.deliveries']()}
													</p>
												</div>
												<div
													class="mt-4 flex items-center justify-between border-t border-border/50 pt-4 text-sm"
												>
													<span class="text-muted-foreground">{m['trips.list.repass']()}</span
													><strong>{formatPrice(Number(trip.carrierRepass ?? 0))}</strong>
												</div>
											</article></a
										>{/each}
								</div>
							</InfiniteScroll>
						</div>
					</section>
				{/each}
			</div>
		</div>
	{/if}
</main>
