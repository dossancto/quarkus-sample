<script lang="ts">
	import { getContext } from 'svelte';
	import { resolve } from '$app/paths';
	import ClientSelector from '$lib/components/ClientSelector.svelte';
	import ReportDownloads from '$lib/components/ReportDownloads.svelte';
	import ReportPagination from '$lib/components/ReportPagination.svelte';
	import ReportFilters, { type ReportFilterValues } from '$lib/components/ReportFilters.svelte';
	import { dashboardDateRangeKey, type DashboardDateRange } from '$lib/dashboard-date-range.svelte';
	import { m } from '$lib/paraglide/messages';
	import { formatCurrency, formatLocalDateTime } from '$lib/utils';
	import { debounce } from '$lib/utils/debounce';
	import {
		createGetApiSummariesClientDeliveriesSummary,
		getGetApiSummariesClientDeliveriesSummaryCsvUrl,
		getGetApiSummariesClientDeliveriesSummaryPdfUrl
	} from '$lib/orval/generated/list-client-delivery-summary-action-endpoint/list-client-delivery-summary-action-endpoint';

	const range = getContext<DashboardDateRange>(dashboardDateRangeKey);
	let filters = $state<ReportFilterValues>({
		searchTerm: '',
		deliveryDisplayId: '',
		tripDisplayId: '',
		invoice: ''
	});
	let clientId = $state('');
	let clientName = $state('');
	let page = $state(1);
	let applied = $state({
		searchTerm: '',
		deliveryDisplayId: '',
		tripDisplayId: '',
		invoice: '',
		clientId: '',
		start: range.start,
		finish: range.finish
	});
	const apply = debounce(() => {
		applied = { ...filters, clientId, start: range.start, finish: range.finish };
		page = 1;
	}, 350);
	$effect(() => {
		filters.searchTerm;
		filters.deliveryDisplayId;
		filters.tripDisplayId;
		filters.invoice;
		clientId;
		range.start;
		range.finish;
		apply();
	});
	const params = $derived({
		clientId: applied.clientId,
		searchTerm: applied.searchTerm || undefined,
		fromDate: applied.start,
		toDate: applied.finish,
		deliveryDisplayId: applied.deliveryDisplayId || undefined,
		tripDisplayId: applied.tripDisplayId || undefined,
		invoice: applied.invoice || undefined,
		page,
		pageSize: 50
	});
	const query = createGetApiSummariesClientDeliveriesSummary(
		() => params,
		() => ({ query: { enabled: Boolean(applied.clientId && applied.start && applied.finish) } })
	);
	const items = $derived(query.data?.status === 200 ? (query.data.data.items.items ?? []) : []);
	const totalPages = $derived(
		Math.max(
			1,
			Number(query.data?.status === 200 ? (query.data.data.items.details?.totalIPages ?? 1) : 1)
		)
	);
	function text(item: unknown, key: string) {
		return String((item as Record<string, unknown>)[key] ?? '—');
	}
	const csvUrl = $derived(getGetApiSummariesClientDeliveriesSummaryCsvUrl(params));
	const pdfUrl = $derived(getGetApiSummariesClientDeliveriesSummaryPdfUrl(params));
</script>

<section class="space-y-5">
	<div class="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
		<div>
			<h2 class="text-2xl font-semibold">{m['dashboard.reports.client.title']()}</h2>
			<p class="mt-1 text-sm text-muted-foreground">
				{m['dashboard.reports.client.description']()}
			</p>
		</div>
		<ReportDownloads {csvUrl} {pdfUrl} />
	</div>
	<ReportFilters bind:value={filters} onchange={(value) => (filters = value)} />
	<div class="rounded-3xl bg-card p-4">
		<ClientSelector bind:value={clientId} bind:selectedName={clientName} />
	</div>
	{#if !applied.clientId}
		<p class="rounded-3xl bg-card px-6 py-12 text-center text-sm text-muted-foreground">
			{m['dashboard.reports.owner_required']()}
		</p>
	{:else}
		<div class="overflow-x-auto rounded-3xl bg-card">
			<table class="w-full min-w-208 text-left text-sm">
				<thead class="border-b border-border text-xs text-muted-foreground uppercase">
					<tr>
						<th class="px-5 py-4">{m['dashboard.reports.columns.carrier']()}</th>
						<th class="px-5 py-4">{m['dashboard.reports.columns.description']()}</th>
						<th class="px-5 py-4">{m['dashboard.reports.columns.collect_point']()}</th>
						<th class="px-5 py-4">{m['dashboard.reports.columns.delivery_point']()}</th>
						<th class="px-5 py-4">{m['dashboard.reports.columns.vehicle']()}</th>
						<th class="px-5 py-4">{m['dashboard.reports.columns.delivery']()}</th>
						<th class="px-5 py-4">{m['dashboard.reports.columns.trip']()}</th>
						<th class="px-5 py-4">{m['dashboard.reports.columns.invoice']()}</th>
						<th class="px-5 py-4">{m['dashboard.reports.columns.price']()}</th>
						<th class="px-5 py-4">{m['dashboard.reports.columns.updated']()}</th>
						<th class="px-5 py-4">{m['dashboard.reports.columns.additional_information']()}</th>
					</tr>
				</thead>
				<tbody class="divide-y divide-border">
					{#each items as item}
						<tr class="hover:bg-muted/30">
							<td class="px-5 py-4">{text(item, 'carrierName')}</td>
							<td class="px-5 py-4">{text(item, 'deliveryDescription')}</td>
							<td class="px-5 py-4">{text(item, 'deliveryCollectPoint')}</td>
							<td class="px-5 py-4">{text(item, 'deliveryDeliveryPoint')}</td>
							<td class="px-5 py-4">{text(item, 'fleetDetail')}</td>
							<td class="px-5 py-4">
								<a
									class="font-medium text-primary hover:underline"
									href={resolve('/(app)/app/deliveries/[id]', {
										id: item.deliveryId
									})}
									>{text(item, 'deliveryDisplayId')}
								</a>
							</td>
							<td class="px-5 py-4">
								<a
									class="text-primary hover:underline"
									href={resolve('/(app)/app/trips/[id]/edit', {
										id: item.tripId
									})}
								>
									{text(item, 'tripDeliveryId')}
								</a>
							</td>
							<td class="px-5 py-4">{text(item, 'invoice')}</td>
							<td class="px-5 py-4">{formatCurrency(item.price)}</td>
							<td class="px-5 py-4">{formatLocalDateTime(item.updatedAt)}</td>
							<td class="px-5 py-4">{text(item, 'additionalInformation')}</td>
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
