<script lang="ts">
	import CheckCircleBold from '@iconify-svelte/solar/check-circle-bold';
	import CloseCircleBold from '@iconify-svelte/solar/close-circle-bold';
	import RefreshBold from '@iconify-svelte/solar/refresh-bold';
	import DeliveryBold from '@iconify-svelte/solar/delivery-bold';
	import { onDestroy } from 'svelte';
	import { Popover, SearchInput } from '$lib/custom-bit';
	import { createGetApiCarriersCarrierIdFleets } from '$lib/orval/generated/fleets/fleets';
	import { debounce } from '$lib/utils/debounce';
	import { m } from '$lib/paraglide/messages.js';

	let {
		carrierId = '',
		value = $bindable<string | null>(''),
		selectedName = $bindable(''),
		onSelect,
		disabled = false
	}: {
		carrierId?: string;
		value?: string | null;
		selectedName?: string;
		onSelect?: (id: string, name: string) => void;
		disabled?: boolean;
	} = $props();
	let open = $state(false);
	let search = $state('');
	let debouncedSearch = $state('');
	const updateSearch = debounce((next: string) => (debouncedSearch = next), 300);
	onDestroy(() => updateSearch.cancel());

	const query = createGetApiCarriersCarrierIdFleets(
		() => carrierId,
		() => ({ page: 1, pageSize: 50 })
	);
	const fleets = $derived(query.data?.status === 200 ? (query.data.data.items ?? []) : []);
	const filteredFleets = $derived(
		fleets.filter((fleet) =>
			`${fleet.description ?? ''} ${fleet.carNumber ?? ''}`
				.toLowerCase()
				.includes(debouncedSearch.toLowerCase())
		)
	);

	function selectFleet(id?: string, name?: string) {
		if (disabled) return;
		value = id ?? null;
		selectedName = id ? (name ?? '') : '';
		if (id) onSelect?.(id, name ?? '');
		open = false;
	}
</script>

<Popover
	bind:open
	{disabled}
	side="bottom"
	align="end"
	sideOffset={8}
	triggerLabel={m['trips.new.select_fleet']()}
	triggerClass={`w-full rounded-2xl bg-transparent p-0 text-left text-foreground hover:text-foreground ${disabled ? 'cursor-not-allowed opacity-60' : ''}`}
	class="w-[min(34rem,calc(100vw-2rem))] rounded-3xl bg-card p-4 sm:p-5"
>
	{#snippet trigger()}
		<span class="flex w-full items-center gap-3 rounded-2xl bg-muted/20 p-4">
			<span class="grid size-10 shrink-0 place-items-center rounded-full bg-muted/40 text-primary"
				><DeliveryBold width="1.25rem" height="1.25rem" /></span
			>
			<span class="min-w-0 flex-1"
				><span class="block truncate font-semibold"
					>{selectedName ||
						(carrierId
							? m['trips.new.select_fleet']()
							: m['trips.new.select_carrier_first']())}</span
				><span class="block text-xs text-muted-foreground"
					>{carrierId
						? m['trips.new.fleet_assignment']()
						: m['trips.new.fleet_after_carrier']()}</span
				></span
			>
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
				{m['trips.new.assign_fleet']()}
			</p>
			<button type="button" aria-label={m['trips.new.close_fleet']()} onclick={() => (open = false)}
				><CloseCircleBold width="1.1rem" height="1.1rem" class="text-muted-foreground" /></button
			>
		</div>
		{#if !carrierId}
			<p class="rounded-2xl bg-muted/20 p-4 text-sm text-muted-foreground">
				{m['trips.new.select_carrier_first']()}
			</p>
		{:else}
			<SearchInput
				bind:value={search}
				oninput={(event) => updateSearch((event.currentTarget as HTMLInputElement).value)}
				placeholder={m['trips.new.search_fleet']()}
				aria-label={m['trips.new.search_fleet']()}
			/>
			<div class="max-h-72 space-y-1 overflow-y-auto">
				{#each filteredFleets as fleet (fleet.id)}
					<button
						type="button"
						class="flex w-full items-center gap-3 rounded-xl p-3 text-left hover:bg-muted/30"
						onclick={() => selectFleet(fleet.id, fleet.description ?? fleet.carNumber)}
						><span
							class="grid size-9 place-items-center rounded-lg bg-muted/40 text-muted-foreground"
							><DeliveryBold width="1rem" height="1rem" /></span
						><span class="min-w-0 flex-1"
							><span class="block truncate text-sm font-semibold"
								>{fleet.description || m['trips.new.fleet_vehicle']()}</span
							><span class="block text-xs text-muted-foreground"
								>{fleet.carNumber || m['trips.new.plate_missing']()}</span
							></span
						>{#if value === fleet.id}<CheckCircleBold
								width="1.1rem"
								height="1.1rem"
								class="text-primary"
							/>{/if}</button
					>
				{/each}
				{#if query.isPending}<p class="py-6 text-center text-sm text-muted-foreground">
						{m['trips.new.loading_fleet']()}
					</p>{:else if !filteredFleets.length}<p
						class="rounded-2xl bg-muted/20 p-4 text-center text-sm text-muted-foreground"
					>
						{m['trips.new.fleet_empty']()}
					</p>{/if}
			</div>
		{/if}
	</div>
</Popover>
