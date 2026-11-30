<script lang="ts">
	import ArrowLeftBold from '@iconify-svelte/solar/arrow-left-bold';
	import ArrowRightUpBold from '@iconify-svelte/solar/arrow-right-up-bold';
	import RulerBold from '@iconify-svelte/solar/ruler-bold';
	import ScaleBold from '@iconify-svelte/solar/scale-bold';
	import { resolve } from '$app/paths';
	import { getContext, onDestroy } from 'svelte';
	import {
		Accordion,
		AccordionContent,
		AccordionHeader,
		AccordionItem,
		AccordionTrigger,
		InfiniteScroll,
		OperationsViewModeToggle,
		SearchInput
	} from '$lib/custom-bit';
	import {
		createGetApiDeliveriesInfinite,
		getApiDeliveries
	} from '$lib/orval/generated/deliveries/deliveries';
	import { DeliveryStatus, type DeliveryUnits } from '$lib/orval/generated/retV1.schemas';
	import { m } from '$lib/paraglide/messages';
	import { debounce } from '$lib/utils/debounce';
	import { translateDeliveryStatus } from '../../trips/_utils/status-translations';
	import {
		operationsViewModeKey,
		type OperationsViewModeState
	} from '$lib/operations-view-mode.svelte';

	let searchTerm = $state('');
	const viewMode = getContext<OperationsViewModeState>(operationsViewModeKey);
	let completedStarted = $state(false);
	let cancelledStarted = $state(false);
	const updateSearch = debounce((value: string) => (searchTerm = value), 350);
	onDestroy(() => updateSearch.cancel());

	function getNextPageParam(last: Awaited<ReturnType<typeof getApiDeliveries>>) {
		if (last.status !== 200 || !last.data.details?.hasMore) return undefined;
		return Number(last.data.details.currentPage ?? 1) + 1;
	}

	const completedQuery = createGetApiDeliveriesInfinite(
		() => ({
			statuses: [DeliveryStatus.Completed],
			page: 1,
			pageSize: 10,
			searchTerm: searchTerm || undefined
		}),
		() => ({ query: { enabled: completedStarted, initialPageParam: 1, getNextPageParam } })
	);
	const cancelledQuery = createGetApiDeliveriesInfinite(
		() => ({
			statuses: [DeliveryStatus.Cancelled],
			page: 1,
			pageSize: 10,
			searchTerm: searchTerm || undefined
		}),
		() => ({ query: { enabled: cancelledStarted, initialPageParam: 1, getNextPageParam } })
	);

	function columnItems(query: typeof completedQuery) {
		return (
			query.data?.pages.flatMap((page) => (page.status === 200 ? (page.data.items ?? []) : [])) ??
			[]
		);
	}

	function loadColumn(
		query: typeof completedQuery,
		started: () => boolean,
		setStarted: (value: boolean) => void
	) {
		if (!started()) {
			setStarted(true);
			void query.refetch();
			return;
		}
		void query.fetchNextPage();
	}

	const columns = [
		{
			status: DeliveryStatus.Completed,
			label: () => translateDeliveryStatus(DeliveryStatus.Completed),
			color: 'bg-emerald-500',
			query: completedQuery,
			started: () => completedStarted,
			setStarted: (value: boolean) => (completedStarted = value)
		},
		{
			status: DeliveryStatus.Cancelled,
			label: () => translateDeliveryStatus(DeliveryStatus.Cancelled),
			color: 'bg-destructive',
			query: cancelledQuery,
			started: () => cancelledStarted,
			setStarted: (value: boolean) => (cancelledStarted = value)
		}
	];

	function formatPrice(price?: number | string) {
		return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(
			Number(price ?? 0)
		);
	}

	function formatQuantity(quantity?: number | string) {
		return new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 }).format(
			Number(quantity ?? 0)
		);
	}

	function unitsSummary(units?: DeliveryUnits) {
		const parts = [];
		if (Number(units?.unitCount ?? 0) > 0)
			parts.push(`${formatQuantity(units?.unitCount)} ${m['deliveries.list.units']()}`);
		if (Number(units?.grossWeight ?? 0) > 0) parts.push(`${formatQuantity(units?.grossWeight)} kg`);
		if (Number(units?.totalVolume ?? 0) > 0) parts.push(`${formatQuantity(units?.totalVolume)} m³`);
		if (Number(units?.maxLength ?? 0) > 0) parts.push(`${formatQuantity(units?.maxLength)} m`);
		return parts.join(' · ') || m['deliveries.list.not_defined']();
	}

	function initials(name?: string) {
		return (name ?? m['deliveries.list.unknown_client']())
			.split(' ')
			.slice(0, 2)
			.map((part) => part[0])
			.join('')
			.toUpperCase();
	}
</script>

<svelte:head><title>{m['deliveries.finished.title']()}</title></svelte:head>

<main
	class="flex h-full min-h-0 max-w-full flex-1 flex-col gap-8 overflow-hidden px-2 py-4 text-foreground sm:px-4 lg:px-8"
>
	<header class="flex shrink-0 flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
		<div class="space-y-3">
			<a
				href={resolve('/app/deliveries')}
				class="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
				><ArrowLeftBold width="1rem" height="1rem" />{m['deliveries.details.back']()}</a
			>
			<h1 class="text-4xl font-semibold tracking-tight sm:text-5xl">
				{m['deliveries.finished.title']()}
			</h1>
			<p class="text-sm text-muted-foreground">{m['deliveries.finished.description']()}</p>
		</div>
		<div class="flex items-center gap-3">
			<OperationsViewModeToggle />
			<a
				href={resolve('/app/deliveries')}
				class="inline-flex items-center gap-2 rounded-full bg-muted/40 px-5 py-3 text-sm font-medium hover:bg-muted/70"
				><ArrowRightUpBold width="1rem" height="1rem" />{m['deliveries.finished.back_active']()}</a
			>
		</div>
	</header>

	<SearchInput
		oninput={(event) => updateSearch((event.currentTarget as HTMLInputElement).value)}
		placeholder={m['deliveries.finished.search']()}
		aria-label={m['deliveries.finished.search']()}
		class="max-w-xl"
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
									<span class="font-semibold">{column.label()}</span>
								</span>
								<span class="rounded-full bg-muted/40 px-2.5 py-1 text-xs font-semibold">
									{column.query.data?.pages[0].data.details?.totalItems}
								</span>
							</AccordionTrigger>
						</AccordionHeader>
						<AccordionContent>
							<InfiniteScroll
								hasMore={!column.started() || column.query.hasNextPage}
								hasItems={columnItems(column.query).length > 0}
								isLoading={column.started() && column.query.isPending}
								isLoadingMore={column.query.isFetchingNextPage}
								isError={column.query.isError}
								loadItems={() => loadColumn(column.query, column.started, column.setStarted)}
								notMoreItemsLabel={m['deliveries.list.no_more']()}
								loadingItemsLabel={m['deliveries.list.loading']()}
								loadingMoreItemsLabel={m['deliveries.list.loading_more']()}
								failedToLoadItemsLabel={m['deliveries.list.load_error']()}
							>
								<div class="space-y-2">
									{#each columnItems(column.query) as delivery (delivery.id)}
										<a
											href={resolve(`/app/deliveries/${delivery.id}`)}
											class="block rounded-2xl bg-muted/20 p-4 transition-colors hover:bg-muted/40"
										>
											<div
												class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
											>
												<div class="min-w-0">
													<p class="font-semibold text-primary">
														{m['deliveries.list.tracking']()}{delivery.displayId ??
															m['deliveries.list.not_defined']()}
													</p>
													<p class="mt-1 truncate text-sm font-medium">
														{delivery.clientName || m['deliveries.list.unknown_client']()}
													</p>
													<p class="mt-1 truncate text-xs text-muted-foreground">
														{delivery.collectPoint || m['deliveries.list.not_defined']()} → {delivery.deliveryPoint ||
															m['deliveries.list.not_defined']()}
													</p>
												</div>
												<div class="flex flex-wrap items-center gap-4 text-sm">
													<span>{unitsSummary(delivery.units)}</span>
													<span class="text-muted-foreground"
														>{formatQuantity(delivery.distance)} km</span
													>
													<strong>{formatPrice(delivery.price)}</strong>
												</div>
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
					<section
						class="flex h-full min-h-0 w-72 shrink-0 flex-col rounded-3xl bg-card/60 p-4 sm:w-80"
					>
						<header class="mb-4 flex shrink-0 items-center justify-between gap-3">
							<div class="flex items-center gap-2">
								<span class={`size-2.5 rounded-full ${column.color}`}></span>
								<h2 class="font-semibold">{column.label()}</h2>
							</div>
							<span class="rounded-full bg-muted/40 px-2.5 py-1 text-xs font-semibold">
								{column.query.data?.pages[0].data.details?.totalItems}
							</span>
						</header>
						<div class="min-h-0 flex-1 overflow-y-auto pr-1">
							<InfiniteScroll
								hasMore={!column.started() || column.query.hasNextPage}
								hasItems={columnItems(column.query).length > 0}
								isLoading={column.started() && column.query.isPending}
								isLoadingMore={column.query.isFetchingNextPage}
								isError={column.query.isError}
								loadItems={() => loadColumn(column.query, column.started, column.setStarted)}
								notMoreItemsLabel={m['deliveries.list.no_more']()}
								loadingItemsLabel={m['deliveries.list.loading']()}
								loadingMoreItemsLabel={m['deliveries.list.loading_more']()}
								failedToLoadItemsLabel={m['deliveries.list.load_error']()}
							>
								<div class="space-y-4">
									{#each columnItems(column.query) as delivery (delivery.id)}
										<a href={resolve(`/app/deliveries/${delivery.id}`)} class="block"
											><article class="rounded-3xl border border-border p-5 shadow-sm">
												<div class="flex items-start justify-between gap-3">
													<div>
														<p class="text-sm font-bold text-primary">
															{m['deliveries.list.tracking']()}{delivery.displayId ??
																m['deliveries.list.not_defined']()}
														</p>
														<p class="mt-1 text-xs text-muted-foreground">
															{m['deliveries.list.created']()}
															{delivery.createdAt
																? new Date(delivery.createdAt).toLocaleDateString()
																: m['deliveries.list.not_defined']()}
														</p>
													</div>
													<span
														class="rounded-full bg-primary/15 px-2.5 py-1 text-[0.65rem] font-semibold text-primary"
														>{column.label()}</span
													>
												</div>
												<div class="mt-5 flex min-w-0 items-center gap-3">
													<span
														class="grid size-9 shrink-0 place-items-center rounded-full bg-primary/15 text-xs font-semibold text-primary"
														>{initials(delivery.clientName)}</span
													>
													<p class="truncate font-medium">
														{delivery.clientName || m['deliveries.list.unknown_client']()}
													</p>
												</div>
												<div
													class="mt-4 space-y-2 rounded-2xl bg-background/40 p-3 text-xs text-muted-foreground"
												>
													<p class="truncate">
														{delivery.collectPoint || m['deliveries.list.not_defined']()}
													</p>
													<p class="truncate">
														{delivery.deliveryPoint || m['deliveries.list.not_defined']()}
													</p>
												</div>
												<div
													class="mt-4 grid grid-cols-2 gap-3 border-t border-border/50 pt-4 text-sm"
												>
													<p class="flex items-center gap-2">
														<ScaleBold
															width="1rem"
															height="1rem"
															class="text-muted-foreground"
														/>{unitsSummary(delivery.units)}
													</p>
													<p class="flex items-center gap-2">
														<RulerBold
															width="1rem"
															height="1rem"
															class="text-muted-foreground"
														/>{formatQuantity(delivery.distance)} km
													</p>
												</div>
												<p class="mt-4 flex items-center justify-between text-sm">
													<span class="text-muted-foreground">{m['deliveries.list.price']()}</span
													><strong>{formatPrice(delivery.price)}</strong>
												</p>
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
