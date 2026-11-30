<script lang="ts">
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import AltArrowLeftBold from '@iconify-svelte/solar/alt-arrow-left-bold';
	import BoxBold from '@iconify-svelte/solar/box-bold';
	import BuildingsBold from '@iconify-svelte/solar/buildings-bold';
	import CheckCircleBold from '@iconify-svelte/solar/check-circle-bold';
	import DeliveryBold from '@iconify-svelte/solar/delivery-bold';
	import { Button, Field, Input, Textarea } from '$lib/custom-bit';
	import { m } from '$lib/paraglide/messages';
	import { superForm } from 'sveltekit-superforms/client';
	import { valibotClient } from 'sveltekit-superforms/adapters';
	import type { PageData } from './$types';
	import { createFleetSchema, type CreateFleetForm } from './_schemes/create-fleet.scheme';
	import { createPostApiCarriersCarrierIdFleets } from '$lib/orval/generated/fleets/fleets';
	import { FleetTrunkType, FleetVehicleType } from '$lib/orval/generated/retV1.schemas';

	let { data }: { data: PageData } = $props();
	const carrierId = $derived(page.params.id ?? '');
	let error = $state('');
	const mutation = createPostApiCarriersCarrierIdFleets();
	const { form, errors, enhance, validateForm } = superForm(data.form, {
		dataType: 'json',
		validators: valibotClient(createFleetSchema),
		onSubmit: async ({ cancel }) => {
			cancel();
			error = '';
			const validation = await validateForm({ update: true });
			if (!validation.valid) return;
			await createFleet(validation.data as CreateFleetForm);
		}
	});

	const vehicleOptions = [
		{
			value: FleetVehicleType.Car,
			label: () => m['carriers.fleet.vehicle.car'](),
			description: () => m['carriers.fleet.vehicle.car_description'](),
			icon: BuildingsBold
		},
		{
			value: FleetVehicleType.Motorcycle,
			label: () => m['carriers.fleet.vehicle.motorcycle'](),
			description: () => m['carriers.fleet.vehicle.motorcycle_description'](),
			icon: DeliveryBold
		},
		{
			value: FleetVehicleType.Utility,
			label: () => m['carriers.fleet.vehicle.utility'](),
			description: () => m['carriers.fleet.vehicle.utility_description'](),
			icon: DeliveryBold
		},
		{
			value: FleetVehicleType.Iveco,
			label: () => m['carriers.fleet.vehicle.iveco'](),
			description: () => m['carriers.fleet.vehicle.iveco_description'](),
			icon: DeliveryBold
		},
		{
			value: FleetVehicleType.Vuc,
			label: () => m['carriers.fleet.vehicle.vuc'](),
			description: () => m['carriers.fleet.vehicle.vuc_description'](),
			icon: DeliveryBold
		},
		{
			value: FleetVehicleType.Truck,
			label: () => m['carriers.fleet.vehicle.truck'](),
			description: () => m['carriers.fleet.vehicle.truck_description'](),
			icon: DeliveryBold
		}
	] as const;
	const selectedVehicleLabel = $derived(
		vehicleOptions.find((option) => option.value === $form.vehicleType)?.label() ??
			$form.vehicleType
	);

	const trunkOptions = [
		{
			value: FleetTrunkType.Dry,
			label: () => m['carriers.fleet.trunk.dry'](),
			description: () => m['carriers.fleet.trunk.dry_description'](),
			icon: BoxBold
		},
		{
			value: FleetTrunkType.Refrigerated,
			label: () => m['carriers.fleet.trunk.refrigerated'](),
			description: () => m['carriers.fleet.trunk.refrigerated_description'](),
			icon: BoxBold
		}
	] as const;

	const trunkEnabled = $derived(
		$form.vehicleType === FleetVehicleType.Truck ||
			$form.vehicleType === FleetVehicleType.Utility ||
			$form.vehicleType === FleetVehicleType.Iveco ||
			$form.vehicleType === FleetVehicleType.Vuc
	);

	function selectVehicle(value: FleetVehicleType) {
		$form.vehicleType = value;
		if (!trunkEnabled) $form.trunkType = FleetTrunkType.Dry;
	}

	async function createFleet(payload: CreateFleetForm) {
		error = '';
		try {
			const response = await mutation.mutateAsync({
				carrierId,
				data: {
					carNumber: payload.carNumber,
					carModel: payload.carModel || null,
					driverName: '',
					description: payload.description,
					vehicleType: payload.vehicleType,
					trunkType: trunkEnabled ? payload.trunkType : FleetTrunkType.Dry
				}
			});
			if (response.status === 201)
				await goto(resolve('/(app)/app/carriers/[id]', { id: carrierId }));
		} catch {
			error = m['carriers.fleet.empty']();
		}
	}
</script>

<svelte:head><title>{m['carriers.fleet.create_title']()}</title></svelte:head>

<main class="min-h-full bg-background py-8 text-foreground">
	<section class="mx-auto w-full max-w-7xl space-y-10 px-4 sm:px-6 lg:px-10">
		<header class="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
			<div class="space-y-3">
				<a
					href={resolve('/(app)/app/carriers/[id]', { id: carrierId })}
					class="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
					><AltArrowLeftBold width="1rem" />{m['carriers.back']()}</a
				>
				<h1 class="text-4xl font-semibold tracking-tight sm:text-5xl">
					{m['carriers.fleet.create_title']()}
				</h1>
				<p class="max-w-2xl text-sm leading-6 text-muted-foreground">
					{m['carriers.fleet.create_description']()}
				</p>
			</div>
			<div class="flex gap-3">
				<a
					href={resolve('/(app)/app/carriers/[id]', { id: carrierId })}
					class="inline-flex h-11 items-center rounded-full bg-muted px-5 text-sm font-medium hover:bg-muted/70"
					>{m['carriers.fleet.cancel']()}</a
				><Button type="submit" form="fleet-form" disabled={mutation.isPending}
					>{m['carriers.fleet.created']()}</Button
				>
			</div>
		</header>

		<form id="fleet-form" method="post" action="?/createFleet" use:enhance class="space-y-10">
			<section class="space-y-5">
				<div>
					<h2 class="text-2xl font-semibold">{m['carriers.fleet.type']()}</h2>
					<p class="mt-1 text-sm text-muted-foreground">
						{m['carriers.fleet.vehicle_category_description']()}
					</p>
				</div>
				<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
					{#each vehicleOptions as option (option.value)}
						{@const Icon = option.icon}
						<button
							type="button"
							class={`flex min-h-56 flex-col justify-between rounded-3xl p-5 text-left transition-all ${$form.vehicleType === option.value ? 'bg-primary text-primary-foreground shadow-xl shadow-primary/20' : 'bg-card hover:bg-muted/60'}`}
							onclick={() => selectVehicle(option.value)}
						>
							<div class="flex items-start justify-between">
								<span
									class={`grid size-11 place-items-center rounded-full ${$form.vehicleType === option.value ? 'bg-primary-foreground/15' : 'bg-muted text-primary'}`}
									><Icon width="1.3rem" /></span
								>{#if $form.vehicleType === option.value}<CheckCircleBold width="1.2rem" />{/if}
							</div>
							<div>
								<h3 class="text-lg font-semibold">{option.label()}</h3>
								<p
									class={`mt-2 text-sm leading-5 ${$form.vehicleType === option.value ? 'text-primary-foreground/75' : 'text-muted-foreground'}`}
								>
									{option.description()}
								</p>
							</div>
						</button>
					{/each}
				</div>
			</section>

			<section class="rounded-3xl bg-card p-6 sm:p-8">
				<div class="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
					<div>
						<h2 class="text-2xl font-semibold">{m['carriers.fleet.cargo_title']()}</h2>
						<p class="mt-1 text-sm text-muted-foreground">
							{trunkEnabled
								? m['carriers.fleet.cargo_description']()
								: m['carriers.fleet.cargo_locked']()}
						</p>
					</div>
				</div>
				<div class="mt-6 grid gap-4 md:grid-cols-2">
					{#each trunkOptions as option (option.value)}
						{@const Icon = option.icon}
						<button
							type="button"
							disabled={!trunkEnabled && option.value !== FleetTrunkType.Dry}
							class={`flex min-h-44 items-start justify-between gap-5 rounded-3xl p-6 text-left transition-all disabled:cursor-not-allowed disabled:opacity-40 ${$form.trunkType === option.value ? 'bg-primary text-primary-foreground shadow-xl shadow-primary/15' : 'bg-muted/40 hover:bg-muted/70'}`}
							onclick={() => ($form.trunkType = option.value)}
							><span
								class={`grid size-12 shrink-0 place-items-center rounded-full ${$form.trunkType === option.value ? 'bg-primary-foreground/15' : 'bg-card text-primary'}`}
								><Icon width="1.4rem" /></span
							><span class="min-w-0 flex-1"
								><span class="block text-lg font-semibold">{option.label()}</span><span
									class={`mt-2 block text-sm leading-5 ${$form.trunkType === option.value ? 'text-primary-foreground/75' : 'text-muted-foreground'}`}
									>{option.description()}</span
								></span
							>{#if $form.trunkType === option.value}<CheckCircleBold
									class="shrink-0"
									width="1.2rem"
								/>{/if}</button
						>
					{/each}
				</div>
			</section>

			<section class="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
				<div class="rounded-3xl bg-card p-6 sm:p-8">
					<h2 class="text-2xl font-semibold">{m['carriers.fleet.identification_title']()}</h2>
					<p class="mt-1 text-sm text-muted-foreground">
						{m['carriers.fleet.identification_description']()}
					</p>
					<div class="mt-6 grid gap-5 sm:grid-cols-2">
						<Field
							label={m['carriers.fleet.plate']()}
							description={m['carriers.fleet.plate_description']()}
							><Input
								bind:value={$form.carNumber}
								placeholder={m['carriers.fleet.plate_placeholder']()}
								required
							/>{#if $errors.carNumber}<p class="text-sm text-destructive">
									{$errors.carNumber[0]}
								</p>{/if}</Field
						><Field
							label={m['carriers.fleet.model']()}
							description={m['carriers.fleet.model_description']()}
							><Input
								bind:value={$form.carModel}
								placeholder={m['carriers.fleet.model_placeholder']()}
							/>{#if $errors.carModel}<p class="text-sm text-destructive">
									{$errors.carModel[0]}
								</p>{/if}</Field
						><Field
							label={m['carriers.fleet.description_field']()}
							description={m['carriers.fleet.description_description']()}
							class="sm:col-span-2"
							><Textarea
								bind:value={$form.description}
								placeholder={m['carriers.fleet.description_placeholder']()}
								rows={6}
							/>{#if $errors.description}<p class="text-sm text-destructive">
									{$errors.description[0]}
								</p>{/if}</Field
						>
					</div>
				</div>
				<aside class="rounded-3xl bg-muted/20 p-6 sm:p-8">
					<h2 class="text-xl font-semibold">{m['carriers.fleet.title']()}</h2>
					<dl class="mt-6 space-y-4 text-sm">
						<div class="flex justify-between gap-4">
							<dt class="text-muted-foreground">{m['carriers.fleet.type']()}</dt>
							<dd class="font-medium">{selectedVehicleLabel}</dd>
						</div>
						<div class="flex justify-between gap-4">
							<dt class="text-muted-foreground">{m['carriers.fleet.storage']()}</dt>
							<dd class="font-medium">{trunkEnabled ? $form.trunkType : FleetTrunkType.Dry}</dd>
						</div>
						<div class="flex justify-between gap-4">
							<dt class="text-muted-foreground">{m['carriers.fleet.plate']()}</dt>
							<dd class="font-medium">{$form.carNumber || m['carriers.empty_value']()}</dd>
						</div>
					</dl>
					{#if error}<p class="mt-6 text-sm text-destructive" role="alert">{error}</p>{/if}<Button
						type="submit"
						form="fleet-form"
						class="mt-8 w-full"
						disabled={mutation.isPending}>{m['carriers.fleet.created']()}</Button
					>
				</aside>
			</section>
		</form>
	</section>
</main>
