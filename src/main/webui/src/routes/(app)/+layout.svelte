<script lang="ts">
	import { signOut } from '$lib/auth/session';
	import { browser } from '$app/environment';
	import {
		Sidebar,
		SidebarContent,
		SidebarFooter,
		SidebarGroup,
		SidebarHeader,
		SidebarItem
	} from '$lib/custom-bit';
	import { Button, Popover, SearchInput } from '$lib/custom-bit';
	import ChartBold from '@iconify-svelte/solar/chart-bold';
	import UsersGroupRoundedBold from '@iconify-svelte/solar/users-group-rounded-bold';
	import DeliveryBold from '@iconify-svelte/solar/delivery-bold';
	import BuildingsBold from '@iconify-svelte/solar/buildings-bold';
	import RouteBold from '@iconify-svelte/solar/route-bold';
	import AddCircleBold from '@iconify-svelte/solar/add-circle-bold';
	import SettingsBold from '@iconify-svelte/solar/settings-bold';
	import CardBold from '@iconify-svelte/solar/card-bold';
	import Logout2Bold from '@iconify-svelte/solar/logout-2-bold';
	import { resolve } from '$app/paths';
	import { onDestroy } from 'svelte';
	import { m } from '$lib/paraglide/messages';
	import { debounce } from '$lib/utils/debounce';
	import { goto } from '$app/navigation';
	import UserAvatar from '$lib/components/images/UserAvatar.svelte';
	import { initialsOf } from '$lib/components/images/image-files';
	import { createSearchOperations } from '$lib/orval/generated/index.js';
	import { setContext } from 'svelte';
	import {
		operationsViewModeKey,
		type OperationsViewModeState
	} from '$lib/operations-view-mode.svelte';

	let { children, data } = $props();

	let sidebarOpen = $state(data.sidebarOpen);
	let operationsViewMode = $state<OperationsViewModeState>({ mode: data.operationsViewMode });
	setContext(operationsViewModeKey, operationsViewMode);
	let globalSearch = $state('');
	let searchTerm = $state('');
	const updateSearch = debounce((value: string) => (searchTerm = value.trim()), 300);
	onDestroy(() => updateSearch.cancel());
	const searchQuery = createSearchOperations(
		() => ({ searchTerm }),
		() => ({ query: { enabled: searchTerm.length >= 2 } })
	);

	function clearSearch() {
		globalSearch = '';
		searchTerm = '';
		updateSearch.cancel();
	}

	function persistSidebarOpen(value: boolean) {
		sidebarOpen = value;
		if (browser) {
			document.cookie = `sidebar_open=${value ? 'true' : 'false'}; path=/; max-age=31536000; samesite=lax`;
		}
	}

	const userName = $derived(data.user?.uniqueName || m['profile_menu.account']());

	async function logout() {
		await signOut();
		await goto(resolve('/'), { invalidateAll: true });
	}
</script>

<div class="flex min-h-dvh">
	<Sidebar title="Next" class="md:sticky md:top-0" open={sidebarOpen} onToggle={persistSidebarOpen}>
		<SidebarHeader>
			<div class="flex min-w-0 items-center gap-2.5">
				<span
					class="grid size-8 shrink-0 place-items-center overflow-hidden rounded-xs border border-border bg-background text-sm font-semibold text-foreground"
				>
					{#if data.organization.logoUrl}
						<img
							src={data.organization.logoUrl}
							alt={data.organization.name}
							class="h-full w-full object-contain"
						/>
					{:else}
						{initialsOf(data.organization.name)}
					{/if}
				</span>
			</div>
		</SidebarHeader>
		<SidebarContent>
			<SidebarItem href={resolve('/app/dashboard')} title={m['navigation.dashboard']()} matchNested>
				{#snippet icon()}
					<ChartBold height="1.2rem" />
				{/snippet}
			</SidebarItem>

			<SidebarGroup
				title={m['navigation.trips_deliveries']()}
				groupPath={['app/trips', 'app/deliveries']}
			>
				{#snippet groupIcon()}
					<RouteBold height="1.2rem" />
				{/snippet}

				<SidebarItem
					href={resolve('/app/deliveries')}
					title={m['deliveries.list.title']()}
					matchNested
				>
					{#snippet icon()}
						<DeliveryBold height="1.2rem" />
					{/snippet}
				</SidebarItem>

				<SidebarItem href={resolve('/app/trips')} title={m['trips.list.title']()} matchNested>
					{#snippet icon()}
						<RouteBold height="1.2rem" />
					{/snippet}
				</SidebarItem>
			</SidebarGroup>

			<SidebarGroup
				title={m['navigation.clients_carriers']()}
				groupPath={['app/clients', 'app/carriers']}
			>
				{#snippet groupIcon()}
					<UsersGroupRoundedBold height="1.2rem" />
				{/snippet}

				<SidebarItem href={resolve('/app/clients')} title={m['clients.title']()} matchNested>
					{#snippet icon()}
						<UsersGroupRoundedBold height="1.2rem" />
					{/snippet}
				</SidebarItem>

				<SidebarItem href={resolve('/app/carriers')} title={m['carriers.title']()} matchNested>
					{#snippet icon()}
						<BuildingsBold height="1.2rem" />
					{/snippet}
				</SidebarItem>
			</SidebarGroup>

			<SidebarGroup title={m['navigation.financial']()} groupPath={['app/financial']}>
				{#snippet groupIcon()}
					<CardBold height="1.2rem" />
				{/snippet}

				<SidebarItem
					href={resolve('/app/financial/costs')}
					title={m['financial.costs.title']()}
					matchNested
				>
					{#snippet icon()}
						<CardBold height="1.2rem" />
					{/snippet}
				</SidebarItem>
			</SidebarGroup>
		</SidebarContent>
		<SidebarFooter>
			<Popover
				side="top"
				align="start"
				triggerLabel={m['profile_menu.open']()}
				triggerClass="w-auto sm:w-full"
			>
				{#snippet trigger()}
					<span
						class="flex w-auto items-center gap-3 rounded-2xl p-2 text-left hover:bg-muted/50 sm:w-full"
					>
						<UserAvatar name={userName} class="size-9 text-xs" />
						<span class="hidden min-w-0 flex-1 sm:block"
							><span class="block truncate text-sm font-semibold text-foreground">{userName}</span
							><span class="block truncate text-xs text-muted-foreground"
								>{m['profile_menu.account']()}</span
							></span
						>
					</span>
				{/snippet}
				{#snippet children()}
					<div class="space-y-1 p-2">
						<a
							href={resolve('/settings/preferences')}
							class="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-foreground hover:bg-muted"
							><SettingsBold width="1.1rem" />{m['profile_menu.settings']()}</a
						>
						<button
							type="button"
							class="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-destructive hover:bg-destructive/10"
							onclick={logout}><Logout2Bold width="1.1rem" />{m['profile_menu.logout']()}</button
						>
					</div>
				{/snippet}
			</Popover>
		</SidebarFooter>
	</Sidebar>

	<div class="flex min-h-dvh w-full min-w-0 flex-col">
		<header
			class="sticky top-0 z-40 flex h-20 items-center gap-3 bg-background/70 px-4 backdrop-blur-xl md:left-68"
		>
			<div class="relative min-w-0 flex-1">
				<SearchInput
					bind:value={globalSearch}
					oninput={() => updateSearch(globalSearch)}
					placeholder={m['navigation.search']()}
					aria-label={m['navigation.search']()}
					class="bg-background/40"
				/>
				{#if searchTerm.length >= 2 && searchQuery.data?.status === 200}
					<div
						class="absolute top-full right-0 left-0 z-50 mt-2 max-h-96 overflow-y-auto rounded-2xl bg-card p-2 shadow-xl ring-1 ring-border"
					>
						{#if searchQuery.data.data.deliveries.length === 0 && searchQuery.data.data.trips.length === 0}
							<p class="p-3 text-sm text-muted-foreground">{m['navigation.search_empty']()}</p>
						{:else}
							{#each searchQuery.data.data.deliveries as delivery (delivery.id)}
								<a
									href={resolve(`/app/deliveries/${delivery.id}`)}
									onclick={clearSearch}
									class="block rounded-xl p-3 hover:bg-muted/40"
								>
									<p class="text-sm font-semibold">
										E-{delivery.displayId} · {delivery.clientName}
									</p>
									<p class="text-xs text-muted-foreground">
										{delivery.collectPoint} → {delivery.deliveryPoint}
									</p>
								</a>
							{/each}
							{#each searchQuery.data.data.trips as trip (trip.id)}
								<a
									href={resolve(`/app/trips/${trip.id}/inprogress`)}
									onclick={clearSearch}
									class="block rounded-xl p-3 hover:bg-muted/40"
								>
									<p class="text-sm font-semibold">V-{trip.displayId} · {trip.carrierName}</p>
									<p class="text-xs text-muted-foreground">
										{trip.deliveriesCount}
										{m['trips.list.deliveries']()}
									</p>
								</a>
							{/each}
						{/if}
					</div>
				{/if}
			</div>
			<a href={resolve('/app/deliveries/new')} class="shrink-0">
				<Button class="gap-2 whitespace-nowrap">
					<AddCircleBold width="1.1rem" height="1.1rem" />
					<span class="hidden sm:inline">{m['deliveries.list.register']()}</span>
				</Button>
			</a>
		</header>
		<main class="mb-20 flex min-w-0 flex-1 flex-col px-4 pb-4 md:mb-0 md:px-6">
			{@render children()}
		</main>
	</div>
</div>
