<script lang="ts">
	import ArrowRightUpBold from '@iconify-svelte/solar/arrow-right-up-bold';
	import DeliveryBold from '@iconify-svelte/solar/delivery-bold';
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
		Button,
		InfiniteScroll,
		OperationsViewModeToggle,
		SearchInput
	} from '$lib/custom-bit';
	import {
		createGetApiDeliveriesInfinite,
		createListDeliverySummaries,
		getApiDeliveries
	} from '$lib/orval/generated/deliveries/deliveries';
	import { DeliveryStatus, type DeliveryUnits } from '$lib/orval/generated/retV1.schemas';
	import { m } from '$lib/paraglide/messages';
	import { debounce } from '$lib/utils/debounce';
	import {
		operationsViewModeKey,
		type OperationsViewModeState
	} from '$lib/operations-view-mode.svelte';

	let searchTerm = $state('');
	const viewMode = getContext<OperationsViewModeState>(operationsViewModeKey);
	const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
	const updateSearchTerm = debounce((value: string) => {
		searchTerm = value;
	}, 350);

	onDestroy(() => updateSearchTerm.cancel());

	function handleSearchInput(event: Event) {
		updateSearchTerm((event.currentTarget as HTMLInputElement).value);
	}

	let quoteStarted = $state(false);
	let clientApprovedStarted = $state(false);
	let pendingStarted = $state(false);
	let assignedStarted = $state(false);
	let transitStarted = $state(false);

	const quoteQuery = createGetApiDeliveriesInfinite(
		() => ({
			statuses: [DeliveryStatus.Quote],
			page: 1,
			pageSize: 5,
			searchTerm: searchTerm || undefined
		}),
		() => ({
			query: {
				enabled: quoteStarted,
				initialPageParam: 1,
				getNextPageParam: getNextPageParam
			}
		})
	);
	const clientApprovedQuery = createGetApiDeliveriesInfinite(
		() => ({
			statuses: [DeliveryStatus.ClientApproved],
			page: 1,
			pageSize: 5,
			searchTerm: searchTerm || undefined
		}),
		() => ({
			query: {
				enabled: clientApprovedStarted,
				initialPageParam: 1,
				getNextPageParam: getNextPageParam
			}
		})
	);

	const pendingQuery = createGetApiDeliveriesInfinite(
		() => ({
			statuses: [DeliveryStatus.Pending],
			page: 1,
			pageSize: 5,
			searchTerm: searchTerm || undefined
		}),
		() => ({
			query: {
				enabled: pendingStarted,
				initialPageParam: 1,
				getNextPageParam: getNextPageParam
			}
		})
	);
	const assignedQuery = createGetApiDeliveriesInfinite(
		() => ({
			statuses: [DeliveryStatus.Assigned],
			page: 1,
			pageSize: 5,
			searchTerm: searchTerm || undefined
		}),
		() => ({
			query: {
				enabled: assignedStarted,
				initialPageParam: 1,
				getNextPageParam: getNextPageParam
			}
		})
	);
	const transitQuery = createGetApiDeliveriesInfinite(
		() => ({
			statuses: [DeliveryStatus.InProgress],
			page: 1,
			pageSize: 5,
			searchTerm: searchTerm || undefined
		}),
		() => ({
			query: {
				enabled: transitStarted,
				initialPageParam: 1,
				getNextPageParam: getNextPageParam
			}
		})
	);

	function getNextPageParam(last: Awaited<ReturnType<typeof getApiDeliveries>>) {
		if (last.status !== 200 || !last.data.details?.hasMore) return undefined;
		return Number(last.data.details.currentPage ?? 1) + 1;
	}

	function loadColumn(
		query: typeof pendingQuery,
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

	function columnItems(query: typeof pendingQuery) {
		return (
			query.data?.pages.flatMap((page) => (page.status === 200 ? (page.data.items ?? []) : [])) ??
			[]
		);
	}

	const summariesQuery = createListDeliverySummaries();
	const summary = $derived(
		summariesQuery.data?.status === 200
			? summariesQuery.data.data
			: { total: 0, pending: 0, transit: 0 }
	);

	const columns = [
		{
			status: DeliveryStatus.Quote,
			label: () => m['deliveries.list.quote'](),
			color: 'bg-sky-400',
			query: quoteQuery,
			started: () => quoteStarted,
			setStarted: (value: boolean) => (quoteStarted = value)
		},
		{
			status: DeliveryStatus.ClientApproved,
			label: () => m['deliveries.list.client_approved'](),
			color: 'bg-emerald-400',
			query: clientApprovedQuery,
			started: () => clientApprovedStarted,
			setStarted: (value: boolean) => (clientApprovedStarted = value)
		},
		{
			status: DeliveryStatus.Pending,
			label: () => m['deliveries.list.pending'](),
			color: 'bg-amber-400',
			query: pendingQuery,
			started: () => pendingStarted,
			setStarted: (value: boolean) => (pendingStarted = value)
		},
		{
			status: DeliveryStatus.Assigned,
			label: () => m['deliveries.list.assigned'](),
			color: 'bg-pink-300',
			query: assignedQuery,
			started: () => assignedStarted,
			setStarted: (value: boolean) => (assignedStarted = value)
		},
		{
			status: DeliveryStatus.InProgress,
			label: () => m['deliveries.list.transit'](),
			color: 'bg-primary',
			query: transitQuery,
			started: () => transitStarted,
			setStarted: (value: boolean) => (transitStarted = value)
		}
	];

	function formatPrice(price?: number | string) {
		return currency.format(Number(price ?? 0));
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

<svelte:head>
	<title>{m['deliveries.list.title']()}</title>
</svelte:head>

<main
	class="flex h-full min-h-0 max-w-full flex-1 flex-col gap-8 overflow-hidden px-2 py-4 text-foreground sm:px-4 lg:px-8"
>
	<header class="flex shrink-0 flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
		<div class="space-y-2">
			<h1 class="text-4xl font-semibold tracking-tight sm:text-5xl">
				{m['deliveries.list.title']()}
			</h1>
			<p class="text-sm text-muted-foreground">{m['deliveries.list.description']()}</p>
		</div>
		<div class="flex flex-col gap-3 sm:flex-row sm:items-center">
			<OperationsViewModeToggle />
			<a
				href={resolve('/app/deliveries/finished')}
				class="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-muted/40 px-5 text-sm font-medium transition-colors hover:bg-muted/70"
			>
				<ArrowRightUpBold width="1rem" height="1rem" />
				{m['deliveries.list.finished']()}
			</a>
			<a href={resolve('/app/deliveries/new')}>
				<Button class="w-full gap-2 sm:w-auto">
					<DeliveryBold width="1.1rem" height="1.1rem" />
					{m['deliveries.list.register']()}
				</Button>
			</a>
		</div>
	</header>

	<section class="shrink-0 rounded-3xl">
		<div class="mb-4 flex flex-col gap-4 xl:flex-row xl:items-center">
			<SearchInput
				oninput={handleSearchInput}
				class="xl:max-w-md"
				placeholder={m['deliveries.list.search_placeholder']()}
				aria-label={m['deliveries.list.search_placeholder']()}
			/>
		</div>

		<div class="mt-4 flex flex-wrap items-center gap-4 border-t border-border/50 pt-4 text-sm">
			<span class="font-semibold"
				>{summary.total ?? 0}
				<span class="font-normal text-muted-foreground">{m['deliveries.list.total']()}</span></span
			>
			<span class="text-muted-foreground">•</span>
			<span class="font-semibold text-amber-300"
				>{summary.pending ?? 0}
				<span class="font-normal text-muted-foreground">{m['deliveries.list.pending']()}</span
				></span
			>
			<span class="text-muted-foreground">•</span>
			<span class="font-semibold text-primary"
				>{summary.transit ?? 0}
				<span class="font-normal text-muted-foreground">{m['deliveries.list.transit']()}</span
				></span
			>
		</div>
	</section>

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
									{column.query.data?.pages[0].data && 'details' in column.query.data.pages[0].data
										? column.query.data.pages[0].data.details?.totalItems
										: undefined}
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
								{column.query.data?.pages[0].data && 'details' in column.query.data.pages[0].data
									? column.query.data.pages[0].data.details?.totalItems
									: undefined}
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
										<a href={resolve(`/app/deliveries/${delivery.id}`)} class="block">
											<article
												class={`rounded-3xl border border-border p-5 shadow-sm ${delivery.status === DeliveryStatus.InProgress ? 'ring-1 ring-primary/60' : ''}`}
											>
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
														class="rounded-full bg-primary/15 px-2.5 py-1 text-[0.65rem] font-semibold tracking-wide text-primary uppercase"
													>
														{column.label()}
													</span>
												</div>

												<div class="mt-5 flex min-w-0 items-center gap-3">
													<span
														class="grid size-9 shrink-0 place-items-center rounded-full bg-primary/15 text-xs font-semibold text-primary"
													>
														{initials(delivery.clientName)}
													</span>
													<p class="truncate font-medium">
														{delivery.clientName || m['deliveries.list.unknown_client']()}
													</p>
												</div>

												<div
													class="mt-4 space-y-2 rounded-2xl bg-background/40 p-3 text-xs text-muted-foreground"
												>
													<p class="flex items-start gap-2">
														<span class="mt-1 size-1.5 shrink-0 rounded-full bg-amber-300"
														></span><span class="truncate"
															>{delivery.collectPoint || m['deliveries.list.not_defined']()}</span
														>
													</p>
													<p class="flex items-start gap-2">
														<span class="mt-1 size-1.5 shrink-0 rounded-full bg-primary"
														></span><span class="truncate"
															>{delivery.deliveryPoint || m['deliveries.list.not_defined']()}</span
														>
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
											</article>
										</a>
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
