<script lang="ts">
	import { getContext } from 'svelte';
	import { resolve } from '$app/paths';
	import ReportDownloads from '$lib/components/ReportDownloads.svelte';
	import ReportPagination from '$lib/components/ReportPagination.svelte';
	import ReportFilters, { type ReportFilterValues } from '$lib/components/ReportFilters.svelte';
	import { dashboardDateRangeKey, type DashboardDateRange } from '$lib/dashboard-date-range.svelte';
	import { m } from '$lib/paraglide/messages';
	import { formatCurrency, formatLocalDateTime } from '$lib/utils';
	import { debounce } from '$lib/utils/debounce';
	import {
		createGetApiSummariesInternalDeliveriesSummary,
		getGetApiSummariesInternalDeliveriesSummaryCsvUrl,
		getGetApiSummariesInternalDeliveriesSummaryPdfUrl
	} from '$lib/orval/generated/list-internal-delivery-summary-action-endpoint/list-internal-delivery-summary-action-endpoint';

	const range = getContext<DashboardDateRange>(dashboardDateRangeKey);
	let filters = $state<ReportFilterValues>({
		searchTerm: '',
		deliveryDisplayId: '',
		tripDisplayId: '',
		invoice: ''
	});
	let page = $state(1);
	let applied = $state({
		searchTerm: '',
		deliveryDisplayId: '',
		tripDisplayId: '',
		invoice: '',
		start: range.start,
		finish: range.finish
	});
	const apply = debounce(() => {
		applied = { ...filters, start: range.start, finish: range.finish };
		page = 1;
	}, 350);
	$effect(() => {
		filters.searchTerm;
		filters.deliveryDisplayId;
		filters.tripDisplayId;
		filters.invoice;
		range.start;
		range.finish;
		apply();
	});
	const params = $derived({
		searchTerm: applied.searchTerm || undefined,
		fromDate: applied.start,
		toDate: applied.finish,
		deliveryDisplayId: applied.deliveryDisplayId || undefined,
		tripDisplayId: applied.tripDisplayId || undefined,
		invoice: applied.invoice || undefined,
		page,
		pageSize: 50
	});
	const query = createGetApiSummariesInternalDeliveriesSummary(
		() => params,
		() => ({ query: { enabled: Boolean(applied.start && applied.finish) } })
	);
	const items = $derived(query.data?.status === 200 ? (query.data.data.items.items ?? []) : []);
	const totals = $derived(query.data?.status === 200 ? query.data.data.totals : null);
	const totalProfit = $derived(
		totals ? Number(totals.totalPrice) - Number(totals.totalRepass) : null
	);
	const totalProfitPercentage = $derived(
		totals && Number(totals.totalPrice) > 0
			? ((totalProfit ?? 0) / Number(totals.totalPrice)) * 100
			: totals
				? 0
				: null
	);
	const totalPages = $derived(
		Math.max(
			1,
			Number(query.data?.status === 200 ? (query.data.data.items.details?.totalIPages ?? 1) : 1)
		)
	);
	function text(item: string | number | undefined | null) {
		return String(item ?? '—');
	}
	const csvUrl = $derived(getGetApiSummariesInternalDeliveriesSummaryCsvUrl(params));
	const pdfUrl = $derived(getGetApiSummariesInternalDeliveriesSummaryPdfUrl(params));
</script>

<section class="space-y-5">
	<div class="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
		<div>
			<h2 class="text-2xl font-semibold">{m['dashboard.reports.internal.title']()}</h2>
			<p class="mt-1 text-sm text-muted-foreground">
				{m['dashboard.reports.internal.description']()}
			</p>
		</div>
		<ReportDownloads {csvUrl} {pdfUrl} />
	</div>
	<ReportFilters bind:value={filters} onchange={(value) => (filters = value)} />
	<section class="rounded-3xl bg-card p-5 sm:p-6" aria-labelledby="internal-deliveries-summary">
		<h3 id="internal-deliveries-summary" class="text-lg font-semibold">
			{m['dashboard.reports.internal.summary_title']()}
		</h3>
		<div class="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
			<div class="rounded-2xl bg-background/40 p-4">
				<p class="text-sm text-muted-foreground">
					{m['dashboard.reports.internal.total_deliveries']()}
				</p>
				<p class="mt-1 text-2xl font-semibold">
					{totals ? text(totals.totalDeliveries) : '—'}
				</p>
			</div>
			<div class="rounded-2xl bg-background/40 p-4">
				<p class="text-sm text-muted-foreground">
					{m['dashboard.reports.internal.total_price']()}
				</p>
				<p class="mt-1 text-2xl font-semibold">
					{totals ? formatCurrency(totals.totalPrice) : '—'}
				</p>
			</div>
			<div class="rounded-2xl bg-background/40 p-4">
				<p class="text-sm text-muted-foreground">
					{m['dashboard.reports.internal.total_repass']()}
				</p>
				<p class="mt-1 text-2xl font-semibold">
					{totals ? formatCurrency(totals.totalRepass) : '—'}
				</p>
			</div>
			<div class="rounded-2xl bg-background/40 p-4">
				<div class="flex items-end justify-between gap-3">
					<div>
						<p class="text-sm text-muted-foreground">
							{m['dashboard.reports.internal.total_profit']()}
						</p>
						<p class="mt-1 text-2xl font-semibold">
							{totalProfit === null ? '—' : formatCurrency(totalProfit)}
						</p>
					</div>
					<span
						class={`shrink-0 text-sm font-semibold ${(totalProfitPercentage ?? 0) < 10 ? 'text-destructive' : 'text-emerald-400'}`}
					>
						{totalProfitPercentage === null ? '—' : `${totalProfitPercentage.toFixed(1)}%`}
					</span>
				</div>
			</div>
		</div>
	</section>
	<div class="overflow-x-auto rounded-3xl bg-card">
		<table class="w-full min-w-[60rem] text-left text-sm">
			<thead class="border-b border-border text-xs text-muted-foreground uppercase">
				<tr>
					<th class="px-5 py-4">{m['dashboard.reports.columns.delivery']()}</th>
					<th class="px-5 py-4">{m['dashboard.reports.columns.trip']()}</th>
					<th class="px-5 py-4">{m['dashboard.reports.columns.client']()}</th>
					<th class="px-5 py-4">{m['dashboard.reports.columns.carrier']()}</th>
					<th class="px-5 py-4">{m['dashboard.reports.columns.description']()}</th>
					<th class="px-5 py-4">{m['dashboard.reports.columns.collect_point']()}</th>
					<th class="px-5 py-4">{m['dashboard.reports.columns.delivery_point']()}</th>
					<th class="px-5 py-4">{m['dashboard.reports.columns.vehicle']()}</th>
					<th class="px-5 py-4">{m['dashboard.reports.columns.invoice']()}</th>
					<th class="px-5 py-4">{m['dashboard.reports.columns.price']()}</th>
					<th class="px-5 py-4">{m['dashboard.reports.columns.repass']()}</th>
					<th class="px-5 py-4">{m['dashboard.reports.columns.created_at']()}</th>
					<th class="px-5 py-4">{m['dashboard.reports.columns.finished_at']()}</th>
					<th class="px-5 py-4">{m['dashboard.reports.columns.observations']()}</th>
				</tr>
			</thead>
			<tbody class="divide-y divide-border">
				{#each items as item}
					<tr class="hover:bg-muted/30">
						<td class="px-5 py-4">
							<a
								class="font-medium text-primary hover:underline"
								href={resolve(`/app/deliveries/${item.deliveryId}`)}
							>
								{text(String(item.deliveryDisplayId))}
							</a>
						</td>
						<td class="py-4a px-5 text-primary hover:underline">
							<a
								href={resolve('/(app)/app/trips/[id]/edit', {
									id: item.tripId
								})}
							>
								{text(String(item.tripDeliveryId))}
							</a>
						</td>
						<td class="px-5 py-4">{text(item.clientNane)}</td>
						<td class="px-5 py-4">{text(item.carrierName)}</td>
						<td class="px-5 py-4">{text(item.deliveryDescription)}</td>
						<td class="px-5 py-4">{text(item.deliveryCollectPoint)}</td>
						<td class="px-5 py-4">{text(item.deliveryDeliveryPoint)}</td>
						<td class="px-5 py-4">{text(item.fleetDetail)}</td>
						<td class="px-5 py-4">{text(item.invoice)}</td>
						<td class="px-5 py-4">{formatCurrency(item.price)}</td>
						<td class="px-5 py-4">{formatCurrency(item.priceRepass)}</td>
						<td class="px-5 py-4">{formatLocalDateTime(item.createdAt)}</td>
						<td class="px-5 py-4">{formatLocalDateTime(item.finishedAt)}</td>
						<td class="px-5 py-4">{text(item.notes)}</td>
					</tr>
				{/each}
			</tbody>
		</table>
		{#if query.isPending}<p class="px-6 py-12 text-center text-sm text-muted-foreground">
				{m['dashboard.loading']()}
			</p>{:else if items.length === 0}<p
				class="px-6 py-12 text-center text-sm text-muted-foreground"
			>
				{m['dashboard.reports.empty']()}
			</p>{/if}
	</div>
	<ReportPagination {page} {totalPages} onchange={(nextPage) => (page = nextPage)} />
</section>
