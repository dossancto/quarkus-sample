<script lang="ts">
	import { setContext } from 'svelte';
	import BroomBold from '@iconify-svelte/solar/broom-bold';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { Button, DateRangePicker } from '$lib/custom-bit';
	import { dashboardDateRangeKey } from '$lib/dashboard-date-range.svelte';
	import { m } from '$lib/paraglide/messages';

	let { children } = $props();

	function dateString(date: Date) {
		return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
	}

	const now = new Date();
	const defaultDateRange = {
		start: dateString(new Date(now.getFullYear(), now.getMonth(), 1)),
		finish: dateString(new Date(now.getFullYear(), now.getMonth() + 1, 0))
	};
	let dateRange = $state({ ...defaultDateRange });
	setContext(dashboardDateRangeKey, dateRange);

	const isReports = $derived(page.url.pathname.includes('/reports'));
	const hasDateRangeChanges = $derived(
		dateRange.start !== defaultDateRange.start || dateRange.finish !== defaultDateRange.finish
	);

	function resetDateRange() {
		dateRange.start = defaultDateRange.start;
		dateRange.finish = defaultDateRange.finish;
	}
</script>

<svelte:head
	><title>{isReports ? m['dashboard.reports.title']() : m['dashboard.title']()}</title></svelte:head
>

<main class="min-h-full space-y-6 text-foreground">
	<header class="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
		<div>
			<p class="text-sm font-medium text-primary">{m['dashboard.eyebrow']()}</p>
			<h1 class="mt-2 text-4xl font-semibold tracking-tight sm:text-5xl">
				{isReports ? m['dashboard.reports.title']() : m['dashboard.title']()}
			</h1>
			<p class="mt-2 max-w-2xl text-sm text-muted-foreground">
				{isReports ? m['dashboard.reports.description']() : m['dashboard.description']()}
			</p>
		</div>
		<div class="flex w-full items-center gap-2 sm:w-80">
			<Button
				variant="ghost"
				size="sm"
				type="button"
				class="shrink-0 rounded-2xl px-0"
				title={m['dashboard.reset_date_range']()}
				aria-label={m['dashboard.reset_date_range']()}
				disabled={!hasDateRangeChanges}
				onclick={resetDateRange}
			>
				<BroomBold
					width="1.35rem"
					class={hasDateRangeChanges ? 'text-primary' : ''}
					aria-hidden="true"
				/>
			</Button>

			<DateRangePicker
				class="min-w-0 flex-1"
				bind:start={dateRange.start}
				bind:finish={dateRange.finish}
			/>
		</div>
	</header>

	<nav
		class="flex gap-1 overflow-x-auto border-b border-border"
		aria-label={m['dashboard.navigation']()}
	>
		<a
			href={resolve('/app/dashboard')}
			class={`shrink-0 border-b-2 px-4 py-2 text-sm font-medium transition-colors ${!isReports ? 'border-primary text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
		>
			{m['dashboard.tabs.dashboard']()}
		</a>
		<a
			href={resolve('/app/dashboard/reports')}
			class={`shrink-0 border-b-2 px-4 py-2 text-sm font-medium transition-colors ${isReports ? 'border-primary text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
		>
			{m['dashboard.tabs.reports']()}
		</a>
	</nav>

	{@render children()}
</main>
