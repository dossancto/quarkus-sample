<script lang="ts">
	import AltArrowLeftBold from '@iconify-svelte/solar/alt-arrow-left-bold';
	import BoxBold from '@iconify-svelte/solar/box-bold';
	import ClipboardListBold from '@iconify-svelte/solar/clipboard-list-bold';
	import Radar2Bold from '@iconify-svelte/solar/radar-2-bold';
	import Routing2Bold from '@iconify-svelte/solar/routing-2-bold';
	import ScaleBold from '@iconify-svelte/solar/scale-bold';
	import Widget2Bold from '@iconify-svelte/solar/widget-2-bold';
	import EyeBold from '@iconify-svelte/solar/eye-bold';
	import CheckCircleBold from '@iconify-svelte/solar/check-circle-bold';
	import CloseCircleBold from '@iconify-svelte/solar/close-circle-bold';
	import ExportPdfButton from '$lib/components/ExportPdfButton.svelte';
	import { resolve } from '$app/paths';
	import { goto, invalidateAll } from '$app/navigation';
	import { superForm } from 'sveltekit-superforms/client';
	import { valibotClient } from 'sveltekit-superforms/adapters';
	import type { PageData } from './$types';
	import type { CreateDeliveryForm } from './_schemes/edit-delivery.scheme';
	import { createDeliverySchema } from './_schemes/edit-delivery.scheme';
	import {
		Button,
		CurrencyInput,
		CopyButton,
		Dialog,
		Field,
		Input,
		Textarea
	} from '$lib/custom-bit';
	import FleetTrunkTypePicker from '$lib/components/FleetTrunkTypePicker.svelte';
	import CancellationReasonDialog from '$lib/components/Cancellation/CancellationReasonDialog.svelte';
	import type { CancellationReasonForm } from '$lib/components/Cancellation/cancellation-reason.scheme';
	import DeliveryDetailsDrawer from '../../trips/_components/DeliveryDetailsDrawer.svelte';
	import {
		createApproveDelivery,
		createCancelDelivery,
		createPutApiDeliveriesDeliveryId
	} from '$lib/orval/generated/deliveries/deliveries';
	import { CancellationReason, DeliveryStatus } from '$lib/orval/generated/retV1.schemas';
	import { m } from '$lib/paraglide/messages';

	let { data }: { data: PageData } = $props();
	let error = $state('');
	let cancelDialogOpen = $state(false);
	let approveDialogOpen = $state(false);
	let detailsOpen = $state(false);

	const mutation = createPutApiDeliveriesDeliveryId();
	const cancelMutation = createCancelDelivery();
	const approveMutation = createApproveDelivery();
	const editable = data.editable;
	const priceEditable = data.priceEditable;

	const { form, errors, submitting, enhance } = superForm(data.form, {
		dataType: 'json',
		validators: valibotClient(createDeliverySchema),
		onSubmit: async ({ cancel }) => {
			cancel();
			error = '';

			const payload = structuredClone($form);
			const response = await submitDelivery(payload);
			if (response === 'success') {
				await goto(resolve('/app/deliveries'));
			}
		}
	});

	const parsedUnitCount = $derived($form.unitCount || 0);
	const payloadUnitsLabel = $derived(
		$form.unitCount
			? `${parsedUnitCount} ${parsedUnitCount === 1 ? m['deliveries.new.unit']() : m['deliveries.new.units']()}`
			: m['deliveries.new.not_defined']()
	);

	function statusLabel(status: DeliveryStatus) {
		switch (status) {
			case DeliveryStatus.Quote:
				return m['deliveries.status.Quote']();
			case DeliveryStatus.ClientApproved:
				return m['deliveries.status.ClientApproved']();
			case DeliveryStatus.Assigned:
				return m['deliveries.list.assigned']();
			case DeliveryStatus.InProgress:
				return m['deliveries.list.transit']();
			case DeliveryStatus.Completed:
				return m['deliveries.status.Completed']();
			case DeliveryStatus.Cancelled:
				return m['deliveries.status.Cancelled']();
			default:
				return m['deliveries.list.pending']();
		}
	}

	function cancellationReasonLabel(reason: CancellationReason) {
		switch (reason) {
			case CancellationReason.ClientCancelled:
				return m['enums.cancellation_reason.client_cancelled']();
			case CancellationReason.ClientUnavailable:
				return m['enums.cancellation_reason.client_unavailable']();
			case CancellationReason.ClientAddressIncorrect:
				return m['enums.cancellation_reason.client_address_incorrect']();
			case CancellationReason.CarrierUnavailable:
				return m['enums.cancellation_reason.carrier_unavailable']();
			case CancellationReason.VehicleBreakdown:
				return m['enums.cancellation_reason.vehicle_breakdown']();
			case CancellationReason.WeatherConditions:
				return m['enums.cancellation_reason.weather_conditions']();
			default:
				return m['enums.cancellation_reason.other']();
		}
	}

	async function approveDelivery() {
		error = '';
		try {
			const response = await approveMutation.mutateAsync({ deliveryId: data.deliveryId });
			if (response.status === 204) {
				await invalidateAll();
				return;
			}
			error = m['deliveries.details.approve_error']();
		} catch {
			error = m['deliveries.details.approve_error']();
		}
	}

	async function cancelDelivery(payload: CancellationReasonForm) {
		error = '';
		try {
			const response = await cancelMutation.mutateAsync({
				deliveryId: data.deliveryId,
				data: { reason: payload.reason, note: payload.note }
			});
			if (response.status === 204) {
				await goto(resolve('/app/deliveries'));
				return;
			}
			error = m['deliveries.details.cancel_error']();
		} catch {
			error = m['deliveries.details.cancel_error']();
		}
		cancelDialogOpen = false;
	}

	async function submitDelivery(payload: CreateDeliveryForm) {
		try {
			const response = await mutation.mutateAsync({
				deliveryId: data.deliveryId,
				data: {
					collectPoint: payload.collectPoint.trim(),
					deliveryPoint: payload.deliveryPoint.trim(),
					distance: payload.distance,
					price: payload.price ?? 0,
					units: {
						unitCount: payload.unitCount,
						grossWeight: payload.grossWeight,
						totalVolume: payload.totalVolume,
						maxLength: 0
					},
					trunkType: payload.trunkType,
					description: payload.description.trim(),
					additionalInformation: payload.additionalInformation.trim() || null,
					invoice: payload.invoice.trim() || null
				}
			});

			if (response.status === 204) {
				return 'success' as const;
			}
		} catch {
			error = m['deliveries.new.error']();
		}

		return 'error' as const;
	}
</script>

<svelte:head>
	<title>{m['deliveries.details.title']()}</title>
</svelte:head>

<main class="w-full max-w-full min-w-0 overflow-x-clip bg-background py-8 text-foreground">
	<header class="mb-10 flex flex-col gap-6 xl:flex-row xl:items-start xl:justify-between">
		<div class="space-y-3">
			<a
				href={resolve('/app/deliveries')}
				class="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
			>
				<AltArrowLeftBold width="1rem" height="1rem" />
				{m['deliveries.details.back']()}
			</a>
			<h1 class="text-4xl font-semibold tracking-tight sm:text-5xl">
				{m['deliveries.details.title']()}
			</h1>
			<p class="max-w-xl text-sm text-muted-foreground">{m['deliveries.details.description']()}</p>
		</div>
		<div class="flex flex-wrap gap-3">
			{#if data.canApprove}
				<Button type="button" onclick={() => (approveDialogOpen = true)}>
					<CheckCircleBold width="1.2rem" height="1.2rem" />
					{m['deliveries.details.approve']()}
				</Button>
			{/if}
			<div
				class="inline-flex items-center gap-1 rounded-xl bg-secondary px-3 py-1 text-secondary-foreground"
			>
				<CopyButton
					value={resolve('/(no-layout)/deliveries/external/[externalDeliveryLinkId]', {
						externalDeliveryLinkId: data.externalDeliveryLinkId
					})}
					label={m['deliveries.details.copy_link']()}
					copiedLabel={m['deliveries.details.copy_link_success']()}
				/>
			</div>
			<Button type="button" variant="secondary" onclick={() => (detailsOpen = true)}>
				<EyeBold width="1.2rem" height="1.2rem" />
				{m['deliveries.details.view_details']()}
			</Button>
			<ExportPdfButton href={`/api/api/deliveries/${data.deliveryId}/pdf`} />
		</div>
	</header>

	<form
		id="update-delivery-form"
		method="post"
		action="?/updateDelivery"
		use:enhance
		class="grid w-full min-w-0 gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]"
	>
		<div class="min-w-0 space-y-6">
			<section class="rounded-3xl bg-muted/20 p-6 sm:p-8">
				<header class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
					<div class="flex gap-4">
						<div>
							<h2 class="text-xl font-semibold">{m['deliveries.new.client_title']()}</h2>
							<p class="text-sm text-muted-foreground">
								{m['deliveries.new.client_description']()}
							</p>
						</div>
					</div>
					<span
						class="self-start rounded-full bg-muted/40 px-3 py-1 text-xs font-semibold text-muted-foreground uppercase"
					>
						{m['deliveries.new.required']()}
					</span>
				</header>

				<div class="mt-6">
					<div class="rounded-2xl bg-background/40 p-4">
						<p class="font-semibold">{data.clientName}</p>
						<p class="text-xs text-muted-foreground">{m['deliveries.details.client_fixed']()}</p>
					</div>
					{#if $errors.clientId}
						<p class="mt-2 text-sm text-destructive">
							{$errors.clientId[0]}
						</p>
					{/if}
				</div>
			</section>

			<section class="rounded-3xl bg-muted/20 p-6 sm:p-8">
				<header class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
					<div class="flex gap-4">
						<div>
							<h2 class="text-xl font-semibold">{m['deliveries.new.route_title']()}</h2>
							<p class="text-sm text-muted-foreground">{m['deliveries.new.route_description']()}</p>
						</div>
					</div>
					<span
						class="self-start rounded-full bg-muted/40 px-3 py-1 text-xs font-semibold text-muted-foreground uppercase"
					>
						{m['deliveries.new.calculated']()}
					</span>
				</header>

				<div class="mt-6 grid gap-3 md:grid-cols-2">
					<label class="block rounded-2xl p-4">
						<span class="flex items-center justify-between gap-3">
							<span
								class="flex items-center gap-2 text-xs font-semibold text-muted-foreground uppercase"
							>
								<span class="size-1.5 rounded-full bg-primary"></span>
								{m['deliveries.new.collect_point']()}
							</span>
							<Routing2Bold width="1rem" height="1rem" class="text-muted-foreground" />
						</span>
						<span class="mt-1 block text-xs text-muted-foreground">
							{m['deliveries.new.collect_point_hint']()}
						</span>
						<Input
							bind:value={$form.collectPoint}
							disabled={!editable}
							class="mt-3 border-0 px-0 text-base font-medium"
							placeholder={m['deliveries.new.collect_point_placeholder']()}
							required
						/>
						{#if $errors.collectPoint}<p class="mt-2 text-sm text-destructive">
								{$errors.collectPoint[0]}
							</p>{/if}
					</label>

					<label class="block rounded-2xl p-4">
						<span class="flex items-center justify-between gap-3">
							<span
								class="flex items-center gap-2 text-xs font-semibold text-muted-foreground uppercase"
							>
								<span class="size-1.5 rounded-full bg-primary"></span>
								{m['deliveries.new.delivery_point']()}
							</span>
							<Routing2Bold width="1rem" height="1rem" class="text-muted-foreground" />
						</span>
						<span class="mt-1 block text-xs text-muted-foreground">
							{m['deliveries.new.delivery_point_hint']()}
						</span>
						<Input
							bind:value={$form.deliveryPoint}
							disabled={!editable}
							class="mt-3 border-0 px-0 text-base font-medium"
							placeholder={m['deliveries.new.delivery_point_placeholder']()}
							required
						/>
						{#if $errors.deliveryPoint}<p class="mt-2 text-sm text-destructive">
								{$errors.deliveryPoint[0]}
							</p>{/if}
					</label>
				</div>

				<div class="mt-3 grid gap-3 md:grid-cols-2">
					<div class="flex items-start gap-3 rounded-2xl bg-muted/20 p-4">
						<span
							class="mt-0.5 grid size-10 shrink-0 place-items-center rounded-full bg-muted/40 text-muted-foreground"
						>
							<Radar2Bold width="1.1rem" height="1.1rem" />
						</span>
						<div class="min-w-0 flex-1">
							<p class="text-xs font-semibold whitespace-nowrap text-muted-foreground uppercase">
								{m['deliveries.new.computed_distance']()}
							</p>
							<div class="mt-1 flex flex-wrap items-baseline justify-between gap-2">
								<div class="flex items-baseline gap-1">
									<Input
										bind:value={$form.distance}
										disabled={!editable}
										type="number"
										min="0.01"
										step="0.01"
										class="h-auto w-32! border-0 bg-transparent px-0 py-0 text-xl! font-semibold"
										placeholder="0.00"
									/>
									<span class="text-sm font-medium text-muted-foreground">km</span>
								</div>
							</div>
						</div>
						{#if $errors.distance}
							<p class="mt-2 text-sm text-destructive">
								{$errors.distance[0]}
							</p>
						{/if}
					</div>
				</div>
			</section>

			<FleetTrunkTypePicker
				bind:value={$form.trunkType}
				disabled={!editable}
				error={$errors.trunkType?.[0]}
			/>

			<section class="rounded-3xl p-6 sm:p-8">
				<header class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
					<div class="flex gap-4">
						<div>
							<h2 class="text-xl font-semibold">{m['deliveries.new.units_title']()}</h2>
							<p class="text-sm text-muted-foreground">{m['deliveries.new.units_description']()}</p>
						</div>
					</div>
					<span
						class="self-start rounded-full bg-muted/40 px-3 py-1 text-xs font-semibold text-muted-foreground uppercase"
					>
						{m['deliveries.new.metrics']()}
					</span>
				</header>

				<div class="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
					<label class="block rounded-2xl bg-muted/20 p-4">
						<span class="flex items-center justify-between gap-3">
							<span
								class="text-xs font-semibold tracking-[0.1em] whitespace-nowrap text-muted-foreground uppercase"
							>
								{m['deliveries.new.unit_count']()}
							</span>
							<ClipboardListBold width="1rem" height="1rem" class="text-muted-foreground" />
						</span>
						<span class="mt-3 flex items-baseline gap-1">
							<Input
								bind:value={$form.unitCount}
								disabled={!editable}
								type="number"
								min="1"
								class="h-auto border-0 bg-transparent px-0 py-0 text-2xl font-semibold"
								required
							/>
							<span class="text-xs font-medium text-muted-foreground">
								{m['deliveries.new.units']()}
							</span>
						</span>
						{#if $errors.unitCount}<p class="mt-2 text-sm text-destructive">
								{$errors.unitCount[0]}
							</p>{/if}
						<span class="mt-3 block h-0.5 rounded-full bg-primary/70"></span>
					</label>

					<label class="block rounded-2xl bg-muted/20 p-4">
						<span class="flex items-center justify-between gap-3">
							<span
								class="text-xs font-semibold tracking-[0.1em] whitespace-nowrap text-muted-foreground uppercase"
							>
								{m['deliveries.new.gross_weight']()}
							</span>
							<ScaleBold width="1rem" height="1rem" class="text-muted-foreground" />
						</span>
						<span class="mt-3 flex items-baseline gap-1">
							<Input
								bind:value={$form.grossWeight}
								disabled={!editable}
								type="number"
								min="0"
								class="h-auto border-0 bg-transparent px-0 py-0 text-2xl font-semibold"
								placeholder="0"
							/>
							<span class="text-xs font-medium text-muted-foreground">kg</span>
						</span>
						{#if $errors.grossWeight}<p class="mt-2 text-sm text-destructive">
								{$errors.grossWeight[0]}
							</p>{/if}
						<span class="mt-3 block h-0.5 rounded-full bg-primary/70"></span>
					</label>

					<label class="block rounded-2xl bg-muted/20 p-4">
						<span class="flex items-center justify-between gap-3">
							<span
								class="text-xs font-semibold tracking-[0.1em] whitespace-nowrap text-muted-foreground uppercase"
							>
								{m['deliveries.new.total_volume']()}
							</span>
							<BoxBold width="1rem" height="1rem" class="text-muted-foreground" />
						</span>
						<span class="mt-3 flex items-baseline gap-1">
							<Input
								bind:value={$form.totalVolume}
								disabled={!editable}
								type="number"
								min="0"
								class="h-auto border-0 bg-transparent px-0 py-0 text-2xl font-semibold"
								placeholder="0"
							/>
							<span class="text-xs font-medium text-muted-foreground">m³</span>
						</span>
						{#if $errors.totalVolume}<p class="mt-2 text-sm text-destructive">
								{$errors.totalVolume[0]}
							</p>{/if}
						<span class="mt-3 block h-0.5 rounded-full bg-primary/70"></span>
					</label>
				</div>
			</section>

			<section class="rounded-3xl p-6 sm:p-8">
				<header class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
					<div class="flex gap-4">
						<div>
							<h2 class="text-xl font-semibold">{m['deliveries.new.additional_title']()}</h2>
							<p class="text-sm text-muted-foreground">
								{m['deliveries.new.additional_description']()}
							</p>
						</div>
					</div>
					<span
						class="self-start rounded-full bg-muted/40 px-3 py-1 text-xs font-semibold text-muted-foreground uppercase"
					>
						{m['deliveries.new.documentation']()}
					</span>
				</header>

				<div class="mt-6 grid gap-4 md:grid-cols-2">
					<Field label={m['deliveries.new.invoice']()}>
						<Input
							bind:value={$form.invoice}
							disabled={!editable}
							placeholder={m['deliveries.new.invoice_placeholder']()}
						/>
					</Field>
					<Field label={m['deliveries.new.client_supplier']()}>
						<Input
							bind:value={$form.description}
							disabled={!editable}
							placeholder={m['deliveries.new.cargo_description_placeholder']()}
						/>
						{#if $errors.description}<p class="text-sm text-destructive">
								{$errors.description[0]}
							</p>{/if}
					</Field>
					<Field label={m['deliveries.new.handling_notes']()} class="md:col-span-2">
						<Textarea
							bind:value={$form.additionalInformation}
							disabled={!editable}
							placeholder={m['deliveries.new.handling_notes_placeholder']()}
							rows={4}
						/>
					</Field>
				</div>
			</section>

			{#if error}
				<p class="text-sm text-destructive" role="alert">{error}</p>
			{/if}
		</div>

		<aside class="w-full min-w-0 space-y-6 xl:sticky xl:top-24 xl:self-start">
			<section class="rounded-3xl bg-muted/20 p-6">
				<header class="flex items-center justify-between gap-3">
					<h2 class="text-xl font-semibold">{m['deliveries.new.overview_title']()}</h2>
					<Widget2Bold width="1.25rem" height="1.25rem" class="text-muted-foreground" />
				</header>

				<dl class="mt-6 space-y-4 text-sm">
					<div class="flex items-start justify-between gap-4">
						<dt class="text-muted-foreground">{m['deliveries.details.status']()}</dt>
						<dd class="text-right font-medium">{statusLabel(data.status)}</dd>
					</div>
					<div class="flex items-start justify-between gap-4">
						<dt class="text-muted-foreground">{m['deliveries.new.client_account']()}</dt>
						<dd class="max-w-50 text-right font-medium wrap-break-word">
							{data.clientName}
						</dd>
					</div>
					<div class="flex items-start justify-between gap-4">
						<dt class="text-muted-foreground">{m['deliveries.new.origin_route']()}</dt>
						<dd class="max-w-50 text-right font-medium wrap-break-word">
							{$form.collectPoint || m['deliveries.new.not_defined']()}
						</dd>
					</div>
					<div class="flex items-start justify-between gap-4">
						<dt class="text-muted-foreground">{m['deliveries.new.destination_route']()}</dt>
						<dd class="max-w-[12.5rem] text-right font-medium break-words">
							{$form.deliveryPoint || m['deliveries.new.not_defined']()}
						</dd>
					</div>
					<div class="flex items-start justify-between gap-4">
						<dt class="text-muted-foreground">{m['deliveries.new.payload_units']()}</dt>
						<dd class="text-right font-medium">
							{payloadUnitsLabel}
						</dd>
					</div>
				</dl>

				<div class="mt-6 rounded-2xl bg-background/40 p-4">
					<p
						class="text-xs font-semibold tracking-[0.1em] whitespace-nowrap text-muted-foreground uppercase"
					>
						{m['deliveries.new.estimated_total']()}
					</p>
					<CurrencyInput
						value={$form.price}
						disabled={!editable || !priceEditable}
						onValueChange={(value) => ($form.price = value)}
						currencySymbol="R$"
						class="mt-2 h-auto border-0 bg-transparent py-0 pl-8! text-3xl! font-semibold"
						placeholder="0,00"
					/>
					{#if editable && !priceEditable}
						<p class="mt-2 text-xs text-muted-foreground">
							{m['deliveries.details.price_locked']()}
						</p>
					{/if}
					{#if $errors.price}
						<p class="mt-2 text-sm text-destructive">
							{$errors.price[0]}
						</p>
					{/if}
				</div>

				{#if editable}
					<div class="mt-4 flex flex-col gap-3">
						<Button
							type="submit"
							class="w-full sm:flex-1"
							disabled={!editable || $submitting || mutation.isPending}
						>
							{m['deliveries.details.save']()}
						</Button>
						<Button
							type="button"
							variant="destructive"
							class="w-full sm:flex-1"
							disabled={cancelMutation.isPending}
							onclick={() => (cancelDialogOpen = true)}
						>
							{m['deliveries.details.cancel']()}
						</Button>
					</div>
				{/if}
			</section>

			{#if data.delivery.cancellationReason}
				<section class="rounded-3xl bg-muted/20 p-6">
					<header class="flex items-center justify-between gap-3">
						<h2 class="text-xl font-semibold">{m['deliveries.details.cancellation_title']()}</h2>
						<CloseCircleBold width="1.25rem" height="1.25rem" class="text-muted-foreground" />
					</header>

					<dl class="mt-6 space-y-4 text-sm">
						<div class="flex items-start justify-between gap-4">
							<dt class="text-muted-foreground">{m['cancellation.reason_label']()}</dt>
							<dd class="max-w-50 text-right font-medium wrap-break-word">
								{cancellationReasonLabel(data.delivery.cancellationReason)}
							</dd>
						</div>
						{#if data.delivery.cancellationNote}
							<div class="flex items-start justify-between gap-4">
								<dt class="text-muted-foreground">{m['cancellation.note_label']()}</dt>
								<dd class="max-w-50 text-right font-medium wrap-break-word whitespace-pre-line">
									{data.delivery.cancellationNote}
								</dd>
							</div>
						{/if}
					</dl>
				</section>
			{/if}
		</aside>
	</form>
</main>

<CancellationReasonDialog
	bind:open={cancelDialogOpen}
	title={m['deliveries.details.cancel']()}
	pending={cancelMutation.isPending}
	onconfirm={cancelDelivery}
/>

<Dialog bind:open={approveDialogOpen} title={m['deliveries.details.approve_confirm_title']()}>
	<div class="space-y-4">
		<div>
			<h2 class="text-start text-lg font-semibold">
				{m['deliveries.details.approve_confirm_title']()}
			</h2>
			<p class="mt-1 text-start text-sm text-muted-foreground">
				{m['deliveries.details.approve_confirm_message']()}
			</p>
		</div>
		<div class="flex flex-col gap-2 sm:flex-row">
			<Button variant="outline" onclick={() => (approveDialogOpen = false)}>
				{m['custom_bits.common.cancel']()}
			</Button>
			<Button
				disabled={approveMutation.isPending}
				onclick={() => {
					approveDialogOpen = false;
					approveDelivery();
				}}
			>
				{m['deliveries.details.approve_confirm']()}
			</Button>
		</div>
	</div>
</Dialog>

<DeliveryDetailsDrawer bind:open={detailsOpen} delivery={data.delivery} />
