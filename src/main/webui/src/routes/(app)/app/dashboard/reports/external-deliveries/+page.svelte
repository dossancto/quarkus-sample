<script lang="ts">
	import { getContext } from 'svelte';
	import { resolve } from '$app/paths';
	import CarrierSelector from '$lib/components/CarrierSelector.svelte';
	import ReportDownloads from '$lib/components/ReportDownloads.svelte';
	import ReportPagination from '$lib/components/ReportPagination.svelte';
	import ReportFilters, { type ReportFilterValues } from '$lib/components/ReportFilters.svelte';
	import { dashboardDateRangeKey, type DashboardDateRange } from '$lib/dashboard-date-range.svelte';
	import { m } from '$lib/paraglide/messages';
	import { formatCurrency, formatLocalDateTime } from '$lib/utils';
	import { debounce } from '$lib/utils/debounce';
	import {
		createGetApiSummariesExternalDeliveriesSummary,
		getGetApiSummariesExternalDeliveriesSummaryCsvUrl,
		getGetApiSummariesExternalDeliveriesSummaryPdfUrl
	} from '$lib/orval/generated/list-external-delivery-summary-action-endpoint/list-external-delivery-summary-action-endpoint';
	import type { ListExternalDeliverySummaryResponseItem } from '$lib/orval/generated/retV1.schemas';

	const range = getContext<DashboardDateRange>(dashboardDateRangeKey);
	let filters = $state<ReportFilterValues>({
		searchTerm: '',
		deliveryDisplayId: '',
		tripDisplayId: '',
		invoice: ''
	});
	let carrierId = $state('');
	let carrierName = $state('');
	let page = $state(1);
	let applied = $state({
		searchTerm: '',
		deliveryDisplayId: '',
		tripDisplayId: '',
		invoice: '',
		carrierId: '',
		start: range.start,
		finish: range.finish
	});
	const apply = debounce(() => {
		applied = { ...filters, carrierId, start: range.start, finish: range.finish };
		page = 1;
	}, 350);
	$effect(() => {
		filters.searchTerm;
		filters.deliveryDisplayId;
		filters.tripDisplayId;
		filters.invoice;
		carrierId;
		range.start;
		range.finish;
		apply();
	});
	const params = $derived({
		carrierId: applied.carrierId,
		searchTerm: applied.searchTerm || undefined,
		fromDate: applied.start,
		toDate: applied.finish,
		deliveryDisplayId: applied.deliveryDisplayId || undefined,
		tripDisplayId: applied.tripDisplayId || undefined,
		invoice: applied.invoice || undefined,
		page,
		pageSize: 50
	});
	const query = createGetApiSummariesExternalDeliveriesSummary(
		() => params,
		() => ({ query: { enabled: Boolean(applied.carrierId && applied.start && applied.finish) } })
	);
	const items = $derived(query.data?.status === 200 ? (query.data.data.items.items ?? []) : []);
	const totalPages = $derived(
		Math.max(
			1,
			Number(query.data?.status === 200 ? (query.data.data.items.details?.totalIPages ?? 1) : 1)
		)
	);
	function text(item: string | number | undefined | null) {
		return String(item ?? '—');
	}
	const csvUrl = $derived(getGetApiSummariesExternalDeliveriesSummaryCsvUrl(params));
	const pdfUrl = $derived(getGetApiSummariesExternalDeliveriesSummaryPdfUrl(params));
</script>

<section class="space-y-5">
	<div class="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
		<div>
			<h2 class="text-2xl font-semibold">{m['dashboard.reports.external.title']()}</h2>
			<p class="mt-1 text-sm text-muted-foreground">
				{m['dashboard.reports.external.description']()}
			</p>
		</div>
		<ReportDownloads {csvUrl} {pdfUrl} />
	</div>
	<ReportFilters bind:value={filters} onchange={(value) => (filters = value)} />
	<div class="rounded-3xl bg-card p-4">
		<CarrierSelector bind:value={carrierId} bind:selectedName={carrierName} />
	</div>
	{#if !applied.carrierId}
		<p class="rounded-3xl bg-card px-6 py-12 text-center text-sm text-muted-foreground">
			{m['dashboard.reports.owner_required']()}
		</p>
	{:else}
		<div class="overflow-x-auto rounded-3xl bg-card">
			<table class="w-full min-w-208 text-left text-sm">
				<thead class="border-b border-border text-xs text-muted-foreground uppercase">
					<tr>
						<th class="px-5 py-4">{m['dashboard.reports.columns.client']()}</th>
						<th class="px-5 py-4">{m['dashboard.reports.columns.description']()}</th>
						<th class="px-5 py-4">{m['dashboard.reports.columns.collect_point']()}</th>
						<th class="px-5 py-4">{m['dashboard.reports.columns.delivery_point']()}</th>
						<th class="px-5 py-4">{m['dashboard.reports.columns.vehicle']()}</th>
						<th class="px-5 py-4">{m['dashboard.reports.columns.delivery']()}</th>
						<th class="px-5 py-4">{m['dashboard.reports.columns.trip']()}</th>
						<th class="px-5 py-4">{m['dashboard.reports.columns.invoice']()}</th>
						<th class="px-5 py-4">{m['dashboard.reports.columns.price']()}</th>
						<th class="px-5 py-4">{m['dashboard.reports.columns.updated']()}</th>
						<th class="px-5 py-4">{m['dashboard.reports.columns.observations']()}</th>
					</tr>
				</thead>
				<tbody class="divide-y divide-border">
					{#each items as item}
						<tr class="hover:bg-muted/30">
							<td class="px-5 py-4">{text(item.clientName)}</td>
							<td class="px-5 py-4">{text(item.deliveryDescription)}</td>

							<td class="px-5 py-4">{text(item.deliveryCollectPoint)}</td>
							<td class="px-5 py-4">{text(item.deliveryDeliveryPoint)}</td>

							<td class="px-5 py-4">{text(item.fleetDetail)}</td>

							<td class="px-5 py-4">
								<a
									class="font-medium text-primary hover:underline"
									href={resolve('/(app)/app/deliveries/[id]', {
										id: item.deliveryId
									})}
								>
									{text(String(item.deliveryDisplayId))}
								</a>
							</td>
							<td class="px-5 py-4">
								<a
									class="text-primary hover:underline"
									href={resolve('/(app)/app/trips/[id]/edit', {
										id: item.tripId
									})}
								>
									{text(String(item.tripDeliveryId))}
								</a>
							</td>
							<td class="px-5 py-4">{text(item.invoice)}</td>
							<td class="px-5 py-4">{formatCurrency(item.carrierRepass)}</td>
							<td class="px-5 py-4">{formatLocalDateTime(item.updatedAt)}</td>
							<td class="px-5 py-4">{text(item.additionalInformation)}</td>
						</tr>
					{/each}
				</tbody>
			</table>
			{#if query.isPending}
				<p class="px-6 py-12 text-center text-sm text-muted-foreground">
					{m['dashboard.loading']()}
				</p>
			{:else if items.length === 0}
				<p class="px-6 py-12 text-center text-sm text-muted-foreground">
					{m['dashboard.reports.empty']()}
				</p>
			{/if}
		</div>
		<ReportPagination {page} {totalPages} onchange={(nextPage) => (page = nextPage)} />
	{/if}
</section>
