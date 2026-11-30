<script lang="ts">
	import AddCircleBold from '@iconify-svelte/solar/add-circle-bold';
	import PenBold from '@iconify-svelte/solar/pen-bold';
	import { resolve } from '$app/paths';
	import { Button, InfiniteScrollQuery, Skeleton, Tooltip } from '$lib/custom-bit';
	import { createListFleetCostsInfinite } from '$lib/orval/generated/fleet-costs/fleet-costs';
	import { FleetCostType, type FleetCostResponse } from '$lib/orval/generated/retV1.schemas';
	import { formatCurrency } from '$lib/utils/currency';
	import { m } from '$lib/paraglide/messages';

	const costQuery = createListFleetCostsInfinite(
		() => ({ Page: 1, PageSize: 20 }),
		() => ({
			query: {
				initialPageParam: 1,
				getNextPageParam: (last) =>
					last.status === 200 && last.data.details?.hasMore
						? Number(last.data.details.currentPage ?? 1) + 1
						: undefined
			}
		})
	);

	const costs = $derived(
		costQuery.data?.pages.flatMap((page) => (page.status === 200 ? (page.data.items ?? []) : [])) ??
			[]
	);

	function typeLabel(type: FleetCostType) {
		if (type === FleetCostType.Toll) return m['financial.costs.toll']();
		if (type === FleetCostType.Repair) return m['financial.costs.repair']();
		return m['financial.costs.fuel']();
	}

	function formatPaidAt(value: string) {
		const date = new Date(value);
		return Number.isNaN(date.getTime())
			? m['financial.costs.empty_value']()
			: date.toLocaleDateString();
	}

	interface CostMetadataLine {
		key: string;
		value: string;
		tooltip?: string;
	}

	const costMetadataLines: Record<FleetCostType, (cost: FleetCostResponse) => CostMetadataLine[]> =
		{
			[FleetCostType.Fuel]: (cost) => {
				const liters = Number(cost.metadata?.fuel?.liters);
				if (!Number.isFinite(liters) || liters <= 0) return [];

				const pricePerLiter = Number(cost.total.amount) / liters;
				return [
					{
						key: 'liters',
						value: `${liters.toLocaleString()} ${m['financial.costs.liters']()}`,
						tooltip: `${m['financial.costs.price_per_liter']()}: ${formatCurrency(pricePerLiter)}`
					}
				];
			},
			[FleetCostType.Toll]: () => [],
			[FleetCostType.Repair]: () => []
		};

	function metadataLines(cost: FleetCostResponse) {
		return costMetadataLines[cost.type](cost);
	}
</script>

<section class="max-w-full space-y-6">
	<header class="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
		<div class="space-y-2">
			<h2 class="text-2xl font-semibold">{m['financial.costs.tabs_fleet']()}</h2>
			<p class="text-sm text-muted-foreground">{m['financial.costs.listing_description']()}</p>
		</div>
		<a href={resolve('/app/financial/costs/fleet/new')}>
			<Button class="gap-2">
				<AddCircleBold width="1.1rem" height="1.1rem" />
				{m['financial.costs.new_fleet_cost']()}
			</Button>
		</a>
	</header>

	<InfiniteScrollQuery
		query={costQuery}
		hasItems={costs.length > 0}
		loadingItemsLabel={m['financial.costs.loading']()}
		loadingMoreItemsLabel={m['financial.costs.loading_more']()}
		notMoreItemsLabel={m['financial.costs.no_more']()}
		failedToLoadItemsLabel={m['financial.costs.listing_error']()}
	>
		{#if !costs.length && costQuery.isPending}
			<Skeleton class="h-24 w-full" />
		{:else if !costs.length}
			<p class="py-12 text-center text-sm text-muted-foreground">
				{m['financial.costs.empty']()}
			</p>
		{:else}
			<div class="divide-y divide-border/60">
				{#each costs as cost (cost.id)}
					<article class="flex flex-col gap-4 py-5 sm:flex-row sm:items-start sm:justify-between">
						<div class="min-w-0">
							<div class="flex flex-wrap items-center gap-2">
								<p class="font-semibold">{typeLabel(cost.type)}</p>
								<span class="text-xs text-muted-foreground">{formatPaidAt(cost.paidAt)}</span>
							</div>
							<p class="mt-2 text-sm text-muted-foreground">
								{cost.carrierName} · {cost.fleetName}
							</p>
							<p class="mt-1 text-sm text-muted-foreground">
								{cost.description || m['financial.costs.empty_value']()}
							</p>
						</div>
						<div class="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
							<div class="flex flex-col items-start gap-1 sm:items-end">
								<p class="text-lg font-semibold">{formatCurrency(cost.total)}</p>
								{#each metadataLines(cost) as line (line.key)}
									{#if line.tooltip}
										<Tooltip content={line.tooltip}>
											<span class="text-sm text-muted-foreground">{line.value}</span>
										</Tooltip>
									{:else}
										<p class="text-sm text-muted-foreground">{line.value}</p>
									{/if}
								{/each}
							</div>
							<a
								href={resolve('/(app)/app/financial/costs/fleet/[costId]/edit', {
									costId: cost.id
								})}
								class="grid size-9 place-items-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
								aria-label={m['financial.costs.edit']()}
								title={m['financial.costs.edit']()}
							>
								<PenBold width="1.1rem" height="1.1rem" />
							</a>
						</div>
					</article>
				{/each}
			</div>
		{/if}
	</InfiniteScrollQuery>
</section>
