<script lang="ts">
	import AltArrowLeftBold from '@iconify-svelte/solar/alt-arrow-left-bold';
	import BoxBold from '@iconify-svelte/solar/box-bold';
	import ClipboardListBold from '@iconify-svelte/solar/clipboard-list-bold';
	import Radar2Bold from '@iconify-svelte/solar/radar-2-bold';
	import Routing2Bold from '@iconify-svelte/solar/routing-2-bold';
	import ScaleBold from '@iconify-svelte/solar/scale-bold';
	import Widget2Bold from '@iconify-svelte/solar/widget-2-bold';
	import { resolve } from '$app/paths';
	import { goto } from '$app/navigation';
	import { superForm } from 'sveltekit-superforms/client';
	import { valibotClient } from 'sveltekit-superforms/adapters';
	import type { PageData } from './$types';
	import type { CreateDeliveryForm } from './_schemes/create-delivery.scheme';
	import { createDeliverySchema } from './_schemes/create-delivery.scheme';
	import { Button, CurrencyInput, Field, Input, Textarea } from '$lib/custom-bit';
	import ClientSelector from '$lib/components/ClientSelector.svelte';
	import FleetTrunkTypePicker from '$lib/components/FleetTrunkTypePicker.svelte';
	import { createPostApiDeliveries } from '$lib/orval/generated/deliveries/deliveries';
	import { m } from '$lib/paraglide/messages';

	let { data }: { data: PageData } = $props();
	let clientName = $state('');
	let error = $state('');

	const mutation = createPostApiDeliveries();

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

	async function submitDelivery(payload: CreateDeliveryForm) {
		try {
			const response = await mutation.mutateAsync({
				data: {
					clientId: payload.clientId,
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

			if (response.status === 201) {
				return 'success' as const;
			}
		} catch {
			error = m['deliveries.new.error']();
		}

		return 'error' as const;
	}
</script>

<svelte:head>
	<title>{m['deliveries.new.title']()}</title>
</svelte:head>

<main class="w-full max-w-full min-w-0 overflow-x-clip bg-background py-8 text-foreground">
	<header class="mb-10 flex flex-col gap-6 xl:flex-row xl:items-start xl:justify-between">
		<div class="space-y-3">
			<a
				href={resolve('/app/deliveries')}
				class="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
			>
				<AltArrowLeftBold width="1rem" height="1rem" />
				{m['deliveries.new.back']()}
			</a>
			<h1 class="text-4xl font-semibold tracking-tight sm:text-5xl">
				{m['deliveries.new.title']()}
			</h1>
			<p class="max-w-xl text-sm text-muted-foreground">{m['deliveries.new.description']()}</p>
		</div>
	</header>

	<form
		id="create-delivery-form"
		method="post"
		action="?/createDelivery"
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
					<ClientSelector bind:value={$form.clientId} bind:selectedName={clientName} />
					{#if $errors.clientId}<p class="mt-2 text-sm text-destructive">
							{$errors.clientId[0]}
						</p>{/if}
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

			<FleetTrunkTypePicker bind:value={$form.trunkType} error={$errors.trunkType?.[0]} />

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
							placeholder={m['deliveries.new.invoice_placeholder']()}
						/>
					</Field>
					<Field label={m['deliveries.new.client_supplier']()}>
						<Input
							bind:value={$form.description}
							placeholder={m['deliveries.new.cargo_description_placeholder']()}
						/>
						{#if $errors.description}<p class="text-sm text-destructive">
								{$errors.description[0]}
							</p>{/if}
					</Field>
					<Field label={m['deliveries.new.handling_notes']()} class="md:col-span-2">
						<Textarea
							bind:value={$form.additionalInformation}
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

		<div class="w-full min-w-0 xl:sticky xl:top-24 xl:self-start">
			<aside class="min-w-0 space-y-6">
				<section class="rounded-3xl bg-muted/20 p-6">
					<header class="flex items-center justify-between gap-3">
						<h2 class="text-xl font-semibold">{m['deliveries.new.overview_title']()}</h2>
						<Widget2Bold width="1.25rem" height="1.25rem" class="text-muted-foreground" />
					</header>

					<dl class="mt-6 space-y-4 text-sm">
						<div class="flex items-start justify-between gap-4">
							<dt class="text-muted-foreground">{m['deliveries.new.status_after_creation']()}</dt>
							<dd class="text-right font-medium">{m['deliveries.new.pending']()}</dd>
						</div>
						<div class="flex items-start justify-between gap-4">
							<dt class="text-muted-foreground">{m['deliveries.new.client_account']()}</dt>
							<dd class="max-w-50 text-right font-medium wrap-break-word">
								{clientName || m['deliveries.new.not_selected']()}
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
							<dd class="max-w-50 text-right font-medium wrap-break-word">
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
							onValueChange={(value) => ($form.price = value)}
							currencySymbol="R$"
							class="mt-2 h-auto border-0 bg-transparent py-0 pl-8! text-3xl! font-semibold"
							placeholder="0,00"
						/>
						{#if $errors.price}<p class="mt-2 text-sm text-destructive">{$errors.price[0]}</p>{/if}
					</div>

					<Button
						type="submit"
						form="create-delivery-form"
						class="mt-4 w-full"
						disabled={$submitting || mutation.isPending}
					>
						{m['deliveries.new.confirm_manifest']()}
					</Button>
				</section>
			</aside>
		</div>
	</form>
</main>
