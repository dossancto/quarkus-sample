<script lang="ts">
	import ArrowRightUpBold from '@iconify-svelte/solar/arrow-right-up-bold';
	import { resolve } from '$app/paths';
	import { m } from '$lib/paraglide/messages';

	const reports = {
		internal: {
			title: 'dashboard.reports.internal.title',
			description: 'dashboard.reports.internal.description',
			href: '/app/dashboard/reports/internal-deliveries'
		},
		external: {
			title: 'dashboard.reports.external.title',
			description: 'dashboard.reports.external.description',
			href: '/app/dashboard/reports/external-deliveries'
		},
		client: {
			title: 'dashboard.reports.client.title',
			description: 'dashboard.reports.client.description',
			href: '/app/dashboard/reports/deliveries-per-client'
		}
	} as const;
</script>

<div class="grid gap-5 md:grid-cols-3">
	{#each Object.values(reports) as report}
		<a
			href={resolve(report.href)}
			class="group rounded-3xl bg-card p-6 transition-colors hover:bg-muted/50"
			><div class="flex items-start justify-between gap-4">
				<div>
					<h2 class="text-xl font-semibold">{m[report.title]()}</h2>
					<p class="mt-2 text-sm leading-6 text-muted-foreground">{m[report.description]()}</p>
				</div>
				<ArrowRightUpBold
					class="text-primary transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
					width="1.3rem"
				/>
			</div>
			<span class="mt-8 inline-block text-sm font-medium text-primary"
				>{m['dashboard.reports.open']()}</span
			></a
		>
	{/each}
</div>
