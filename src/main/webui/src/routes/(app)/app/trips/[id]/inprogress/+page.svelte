<script lang="ts">
	import ArrowLeftBold from '@iconify-svelte/solar/arrow-left-bold';
	import CheckCircleBold from '@iconify-svelte/solar/check-circle-bold';
	import CloseCircleBold from '@iconify-svelte/solar/close-circle-bold';
	import DeliveryBold from '@iconify-svelte/solar/delivery-bold';
	import PlayCircleBold from '@iconify-svelte/solar/play-circle-bold';
	import BoxBold from '@iconify-svelte/solar/box-bold';
	import SnowflakeIcon from '@iconify-svelte/solar/snowflake-broken';
	import { resolve } from '$app/paths';
	import { goto } from '$app/navigation';
	import { Button } from '$lib/custom-bit';
	import ExportPdfButton from '$lib/components/ExportPdfButton.svelte';
	import CancellationReasonDialog from '$lib/components/Cancellation/CancellationReasonDialog.svelte';
	import type { CancellationReasonForm } from '$lib/components/Cancellation/cancellation-reason.scheme';
	import {
		createGetApiTripsTripId,
		createMarkTripAsCancelled,
		createPatchApiTripsTripIdDeliveriesDeliveryId,
		createPatchApiTripsTripIdMarkAsCompleted,
		createPatchApiTripsTripIdMarkAsInProgress
	} from '$lib/orval/generated/trips/trips';
	import { DeliveryStatus, TripStatus } from '$lib/orval/generated/retV1.schemas';
	import { m } from '$lib/paraglide/messages';
	import type { PageData } from './$types';
	import { translateDeliveryStatus, translateTripStatus } from '../../_utils/status-translations';
	import DeliveryDetailsDrawer from '../../_components/DeliveryDetailsDrawer.svelte';

	let { data }: { data: PageData } = $props();
	let error = $state('');
	let changingId = $state('');
	let changingTrip = $state(false);
	let detailsOpen = $state(false);
	let cancelDialogOpen = $state(false);
	let selectedDelivery = $state<(typeof data.initialDeliveries)[number] | null>(null);

	const startMutation = createPatchApiTripsTripIdMarkAsInProgress();
	const completeMutation = createPatchApiTripsTripIdMarkAsCompleted();
	const cancelMutation = createMarkTripAsCancelled();
	const deliveryMutation = createPatchApiTripsTripIdDeliveriesDeliveryId();
	const tripQuery = createGetApiTripsTripId(
		() => data.tripId,
		() => ({ page: 1, pageSize: 100, deliveryStatuses: [] }),
		() => ({ query: { enabled: false } })
	);
	const currentStatus = $derived(
		tripQuery.data?.status === 200 ? tripQuery.data.data.status : data.status
	);
	const deliveries = $derived(
		tripQuery.data?.status === 200
			? (tripQuery.data.data.deliveries?.items ?? [])
			: data.initialDeliveries
	);
	const totalValue = $derived(
		Number(tripQuery.data?.status === 200 ? tripQuery.data.data.totalPrice : (data.totalPrice ?? 0))
	);
	const repass = $derived(
		Number(
			tripQuery.data?.status === 200 ? tripQuery.data.data.carrierRepass : (data.carrierRepass ?? 0)
		)
	);
	const profit = $derived(totalValue - repass);
	const margin = $derived(totalValue > 0 ? (profit / totalValue) * 100 : 0);
	const carrierName = $derived(
		tripQuery.data?.status === 200 ? tripQuery.data.data.carrierName : data.carrierName
	);
	const fleetDescription = $derived(
		tripQuery.data?.status === 200 ? tripQuery.data.data.fleetDescription : data.fleetDescription
	);
	const fleetCarNumber = $derived(
		tripQuery.data?.status === 200 ? tripQuery.data.data.fleetCarNumber : data.fleetCarNumber
	);

	function openDeliveryDetails(delivery: (typeof data.initialDeliveries)[number]) {
		selectedDelivery = delivery;
		detailsOpen = true;
	}

	function handleDeliveryKeydown(
		event: KeyboardEvent,
		delivery: (typeof data.initialDeliveries)[number]
	) {
		if (event.key !== 'Enter' && event.key !== ' ') return;
		event.preventDefault();
		openDeliveryDetails(delivery);
	}

	const activeDeliveries = $derived(
		deliveries.filter((delivery) => delivery.status !== DeliveryStatus.Completed)
	);
	const completedDeliveries = $derived(
		deliveries.filter((delivery) => delivery.status === DeliveryStatus.Completed)
	);

	async function refreshTrip() {
		await tripQuery.refetch();
	}

	async function changeDelivery(deliveryId: string, status: 'Pending' | 'Completed') {
		changingId = deliveryId;
		error = '';
		try {
			const response = await deliveryMutation.mutateAsync({
				tripId: data.tripId,
				deliveryId,
				data: { status }
			});
			if (response.status === 204) await refreshTrip();
			else error = m['trips.status.error']();
		} catch {
			error = m['trips.status.error']();
		} finally {
			changingId = '';
		}
	}

	async function changeTrip(action: 'start' | 'complete') {
		changingTrip = true;
		error = '';
		try {
			const response =
				action === 'start'
					? await startMutation.mutateAsync({ tripId: data.tripId })
					: await completeMutation.mutateAsync({ tripId: data.tripId });
			if (response.status === 204) {
				await refreshTrip();
				await goto(
					action === 'start'
						? resolve(`/app/trips/${data.tripId}/inprogress`)
						: resolve('/app/trips')
				);
			} else error = m['trips.status.error']();
		} catch {
			error = m['trips.status.error']();
		} finally {
			changingTrip = false;
		}
	}

	async function cancelTrip(payload: CancellationReasonForm) {
		changingTrip = true;
		error = '';
		try {
			const response = await cancelMutation.mutateAsync({
				tripId: data.tripId,
				data: {
					deliveriesToComplete: completedDeliveries.map((delivery) => delivery.id ?? ''),
					reason: payload.reason,
					editMessage: payload.note
				}
			});
			if (response.status === 204) {
				await refreshTrip();
				await goto(resolve('/app/trips'));
				return;
			}
			error = m['trips.status.error']();
		} catch {
			error = m['trips.status.error']();
		} finally {
			changingTrip = false;
			cancelDialogOpen = false;
		}
	}

	function formatPrice(value: number) {
		return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
	}
</script>

<svelte:head>
	<title>{m['trips.inprogress.title']()} · V-{data.displayId}</title>
</svelte:head>

<main
	class="w-full max-w-full min-w-0 overflow-x-clip bg-background px-4 py-8 text-foreground sm:px-6 lg:px-10"
>
	<header class="mb-8 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
		<div class="space-y-3">
			<a
				href={resolve('/app/trips')}
				class="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
			>
				<ArrowLeftBold height="1.2rem" />{m['trips.details.back']()}
			</a>
			<h1 class="text-4xl font-semibold tracking-tight break-words sm:text-5xl">
				{m['trips.inprogress.title']()} · V-{data.displayId}
			</h1>
			<p class="max-w-2xl text-sm text-muted-foreground">{m['trips.inprogress.description']()}</p>
		</div>
		<ExportPdfButton href={`/api/api/trips/${data.tripId}/pdf`} />
	</header>

	<div
		class="grid w-full min-w-0 gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] 2xl:grid-cols-[minmax(0,1fr)_40rem]"
	>
		<section class="min-w-0 rounded-3xl bg-card p-5 sm:p-8">
			<header class="flex items-center justify-between gap-4">
				<div class="flex items-center gap-3">
					<DeliveryBold class="text-primary" width="1.2rem" height="1.2rem" />
					<div>
						<h2 class="text-xl font-semibold">{m['trips.inprogress.deliveries']()}</h2>
						<p class="text-sm text-muted-foreground">{m['trips.inprogress.delivery_hint']()}</p>
					</div>
				</div>
				<span class="rounded-full bg-muted/40 px-3 py-1 text-sm">
					{activeDeliveries.length}
					{m['trips.inprogress.active']()}
				</span>
			</header>
			<div class="mt-6 space-y-3">
				{#each deliveries as delivery (delivery.id)}
					<div
						class="cursor-pointer rounded-2xl bg-muted/20 p-4 transition-colors hover:bg-muted/40"
						role="button"
						tabindex="0"
						onclick={() => openDeliveryDetails(delivery)}
						onkeydown={(event) => handleDeliveryKeydown(event, delivery)}
					>
						<div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
							<div class="min-w-0">
								<p class="flex gap-4 font-semibold">
									E-{(delivery.id ?? '').slice(0, 8)} · {delivery.clientName}

									<span>
										{#if delivery.trunkType === 'Dry'}
											<BoxBold width="1.2rem" height="1.2rem" />
										{:else}
											<SnowflakeIcon width="1.2rem" height="1.2rem" />
										{/if}
									</span>
								</p>
								<p class="mt-1 truncate text-sm text-muted-foreground">
									{delivery.collectPoint} → {delivery.deliveryPoint}
								</p>
								<p class="mt-2 text-xs font-medium text-primary">
									{translateDeliveryStatus(delivery.status)}
								</p>
							</div>
							{#if currentStatus === TripStatus.InProgress && delivery.status !== DeliveryStatus.Completed && delivery.status !== DeliveryStatus.Pending}
								<div class="grid gap-2 sm:flex sm:gap-4">
									<Button
										class="w-full sm:w-auto"
										disabled={changingId === delivery.id}
										onclick={(event) => {
											event.stopPropagation();
											changeDelivery(delivery.id ?? '', DeliveryStatus.Completed);
										}}
									>
										<CheckCircleBold height="1.2rem" />
										{m['trips.status.delivered']()}
									</Button>
									<Button
										class="w-full sm:w-auto"
										variant="warning"
										disabled={changingId === delivery.id}
										onclick={(event) => {
											event.stopPropagation();
											changeDelivery(delivery.id ?? '', DeliveryStatus.Pending);
										}}
									>
										<CloseCircleBold height="1.2rem" />
										{m['trips.status.cancelled']()}
									</Button>
								</div>
							{/if}
						</div>
					</div>
				{/each}
			</div>
		</section>
		<aside
			class="w-full min-w-0 space-y-6 lg:sticky lg:top-24 lg:max-h-[calc(100dvh-6rem)] lg:self-start lg:overflow-y-auto"
		>
			<div class="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
				{#if currentStatus === TripStatus.Pending}
					<Button
						class="w-full sm:w-auto"
						disabled={changingTrip}
						onclick={() => changeTrip('start')}
					>
						<PlayCircleBold height="1.2rem" />{m['trips.status.start']()}
					</Button>
					<Button
						class="w-full sm:w-auto"
						variant="destructive"
						disabled={changingTrip}
						onclick={() => (cancelDialogOpen = true)}
					>
						{m['trips.status.cancel']()}
					</Button>
				{:else if currentStatus === TripStatus.InProgress}
					<Button
						class="w-full sm:w-auto"
						disabled={changingTrip}
						onclick={() => changeTrip('complete')}
					>
						<CheckCircleBold height="1.2rem" />
						{m['trips.status.complete']()}
					</Button>
					<Button
						class="w-full sm:w-auto"
						variant="destructive"
						disabled={changingTrip}
						onclick={() => (cancelDialogOpen = true)}
					>
						{m['trips.status.cancel']()}
					</Button>
				{/if}
			</div>
			<section class="rounded-3xl bg-card p-6">
				<p class="text-sm text-muted-foreground">{m['trips.details.status']()}</p>
				<p class="mt-2 text-2xl font-semibold">{translateTripStatus(currentStatus)}</p>
				<div class="mt-5 space-y-3 text-sm">
					<div>
						<p class="text-muted-foreground">{m['trips.details.carrier']()}</p>
						<p class="font-semibold">{carrierName}</p>
					</div>
					<div>
						<p class="text-muted-foreground">{m['trips.details.fleet']()}</p>
						<p class="font-semibold">{fleetDescription ?? m['trips.details.fleet_unassigned']()}</p>
						{#if fleetCarNumber}<p class="text-muted-foreground">{fleetCarNumber}</p>{/if}
					</div>
				</div>
			</section>
			<section class="rounded-3xl bg-card p-6">
				<h2 class="text-lg font-semibold">{m['trips.details.financials']()}</h2>
				<div class="mt-5 space-y-4 text-sm">
					<div class="flex justify-between gap-4">
						<span class="text-muted-foreground">{m['trips.new.total_value']()}</span><strong
							>{formatPrice(totalValue)}</strong
						>
					</div>
					<div class="flex justify-between gap-4">
						<span class="text-muted-foreground">{m['trips.new.repass']()}</span><strong
							>{formatPrice(repass)}</strong
						>
					</div>
					<div class="flex justify-between gap-4">
						<span class="text-muted-foreground">{m['trips.new.profit']()}</span><strong
							class="text-emerald-400">{formatPrice(profit)}</strong
						>
					</div>
					<div class="flex justify-between gap-4">
						<span class="text-muted-foreground">{m['trips.new.margin']()}</span><strong
							class="text-primary">{margin.toFixed(1)}%</strong
						>
					</div>
				</div>
			</section>
			{#if error}
				<p class="text-sm text-destructive" role="alert">
					{error}
				</p>
			{/if}
		</aside>
	</div>
</main>

<DeliveryDetailsDrawer bind:open={detailsOpen} delivery={selectedDelivery} />

<CancellationReasonDialog
	bind:open={cancelDialogOpen}
	title={m['trips.status.cancel']()}
	pending={changingTrip}
	onconfirm={cancelTrip}
/>
