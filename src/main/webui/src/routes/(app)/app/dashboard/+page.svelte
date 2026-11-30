<script lang="ts">
	import { getContext } from 'svelte';
	import ArrowDownBold from '@iconify-svelte/solar/arrow-down-bold';
	import ArrowUpBold from '@iconify-svelte/solar/arrow-up-bold';
	import Chart2Bold from '@iconify-svelte/solar/chart-2-bold';
	import DeliveryBold from '@iconify-svelte/solar/delivery-bold';
	import MinusCircleBold from '@iconify-svelte/solar/minus-circle-bold';
	import {
		VisAxis,
		VisCrosshair,
		VisGroupedBar,
		VisTooltip,
		VisXYContainer,
		VisXYLabels
	} from '@unovis/svelte';
	import { GroupedBar } from '@unovis/ts';
	import { dashboardDateRangeKey, type DashboardDateRange } from '$lib/dashboard-date-range.svelte';
	import { m } from '$lib/paraglide/messages';
	import { translateCarrierType } from '$lib/utils/carrier-type';
	import {
		createGetDashboardEarnings,
		createGetDashboardLateDeliveries,
		createGetDashboardOverview,
		createGetDashboardTopCarriers,
		createGetDashboardTopClients
	} from '$lib/orval/generated';
	import { formatCurrency } from '$lib/utils/currency';

	type ChartDatum = {
		index: number;
		label: string;
		value: number;
		color: string;
	};

	const chartPalette = [
		'var(--chart-1)',
		'var(--chart-2)',
		'var(--chart-3)',
		'var(--chart-4)',
		'var(--chart-5)'
	];

	const range = getContext<DashboardDateRange>(dashboardDateRangeKey);
	const enabled = () => ({ query: { enabled: Boolean(range.start && range.finish) } });

	const overviewQuery = createGetDashboardOverview(
		() => ({ fromDate: range.start, toDate: range.finish }),
		enabled
	);
	const topClientsQuery = createGetDashboardTopClients(
		() => ({ fromDate: range.start, toDate: range.finish }),
		enabled
	);
	const lateDeliveriesQuery = createGetDashboardLateDeliveries(
		() => ({ fromDate: range.start, toDate: range.finish }),
		enabled
	);
	const topCarriersQuery = createGetDashboardTopCarriers(
		() => ({ fromDate: range.start, toDate: range.finish }),
		enabled
	);
	const earningsQuery = createGetDashboardEarnings(
		() => ({ fromDate: range.start, toDate: range.finish }),
		enabled
	);

	const emptyMetric = { value: 0, variancePercentage: 0 };
	const overview = $derived(
		overviewQuery.data?.status === 200
			? overviewQuery.data.data
			: {
					totalDeliveries: emptyMetric,
					completedDeliveries: emptyMetric,
					cancelledDeliveries: emptyMetric,
					tripsMade: emptyMetric
				}
	);
	const topClients = $derived(
		topClientsQuery.data?.status === 200 ? topClientsQuery.data.data : []
	);
	const lateDeliveries = $derived(
		lateDeliveriesQuery.data?.status === 200 ? lateDeliveriesQuery.data.data : []
	);
	const topCarriers = $derived(
		topCarriersQuery.data?.status === 200 ? topCarriersQuery.data.data : []
	);
	const earnings = $derived(
		earningsQuery.data?.status === 200
			? earningsQuery.data.data
			: { total: emptyMetric, repass: emptyMetric, costs: emptyMetric, profit: emptyMetric }
	);
	const isPending = $derived(
		overviewQuery.isPending ||
			topClientsQuery.isPending ||
			lateDeliveriesQuery.isPending ||
			topCarriersQuery.isPending ||
			earningsQuery.isPending
	);

	const clientChartData = $derived(
		topClients.map((item, index) => ({
			index,
			label: item.name,
			value: Number(item.deliveries),
			color: paletteColor(index)
		}))
	);
	const carrierChartData = $derived(
		topCarriers.map((item, index) => ({
			index,
			label: item.name,
			value: Number(item.deliveries),
			color: paletteColor(index)
		}))
	);
	const lateDeliveryChartData = $derived(
		lateDeliveries.map((item, index) => ({
			index,
			label: formatDate(item.date),
			value: Number(item.deliveries),
			color: paletteColor(index)
		}))
	);

	const chartX = (item: ChartDatum) => item.index;
	const chartY = (item: ChartDatum) => item.value;
	const chartColor = (item: ChartDatum) => item.color;
	const chartLabel = (item: ChartDatum) => formatNumber(item.value);

	const verticalBarLabelProps = {
		x: chartX,
		y: chartY,
		label: chartLabel,
		color: () => 'var(--foreground)',
		backgroundColor: () => 'none',
		labelFontSize: 7
	};

	function paletteColor(index: number) {
		return chartPalette[index % chartPalette.length];
	}

	function formatDate(value: string) {
		return new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short' }).format(
			new Date(`${value}T12:00:00`)
		);
	}

	function formatNumber(value: number | string) {
		return new Intl.NumberFormat('pt-BR').format(Number(value));
	}

	function formatPercentage(value: number | string) {
		return Math.abs(Number(value)).toFixed(1);
	}

	function dateString(date: Date) {
		return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
	}

	function parseDate(value: string) {
		const [year, month, day] = value.split('-').map(Number);
		return new Date(year, month - 1, day);
	}

	function shiftToPreviousPeriod() {
		if (!range.start || !range.finish) return;

		const start = parseDate(range.start);
		const finish = parseDate(range.finish);
		const periodDays = Math.round((finish.getTime() - start.getTime()) / 86400000) + 1;
		const isCalendarMonth =
			start.getDate() === 1 &&
			finish.getDate() === new Date(start.getFullYear(), start.getMonth() + 1, 0).getDate();

		if (isCalendarMonth) {
			range.start = dateString(new Date(start.getFullYear(), start.getMonth() - 1, 1));
			range.finish = dateString(new Date(start.getFullYear(), start.getMonth(), 0));
			return;
		}

		const previousFinish = new Date(start.getFullYear(), start.getMonth(), start.getDate() - 1);
		const previousStart = new Date(
			previousFinish.getFullYear(),
			previousFinish.getMonth(),
			previousFinish.getDate() - periodDays + 1
		);
		range.start = dateString(previousStart);
		range.finish = dateString(previousFinish);
	}

	function varianceTone(value: number | string) {
		const numericValue = Number(value);
		return numericValue > 0
			? 'text-primary'
			: numericValue < 0
				? 'text-destructive'
				: 'text-muted-foreground';
	}

	function varianceLabel(value: number | string) {
		const numericValue = Number(value);
		const percentage = formatPercentage(value);

		return numericValue > 0
			? m['dashboard.variance_increase']({ percentage })
			: numericValue < 0
				? m['dashboard.variance_decrease']({ percentage })
				: m['dashboard.variance']({ percentage });
	}

	function axisLabel(data: ChartDatum[], value: number) {
		return data[Math.round(value)]?.label ?? '';
	}

	function chartTooltip(datum: ChartDatum) {
		const content = document.createElement('div');
		content.className = 'flex flex-col gap-1';

		const header = document.createElement('div');
		header.className = 'flex items-center gap-2';

		const dot = document.createElement('span');
		dot.className = 'inline-block size-2.5 shrink-0 rounded-full';
		dot.style.backgroundColor = datum.color;

		const label = document.createElement('span');
		label.className = 'max-w-52 truncate text-xs font-medium text-muted-foreground';
		label.textContent = datum.label;

		header.append(dot, label);

		const value = document.createElement('span');
		value.className = 'text-sm font-semibold text-foreground';
		value.textContent = `${formatNumber(datum.value)} ${m['dashboard.deliveries']()}`;

		content.append(header, value);
		return content;
	}
</script>

{#if isPending}
	<p class="py-16 text-center text-sm text-muted-foreground">{m['dashboard.loading']()}</p>
{:else}
	<div class="w-full max-w-full min-w-0 space-y-5">
		<section class="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
			{#each [{ label: m['dashboard.total_deliveries_created'](), metric: overview.totalDeliveries }, { label: m['dashboard.completed_deliveries'](), metric: overview.completedDeliveries }, { label: m['dashboard.cancelled_deliveries'](), metric: overview.cancelledDeliveries }, { label: m['dashboard.trips_made'](), metric: overview.tripsMade }] as card (card.label)}
				<article class="rounded-3xl bg-card p-5 sm:p-6">
					<div class="flex items-start justify-between gap-4">
						<div>
							<p class="text-sm text-muted-foreground">{card.label}</p>
							<p class="mt-3 text-4xl font-semibold tracking-tight">
								{formatNumber(card.metric.value)}
							</p>
						</div>
						<div class="grid size-11 place-items-center rounded-2xl bg-primary/15 text-primary">
							<Chart2Bold width="1.35rem" />
						</div>
					</div>
					<button
						type="button"
						class={`mt-4 flex items-center gap-1.5 text-left text-xs transition-opacity hover:opacity-75 ${varianceTone(card.metric.variancePercentage)}`}
						title={m['dashboard.go_to_previous_period']()}
						aria-label={m['dashboard.go_to_previous_period']()}
						onclick={shiftToPreviousPeriod}
					>
						{#if Number(card.metric.variancePercentage) > 0}
							<ArrowUpBold width="0.95rem" aria-hidden="true" />
						{:else if Number(card.metric.variancePercentage) < 0}
							<ArrowDownBold width="0.95rem" aria-hidden="true" />
						{:else}
							<MinusCircleBold width="0.95rem" aria-hidden="true" />
						{/if}
						<span>{varianceLabel(card.metric.variancePercentage)}</span>
					</button>
				</article>
			{/each}
		</section>

		<section class="rounded-3xl bg-card p-6 sm:p-8">
			<div class="flex items-start justify-between gap-4">
				<div>
					<p class="text-sm text-muted-foreground">{m['dashboard.earnings']()}</p>
					<p class="mt-2 text-3xl font-semibold tracking-tight">
						{formatCurrency(earnings.total.value)}
					</p>
				</div>
				<div class="grid size-11 place-items-center rounded-2xl bg-primary/15 text-primary">
					<DeliveryBold width="1.35rem" />
				</div>
			</div>
			<div class="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
				{#each [{ label: m['dashboard.earnings_total'](), metric: earnings.total }, { label: m['dashboard.repass'](), metric: earnings.repass }, { label: m['dashboard.costs'](), metric: earnings.costs }, { label: m['dashboard.profit'](), metric: earnings.profit }] as card (card.label)}
					<div class="min-w-0">
						<p class="text-sm text-muted-foreground">{card.label}</p>
						<p class="mt-1 text-xl font-semibold">{formatCurrency(card.metric.value)}</p>
						<button
							type="button"
							class={`mt-2 flex items-center gap-1.5 text-left text-xs transition-opacity hover:opacity-75 ${varianceTone(card.metric.variancePercentage)}`}
							title={m['dashboard.go_to_previous_period']()}
							aria-label={m['dashboard.go_to_previous_period']()}
							onclick={shiftToPreviousPeriod}
						>
							{#if Number(card.metric.variancePercentage) > 0}
								<ArrowUpBold width="0.9rem" aria-hidden="true" />
							{:else if Number(card.metric.variancePercentage) < 0}
								<ArrowDownBold width="0.9rem" aria-hidden="true" />
							{:else}
								<MinusCircleBold width="0.9rem" aria-hidden="true" />
							{/if}
							<span>{varianceLabel(card.metric.variancePercentage)}</span>
						</button>
					</div>
				{/each}
			</div>
		</section>

		<div class="grid min-w-0 gap-5 xl:grid-cols-2">
			<section class="min-w-0 rounded-3xl bg-card p-6 sm:p-8">
				<div>
					<h2 class="text-xl font-semibold">{m['dashboard.top_clients']()}</h2>
					<p class="text-sm text-muted-foreground">
						{m['dashboard.top_clients_description']()}
					</p>
				</div>
				{#if clientChartData.length > 0}
					<div class="mt-6 w-full max-w-full min-w-0">
						<VisXYContainer
							class="max-w-full min-w-0"
							data={clientChartData}
							height={224}
							padding={{ right: 36, top: 8 }}
							ariaLabel={m['dashboard.top_clients']()}
						>
							<VisGroupedBar
								data={clientChartData}
								x={chartX}
								y={chartY}
								color={chartColor}
								orientation="vertical"
								roundedCorners={6}
								groupPadding={0.28}
								barMinHeight={4}
							/>
							<VisTooltip
								triggers={{
									[GroupedBar.selectors.bar]: (datum: ChartDatum) => chartTooltip(datum)
								}}
							/>
						</VisXYContainer>
					</div>
					<div class="mt-4 space-y-3">
						{#each topClients as client, index (client.id)}
							<div class="flex items-center justify-between gap-3 text-sm">
								<div class="flex min-w-0 items-center gap-2">
									<span
										class="size-3 shrink-0 rounded-full"
										style={`background-color: ${paletteColor(index)}`}
										aria-hidden="true"
									></span>
									<span class="truncate font-medium">{client.name}</span>
								</div>
								<strong>{formatNumber(client.deliveries)}</strong>
							</div>
						{/each}
					</div>
				{:else}
					<p class="mt-8 text-sm text-muted-foreground">{m['dashboard.no_data']()}</p>
				{/if}
			</section>

			<section class="min-w-0 rounded-3xl bg-card p-6 sm:p-8">
				<div>
					<h2 class="text-xl font-semibold">{m['dashboard.top_carriers']()}</h2>
					<p class="text-sm text-muted-foreground">
						{m['dashboard.top_carriers_description']()}
					</p>
				</div>
				{#if carrierChartData.length > 0}
					<div class="mt-6 w-full max-w-full min-w-0">
						<VisXYContainer
							class="max-w-full min-w-0"
							data={carrierChartData}
							height={224}
							padding={{ right: 36, top: 8 }}
							ariaLabel={m['dashboard.top_carriers']()}
						>
							<VisGroupedBar
								data={carrierChartData}
								x={chartX}
								y={chartY}
								color={chartColor}
								orientation="vertical"
								roundedCorners={6}
								groupPadding={0.28}
								barMinHeight={4}
							/>
							<VisTooltip
								triggers={{
									[GroupedBar.selectors.bar]: (datum: ChartDatum) => chartTooltip(datum)
								}}
							/>
						</VisXYContainer>
					</div>
					<div class="mt-4 space-y-3">
						{#each topCarriers as carrier, index (carrier.id)}
							<div class="flex items-center justify-between gap-3 text-sm">
								<div class="flex min-w-0 items-center gap-2">
									<span
										class="size-3 shrink-0 rounded-full"
										style={`background-color: ${paletteColor(index)}`}
										aria-hidden="true"
									></span>
									<span class="min-w-0 truncate font-medium">
										{carrier.name}
										<span class="ml-1 text-xs text-muted-foreground"
											>({translateCarrierType(carrier.type)})</span
										>
									</span>
								</div>
								<strong>{formatNumber(carrier.deliveries)}</strong>
							</div>
						{/each}
					</div>
				{:else}
					<p class="mt-8 text-sm text-muted-foreground">{m['dashboard.no_data']()}</p>
				{/if}
			</section>
		</div>

		<section class="min-w-0 overflow-hidden rounded-3xl bg-card p-6 sm:p-8">
			<div>
				<h2 class="text-xl font-semibold">{m['dashboard.late_deliveries']()}</h2>
				<p class="text-sm text-muted-foreground">
					{m['dashboard.late_deliveries_description']()}
				</p>
			</div>
			{#if lateDeliveryChartData.length > 0}
				<div class="mt-6 w-full max-w-full min-w-0 overflow-hidden">
					<VisXYContainer
						class="max-w-full min-w-0"
						data={lateDeliveryChartData}
						height={264}
						padding={{ top: 20 }}
						ariaLabel={m['dashboard.late_deliveries']()}
					>
						<VisGroupedBar
							data={lateDeliveryChartData}
							x={chartX}
							y={chartY}
							color={chartColor}
							roundedCorners={6}
							groupPadding={0.28}
							barMinHeight={3}
						/>
						<VisXYLabels
							{...verticalBarLabelProps}
							clusterBackgroundColor="none"
							clusterLabel={() => ''}
						/>
						<VisAxis
							type="x"
							numTicks={6}
							tickFormat={(value: number) => axisLabel(lateDeliveryChartData, value)}
							gridLine={false}
							domainLine={false}
						/>
						<VisAxis
							type="y"
							label={m['dashboard.deliveries']()}
							numTicks={4}
							tickFormat={(value: number) => formatNumber(value)}
						/>
						<VisCrosshair
							x={chartX}
							y={chartY}
							template={(datum: ChartDatum) => chartTooltip(datum)}
						/>
						<VisTooltip />
					</VisXYContainer>
				</div>
			{:else}
				<p class="mt-8 text-sm text-muted-foreground">{m['dashboard.no_late_deliveries']()}</p>
			{/if}
		</section>
	</div>
{/if}
