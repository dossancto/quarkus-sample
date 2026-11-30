<script lang="ts">
	import ArrowLeftBold from '@iconify-svelte/solar/arrow-left-bold';
	import BoxBold from '@iconify-svelte/solar/box-bold';
	import CheckCircleBold from '@iconify-svelte/solar/check-circle-bold';
	import DeliveryBold from '@iconify-svelte/solar/delivery-bold';
	import InfoCircleBold from '@iconify-svelte/solar/info-circle-bold';
	import RouteBold from '@iconify-svelte/solar/route-bold';
	import ScaleBold from '@iconify-svelte/solar/scale-bold';
	import SendSquareBold from '@iconify-svelte/solar/send-square-bold';
	import WalletMoneyBold from '@iconify-svelte/solar/wallet-money-bold';
	import SnowflakeIcon from '@iconify-svelte/solar/snowflake-broken';
	import { resolve } from '$app/paths';
	import { goto } from '$app/navigation';
	import { onDestroy } from 'svelte';
	import { superForm } from 'sveltekit-superforms/client';
	import { valibotClient } from 'sveltekit-superforms/adapters';
	import { Button, CurrencyInput, InfiniteScroll, SearchInput } from '$lib/custom-bit';
	import CarrierSelector from '$lib/components/CarrierSelector.svelte';
	import FleetSelector from '$lib/components/FleetSelector.svelte';
	import { createGetApiDeliveriesInfinite } from '$lib/orval/generated/deliveries/deliveries';
	import { createPostApiTrips } from '$lib/orval/generated/trips/trips';
	import { DeliveryStatus, TripRouteType } from '$lib/orval/generated/retV1.schemas';
	import { m } from '$lib/paraglide/messages';
	import { debounce } from '$lib/utils/debounce';
	import type { PageData } from './$types';
	import { createTripSchema } from './_schemes/create-trip.scheme';

	let { data }: { data: PageData } = $props();
	let searchInput = $state('');
	let searchTerm = $state('');
	let carrierName = $state('');
	let fleetName = $state('');
	let error = $state('');
	const updateSearch = debounce((value: string) => (searchTerm = value), 350);
	onDestroy(() => updateSearch.cancel());

	const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
	const mutation = createPostApiTrips();

	const { form, errors, submitting, enhance } = superForm(data.form, {
		dataType: 'json',
		validators: valibotClient(createTripSchema),
		onSubmit: async ({ cancel }) => {
			cancel();
			error = '';
			const payload = structuredClone($form);
			try {
				const response = await mutation.mutateAsync({
					data: {
						deliveryIds: payload.deliveryIds,
						carrier: { id: payload.carrierId, repass: payload.repass, fleetId: payload.fleetId },
						routeType: payload.routeType
					}
				});
				if (response.status === 201) await goto(resolve('/app/trips'));
				else error = m['trips.new.error']();
			} catch {
				error = m['trips.new.error']();
			}
		}
	});

	const deliveriesQuery = createGetApiDeliveriesInfinite(
		() => ({
			statuses: [DeliveryStatus.Pending],
			page: 1,
			pageSize: 10,
			searchTerm: searchTerm || undefined
		}),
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
	const deliveries = $derived(
		deliveriesQuery.data?.pages.flatMap((page) =>
			page.status === 200 ? (page.data.items ?? []) : []
		) ?? []
	);
	const selectedDeliveries = $derived(
		deliveries.filter((delivery) => $form.deliveryIds.includes(delivery.id ?? ''))
	);
	const totalTripValue = $derived(
		selectedDeliveries.reduce((sum, delivery) => sum + Number(delivery.price ?? 0), 0)
	);
	const estimatedProfit = $derived(totalTripValue - ($form.repass || 0));
	const margin = $derived(totalTripValue > 0 ? (estimatedProfit / totalTripValue) * 100 : 0);

	function toggleDelivery(id?: string) {
		if (!id) return;
		$form.deliveryIds = $form.deliveryIds.includes(id)
			? $form.deliveryIds.filter((deliveryId) => deliveryId !== id)
			: [...$form.deliveryIds, id];
	}

	function setCarrier(id: string, name: string) {
		$form.carrierId = id;
		$form.fleetId = null;
		carrierName = name;
		fleetName = '';
	}

	function formatPrice(value: number) {
		return currency.format(value);
	}
</script>

<svelte:head><title>{m['trips.new.title']()}</title></svelte:head>

<main
	class="w-full max-w-full min-w-0 overflow-x-clip bg-background px-4 py-8 text-foreground sm:px-6 lg:px-10"
>
	<header class="mb-8 flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
		<div class="space-y-3">
			<a
				href={resolve('/app/trips')}
				class="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
			>
				<ArrowLeftBold width="1rem" height="1rem" />{m['trips.new.back']()}
			</a>
			<h1 class="text-4xl font-semibold tracking-tight sm:text-5xl">{m['trips.new.title']()}</h1>
			<p class="max-w-xl text-sm text-muted-foreground">{m['trips.new.description']()}</p>
		</div>
	</header>

	<form
		id="create-trip-form"
		method="post"
		action="?/createTrip"
		use:enhance
		class="grid w-full min-w-0 gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(20rem,0.8fr)]"
	>
		<div class="min-w-0 space-y-6">
			<section class="min-w-0 overflow-hidden rounded-3xl bg-card p-6 sm:p-8">
				<header class="flex flex-wrap items-start justify-between gap-4">
					<div class="flex min-w-0 items-start gap-3">
						<RouteBold width="1.4rem" height="1.4rem" class="text-primary" />
						<div class="min-w-0">
							<h2 class="text-xl font-semibold">{m['trips.new.route_title']()}</h2>
							<p class="text-sm break-words text-muted-foreground">
								{m['trips.new.route_description']()}
							</p>
						</div>
					</div>
					<span
						class="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold tracking-widest text-primary uppercase"
					>
						{m['trips.new.automated']()}
					</span>
				</header>
				<div class="mt-6 grid gap-3 sm:grid-cols-2">
					<button
						type="button"
						class={`min-w-0 rounded-2xl p-5 text-left ${$form.routeType === TripRouteType.Fastest ? 'bg-primary/10 ring-1 ring-primary' : 'bg-muted/20'}`}
						onclick={() => ($form.routeType = TripRouteType.Fastest)}
					>
						<p class="font-semibold">⚡ {m['trips.new.fastest']()}</p>
						<p class="mt-2 text-sm break-words text-muted-foreground">
							{m['trips.new.fastest_description']()}
						</p>
					</button>
					<button
						type="button"
						class={`min-w-0 rounded-2xl p-5 text-left ${$form.routeType === TripRouteType.Cheapest ? 'bg-primary/10 ring-1 ring-primary' : 'bg-muted/20'}`}
						onclick={() => ($form.routeType = TripRouteType.Cheapest)}
					>
						<p class="font-semibold">💰 {m['trips.new.cheapest']()}</p>
						<p class="mt-2 text-sm break-words text-muted-foreground">
							{m['trips.new.cheapest_description']()}
						</p>
					</button>
				</div>
			</section>

			<section class="min-w-0 overflow-hidden rounded-3xl bg-card p-6 sm:p-8">
				<header class="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
					<div class="min-w-0">
						<div class="flex items-center gap-3">
							<BoxBold width="1.4rem" height="1.4rem" class="text-primary" />
							<h2 class="text-xl font-semibold">{m['trips.new.link_title']()}</h2>
						</div>
						<p class="mt-1 text-sm break-words text-muted-foreground">
							{m['trips.new.link_description']()}
						</p>
					</div>
					<span class="rounded-full bg-muted/40 px-3 py-1 text-xs text-muted-foreground">
						{selectedDeliveries.length}
						{m['trips.new.selected_deliveries']()}
					</span>
				</header>
				<div
					class="mt-4 flex items-start gap-3 rounded-2xl bg-background/40 p-3 text-sm text-muted-foreground"
				>
					<InfoCircleBold width="1.1rem" height="1.1rem" class="mt-0.5 shrink-0 text-primary" />
					<p>{m['trips.new.selected_info']()}</p>
				</div>
				<SearchInput
					bind:value={searchInput}
					oninput={(event) => updateSearch((event.currentTarget as HTMLInputElement).value)}
					placeholder={m['trips.new.search_deliveries']()}
					aria-label={m['trips.new.search_deliveries']()}
					class="mt-4"
				/>
				<div class="mt-4 space-y-3 p-4 pr-1">
					{#each deliveries as delivery (delivery.id)}
						<button
							type="button"
							class={`w-full rounded-2xl p-4 text-left ${$form.deliveryIds.includes(delivery.id ?? '') ? 'bg-primary/10 ring-1 ring-primary' : 'bg-muted/20'}`}
							onclick={() => toggleDelivery(delivery.id)}
						>
							<div class="flex items-start gap-3">
								<span
									class={`mt-1 grid size-5 shrink-0 place-items-center rounded-md ${$form.deliveryIds.includes(delivery.id ?? '') ? 'bg-primary text-primary-foreground' : 'bg-muted/60'}`}
								>
									{#if $form.deliveryIds.includes(delivery.id ?? '')}
										<CheckCircleBold width="0.9rem" height="0.9rem" />
									{/if}
								</span>
								<span class="min-w-0 flex-1">
									<span class="flex min-w-0 flex-wrap items-center justify-between gap-2">
										<span class="min-w-0 font-semibold break-words text-primary">
											E-{delivery.displayId ?? '—'} · {delivery.clientName}
										</span>
										<strong class="shrink-0">
											{formatPrice(Number(delivery.price ?? 0))}
										</strong>
									</span>
									<span
										class="mt-2 flex min-w-0 flex-wrap items-center gap-2 text-sm text-muted-foreground"
									>
										<span class="min-w-0 truncate">
											{delivery.collectPoint}
										</span>
										<span> → </span>
										<span class="min-w-0 truncate">{delivery.deliveryPoint} </span>
									</span>
									<span class="mt-3 flex items-center gap-3 text-xs text-muted-foreground">
										{#if delivery.trunkType === 'Dry'}
											<BoxBold width="1.2rem" height="1.2rem" />
										{:else}
											<SnowflakeIcon width="1.2rem" height="1.2rem" />
										{/if}

										<span class="flex items-center gap-1">
											<ScaleBold width="0.9rem" height="0.9rem" />
											{Number(delivery.units?.unitCount ?? 0)}
											{m['deliveries.list.units']()}
										</span>
										<span>{delivery.distance} km</span>
									</span>
								</span>
							</div>
						</button>
					{/each}
					{#if deliveriesQuery.isPending}
						<p class="py-8 text-center text-sm text-muted-foreground">
							{m['trips.new.loading']()}
						</p>
					{:else if !deliveries.length}
						<p class="py-8 text-center text-sm text-muted-foreground">
							{m['trips.new.empty']()}
						</p>
					{/if}
					<InfiniteScroll
						hasMore={deliveriesQuery.hasNextPage}
						hasItems={deliveries.length > 0}
						isLoading={deliveriesQuery.isPending}
						isLoadingMore={deliveriesQuery.isFetchingNextPage}
						isError={deliveriesQuery.isError}
						loadItems={() => deliveriesQuery.fetchNextPage()}
						notMoreItemsLabel={m['trips.new.no_more']()}
						loadingItemsLabel={m['trips.new.loading']()}
						loadingMoreItemsLabel={m['trips.new.loading_more']()}
						failedToLoadItemsLabel={m['trips.new.error']()}
					/>
				</div>
				{#if $errors.deliveryIds}
					<p class="mt-2 text-sm text-destructive">
						{$errors.deliveryIds[0]}
					</p>
				{/if}
			</section>
		</div>
		<aside
			class="w-full min-w-0 space-y-6 xl:sticky xl:top-24 xl:max-h-[calc(100dvh-6rem)] xl:self-start xl:overflow-y-auto"
		>
			<div class="hidden flex-col gap-3 sm:flex-row xl:flex">
				<a href={resolve('/app/trips')}>
					<Button type="button" variant="ghost" class="w-full sm:w-auto">
						{m['trips.new.discard']()}
					</Button>
				</a>
				<Button
					type="submit"
					form="create-trip-form"
					disabled={$submitting || mutation.isPending}
					class="hidden w-full gap-2 sm:flex sm:w-auto"
				>
					<SendSquareBold width="1.1rem" height="1.1rem" />
					{mutation.isPending ? m['trips.new.creating']() : m['trips.new.create']()}
				</Button>
			</div>

			<section class="min-w-0 overflow-y-auto rounded-3xl bg-card p-6 sm:p-8">
				<header class="flex min-w-0 items-start gap-3">
					<DeliveryBold width="1.4rem" height="1.4rem" class="text-primary" />
					<div class="min-w-0">
						<h2 class="text-xl font-semibold">{m['trips.new.carrier_title']()}</h2>
						<p class="text-sm break-words text-muted-foreground">
							{m['trips.new.carrier_description']()}
						</p>
					</div>
				</header>
				<div class="mt-6 space-y-4">
					<CarrierSelector
						bind:value={$form.carrierId}
						bind:selectedName={carrierName}
						onSelect={setCarrier}
					/>
					{#if $errors.carrierId}
						<p class="text-sm text-destructive">
							{$errors.carrierId[0]}
						</p>
					{/if}
					<div>
						<p class="mb-2 text-sm font-medium">{m['trips.new.fleet_title']()}</p>
						<FleetSelector
							carrierId={$form.carrierId || ''}
							bind:value={$form.fleetId}
							bind:selectedName={fleetName}
						/>
					</div>
					<label class="block text-sm font-medium">
						{m['trips.new.repass']()}
						<CurrencyInput
							value={$form.repass}
							onValueChange={(value) => ($form.repass = value ?? 0)}
							currencySymbol="R$"
							class="mt-2 h-auto border-0 border-b bg-transparent py-0 pl-8! text-3xl! font-semibold"
							placeholder="0,00"
						/>
					</label>
					{#if $errors.repass}
						<p class="text-sm text-destructive">
							{$errors.repass[0]}
						</p>
					{/if}
				</div>
				<div
					class="mt-4 flex items-start gap-3 rounded-2xl bg-background/40 p-3 text-sm text-muted-foreground"
				>
					<InfoCircleBold width="1.1rem" height="1.1rem" class="mt-0.5 shrink-0 text-primary" />
					<p>{m['trips.new.selected_info']()}</p>
				</div>
			</section>
			<section class="min-w-0 overflow-hidden rounded-3xl bg-card p-6 sm:p-8">
				<header class="flex items-center gap-3">
					<WalletMoneyBold width="1.4rem" height="1.4rem" class="text-primary" />
					<h2 class="text-xl font-semibold">{m['trips.new.total_value']()}</h2>
				</header>
				<div class="mt-6 space-y-4">
					<div class="flex items-end justify-between">
						<span class="text-sm text-muted-foreground">{m['trips.new.total_value']()}</span><strong
							class="text-3xl"
						>
							{formatPrice(totalTripValue)}
						</strong>
					</div>
					<div class="flex items-center justify-between text-sm">
						<span class="text-muted-foreground">
							{m['trips.new.profit']()}
						</span>
						<span class="font-semibold text-emerald-400">
							{formatPrice(estimatedProfit)}
						</span>
					</div>
					<div class="flex items-center justify-between text-sm">
						<span class="text-muted-foreground">
							{m['trips.new.margin']()}
						</span>
						<span class="font-semibold text-primary">
							{margin.toFixed(1)}%
						</span>
					</div>
				</div>
			</section>

			<div class="xl:hidden">
				<Button
					type="submit"
					form="create-trip-form"
					disabled={$submitting || mutation.isPending}
					class="w-full gap-2"
				>
					<SendSquareBold width="1.1rem" height="1.1rem" />
					{mutation.isPending ? m['trips.new.creating']() : m['trips.new.create']()}
				</Button>
			</div>

			{#if error}
				<p class="text-sm text-destructive" role="alert">
					{error}
				</p>
			{/if}
		</aside>
	</form>
</main>
