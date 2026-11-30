<script lang="ts">
	import { onDestroy } from 'svelte';
	import type { Snippet } from 'svelte';
	import { Input } from '$lib/custom-bit';
	import { m } from '$lib/paraglide/messages';
	import { debounce } from '$lib/utils/debounce';

	export interface ReportFilterValues {
		searchTerm: string;
		deliveryDisplayId: string;
		tripDisplayId: string;
		invoice: string;
	}
	interface Props {
		value?: ReportFilterValues;
		ownerFilter?: Snippet;
		onchange?: (value: ReportFilterValues) => void;
	}
	let {
		value = $bindable({ searchTerm: '', deliveryDisplayId: '', tripDisplayId: '', invoice: '' }),
		ownerFilter,
		onchange
	}: Props = $props();
	let draft = $state({ ...value });
	const notify = debounce(() => onchange?.({ ...draft }), 350);
	function update() {
		value = { ...draft };
		notify();
	}
	onDestroy(() => notify.cancel());
</script>

<div class="grid gap-3 rounded-3xl bg-card p-4 sm:grid-cols-2 lg:grid-cols-5">
	<Input
		bind:value={draft.searchTerm}
		oninput={update}
		placeholder={m['dashboard.reports.search']()}
		aria-label={m['dashboard.reports.search']()}
	/>
	<Input
		bind:value={draft.deliveryDisplayId}
		oninput={update}
		placeholder={m['dashboard.reports.delivery_id']()}
		aria-label={m['dashboard.reports.delivery_id']()}
	/>
	<Input
		bind:value={draft.tripDisplayId}
		oninput={update}
		placeholder={m['dashboard.reports.trip_id']()}
		aria-label={m['dashboard.reports.trip_id']()}
	/>
	<Input
		bind:value={draft.invoice}
		oninput={update}
		placeholder={m['dashboard.reports.invoice']()}
		aria-label={m['dashboard.reports.invoice']()}
	/>
	{#if ownerFilter}{@render ownerFilter()}{/if}
</div>
