<script lang="ts">
	import BuildingsBold from '@iconify-svelte/solar/buildings-bold';
	import CheckCircleBold from '@iconify-svelte/solar/check-circle-bold';
	import CloseCircleBold from '@iconify-svelte/solar/close-circle-bold';
	import RefreshBold from '@iconify-svelte/solar/refresh-bold';
	import { onDestroy } from 'svelte';
	import { Popover, SearchInput } from '$lib/custom-bit';
	import { createListCarrierNames } from '$lib/orval/generated/carriers/carriers';
	import { debounce } from '$lib/utils/debounce';
	import { m } from '$lib/paraglide/messages.js';
	import { translateCarrierType } from '$lib/utils/carrier-type';

	let {
		value = $bindable(''),
		selectedName = $bindable(''),
		onSelect,
		disabled = false
	}: {
		value?: string;
		selectedName?: string;
		onSelect?: (id: string, name: string) => void;
		disabled?: boolean;
	} = $props();
	let open = $state(false);
	let search = $state('');
	let debouncedSearch = $state('');
	const updateSearch = debounce((value: string) => (debouncedSearch = value), 300);
	onDestroy(() => updateSearch.cancel());

	const query = createListCarrierNames(() => ({ page: 1, pageSize: 50 }));
	const carriers = $derived(query.data?.status === 200 ? (query.data.data.items ?? []) : []);
	const filteredCarriers = $derived(
		carriers.filter((carrier) =>
			(carrier.name ?? '').toLowerCase().includes(debouncedSearch.toLowerCase())
		)
	);

	function selectCarrier(id?: string, name?: string) {
		if (disabled) return;
		value = id ?? '';
		selectedName = id ? (name ?? '') : '';
		if (id) onSelect?.(id, name ?? '');
		open = false;
	}
</script>

<Popover
	bind:open
	{disabled}
	side="bottom"
	align="start"
	sideOffset={8}
	triggerLabel={m['trips.new.select_carrier']()}
	triggerClass={`w-full rounded-2xl bg-transparent p-0 text-left text-foreground hover:text-foreground ${disabled ? 'cursor-not-allowed opacity-60' : ''}`}
	class="w-[min(34rem,calc(100vw-2rem))] rounded-3xl bg-card p-4 sm:p-5"
>
	{#snippet trigger()}
		<span class="flex w-full items-center gap-3 rounded-2xl bg-muted/20 p-4">
			<span class="grid size-10 shrink-0 place-items-center rounded-full bg-muted/40 text-primary">
				<BuildingsBold width="1.25rem" height="1.25rem" />
			</span>
			<span class="min-w-0 flex-1">
				<span class="block truncate font-semibold"
					>{selectedName || m['trips.new.select_carrier']()}</span
				>
				<span class="block text-xs text-muted-foreground">
					{selectedName ? m['trips.new.carrier_assigned']() : m['trips.new.carrier_choose']()}
				</span>
			</span>
			{#if selectedName}<RefreshBold
					width="1rem"
					height="1rem"
					class="text-muted-foreground"
				/>{/if}
		</span>
	{/snippet}

	<div class="space-y-4">
		<div class="flex items-center justify-between">
			<p class="text-xs font-semibold tracking-[0.15em] text-muted-foreground uppercase">
				{m['trips.new.assign_carrier']()}
			</p>
			<button
				type="button"
				aria-label={m['trips.new.close_carrier']()}
				onclick={() => (open = false)}
			>
				<CloseCircleBold width="1.1rem" height="1.1rem" class="text-muted-foreground" />
			</button>
		</div>
		<SearchInput
			bind:value={search}
			oninput={(event) => updateSearch((event.currentTarget as HTMLInputElement).value)}
			placeholder={m['trips.new.search_carriers']()}
			aria-label={m['trips.new.search_carriers']()}
		/>
		<div class="max-h-72 space-y-1 overflow-y-auto">
			{#each filteredCarriers as carrier (carrier.id)}
				<button
					type="button"
					class="flex w-full items-center gap-3 rounded-xl p-3 text-left hover:bg-muted/30"
					onclick={() => selectCarrier(carrier.id, carrier.name)}
				>
					<span class="grid size-9 place-items-center rounded-lg bg-muted/40 text-muted-foreground"
						><BuildingsBold width="1rem" height="1rem" /></span
					>
					<span class="min-w-0 flex-1 truncate text-sm font-semibold">{carrier.name}</span>
					<span class="text-xs text-muted-foreground">{translateCarrierType(carrier.type)}</span>
					{#if value === carrier.id}<CheckCircleBold
							width="1.1rem"
							height="1.1rem"
							class="text-primary"
						/>{/if}
				</button>
			{/each}
			{#if query.isPending}<p class="py-6 text-center text-sm text-muted-foreground">
					{m['trips.new.loading_carriers']()}
				</p>{:else if !filteredCarriers.length}<p
					class="py-6 text-center text-sm text-muted-foreground"
				>
					{m['trips.new.no_carriers']()}
				</p>{/if}
		</div>
	</div>
</Popover>
