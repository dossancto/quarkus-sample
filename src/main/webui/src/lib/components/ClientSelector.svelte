<script lang="ts">
	import Buildings2Bold from '@iconify-svelte/solar/buildings-2-bold';
	import CheckCircleBold from '@iconify-svelte/solar/check-circle-bold';
	import CloseCircleBold from '@iconify-svelte/solar/close-circle-bold';
	import RefreshBold from '@iconify-svelte/solar/refresh-bold';
	import ShieldCheckBold from '@iconify-svelte/solar/shield-check-bold';
	import { Popover, SearchInput } from '$lib/custom-bit';
	import { createListClientNamesInfinite } from '$lib/orval/generated/clients/clients';
	import { m } from '$lib/paraglide/messages.js';

	let {
		value = $bindable(''),
		selectedName = $bindable('')
	}: { value?: string; selectedName?: string } = $props();
	let open = $state(false);
	let search = $state('');

	const query = createListClientNamesInfinite(
		() => ({ page: 1, pageSize: 50 }),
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
	const clients = $derived(
		query.data?.pages.flatMap((page) => (page.status === 200 ? (page.data.items ?? []) : [])) ?? []
	);
	const filteredClients = $derived(
		clients.filter((client) => (client.name ?? '').toLowerCase().includes(search.toLowerCase()))
	);
	const selectedClient = $derived(clients.find((client) => client.id === value));

	function selectClient(id?: string, name?: string) {
		value = id ?? '';
		selectedName = id ? (name ?? '') : '';
		open = false;
	}
</script>

{#snippet clientPopover()}
	<div class="space-y-4 p-1">
		<div class="flex items-center justify-between gap-3">
			<p class="text-[0.6rem] font-semibold tracking-[0.15em] text-muted-foreground uppercase">
				{m['client_selector.assign']()}
			</p>
			<button
				type="button"
				class="text-muted-foreground transition-colors hover:text-foreground"
				aria-label={m['client_selector.close']()}
				onclick={() => (open = false)}><CloseCircleBold width="1.1rem" height="1.1rem" /></button
			>
		</div>
		<SearchInput
			bind:value={search}
			placeholder={m['client_selector.search_placeholder']()}
			aria-label={m['client_selector.search_placeholder']()}
		/>
		<div class="max-h-72 space-y-1 overflow-y-auto pr-1">
			{#each filteredClients as client (client.id)}<button
					type="button"
					class={`flex w-full items-center gap-3 rounded-xl p-3 text-left transition-colors hover:bg-muted/30 ${value === client.id ? 'bg-muted/30' : ''}`}
					onclick={() => selectClient(client.id, client.name)}
					><span
						class="grid size-9 shrink-0 place-items-center rounded-lg bg-muted/40 text-muted-foreground"
						><Buildings2Bold width="1rem" height="1rem" /></span
					><span class="min-w-0 flex-1"
						><span class="block truncate text-sm font-semibold">{client.name}</span><span
							class="block truncate text-xs text-muted-foreground"
							>{m['client_selector.document']()} {client.document}</span
						></span
					>{#if value === client.id}<CheckCircleBold
							width="1.1rem"
							height="1.1rem"
							class="shrink-0 text-primary"
						/>{/if}</button
				>{/each}
			{#if query.isPending}<p class="py-6 text-center text-sm text-muted-foreground">
					{m['client_selector.loading']()}
				</p>{:else if !filteredClients.length}<p
					class="py-6 text-center text-sm text-muted-foreground"
				>
					{m['client_selector.empty']()}
				</p>{/if}
		</div>
	</div>
{/snippet}

<div class="space-y-4">
	{#if selectedClient}
		<div class="flex items-center gap-4 rounded-2xl bg-muted/20 p-4">
			<span
				class="grid size-11 shrink-0 place-items-center rounded-xl bg-muted/40 text-muted-foreground"
				><Buildings2Bold width="1.25rem" height="1.25rem" /></span
			>
			<div class="min-w-0 flex-1">
				<p class="flex items-center gap-2 truncate text-sm font-semibold">
					{selectedClient.name}<CheckCircleBold width="1rem" height="1rem" class="text-primary" />
				</p>
				<p class="truncate text-xs text-muted-foreground">
					{m['client_selector.document']()}
					{selectedClient.document}
				</p>
			</div>
			<Popover bind:open triggerLabel={m['client_selector.change']()} triggerClass="rounded-full">
				{#snippet trigger()}<span
						class="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-muted-foreground hover:bg-muted"
						><RefreshBold width="1rem" />{m['client_selector.change']()}</span
					>{/snippet}
				{#snippet children()}{@render clientPopover()}{/snippet}
			</Popover>
		</div>
	{:else}
		<Popover bind:open triggerLabel={m['client_selector.select']()} triggerClass="w-full">
			{#snippet trigger()}<span
					class="flex h-11 w-full items-center justify-between rounded-full border border-primary px-5 py-2 text-base font-medium text-primary"
					>{m['client_selector.select']()}</span
				>{/snippet}
			{#snippet children()}{@render clientPopover()}{/snippet}
		</Popover>
	{/if}
</div>
