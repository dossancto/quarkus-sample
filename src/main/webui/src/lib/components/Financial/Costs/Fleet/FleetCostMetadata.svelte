<script lang="ts">
	import FuelTypePicker from '$lib/components/Fleet/FuelTypePicker.svelte';
	import { Field, Input } from '$lib/custom-bit';
	import {
		FleetCostType,
		type FuelType as FuelTypeValue
	} from '$lib/orval/generated/retV1.schemas';
	import { m } from '$lib/paraglide/messages';

	interface FleetCostFuelMetadata {
		liters: number | null;
		fuelType: FuelTypeValue;
		vendor: string;
	}

	interface FleetCostMetadataValue {
		fuel: FleetCostFuelMetadata | null;
		repair: { vendor: string } | null;
		toll: { vendor: string } | null;
	}

	interface MetadataErrors {
		fuel?: {
			liters?: string[];
			fuelType?: string[];
			vendor?: string[];
		};
		repair?: {
			vendor?: string[];
		};
		toll?: {
			vendor?: string[];
		};
	}

	interface Props {
		costType: FleetCostType;
		value?: FleetCostMetadataValue | null;
		disabled?: boolean;
		namePrefix?: string;
		errors?: MetadataErrors;
	}

	let {
		costType,
		value = $bindable(),
		disabled = false,
		namePrefix = 'metadata',
		errors
	}: Props = $props();

	function changeFuelType(fuelType: FuelTypeValue) {
		if (!value?.fuel) return;

		value = {
			...value,
			fuel: {
				...value.fuel,
				fuelType
			}
		};
	}
</script>

{#if costType === FleetCostType.Fuel}
	<section class="mt-6 rounded-2xl bg-background/40 p-4 sm:p-5">
		<header>
			<h3 class="text-base font-semibold">{m['financial.costs.fuel_metadata_title']()}</h3>
			<p class="mt-1 text-sm text-muted-foreground">
				{m['financial.costs.fuel_metadata_description']()}
			</p>
		</header>

		{#if value?.fuel}
			<div class="mt-5 space-y-5">
				<FuelTypePicker
					bind:value={value.fuel.fuelType}
					name={`${namePrefix}.fuel.fuelType`}
					{disabled}
					onValueChange={changeFuelType}
					error={errors?.fuel?.fuelType?.[0]}
				/>

				<div class="grid gap-4 md:grid-cols-2">
					<Field label={m['financial.costs.liters']()} name={`${namePrefix}.fuel.liters`}>
						<Input
							bind:value={value.fuel.liters}
							id={`${namePrefix}-liters`}
							type="number"
							step="0.001"
							min="0"
							placeholder="0.000"
							{disabled}
						/>
						{#if errors?.fuel?.liters}<p class="mt-2 text-sm text-destructive">
								{errors.fuel.liters[0]}
							</p>{/if}
					</Field>

					<Field
						label={m['financial.costs.vendor']()}
						name={`${namePrefix}.fuel.vendor`}
						class="md:col-span-2"
					>
						<Input
							bind:value={value.fuel.vendor}
							id={`${namePrefix}-fuel-vendor`}
							type="text"
							placeholder={m['financial.costs.fuel_vendor_placeholder']()}
							{disabled}
						/>
						{#if errors?.fuel?.vendor}<p class="mt-2 text-sm text-destructive">
								{errors.fuel.vendor[0]}
							</p>{/if}
					</Field>
				</div>
			</div>
		{/if}
	</section>
{:else if costType === FleetCostType.Repair}
	<section class="mt-6 rounded-2xl bg-background/40 p-4 sm:p-5">
		<header>
			<h3 class="text-base font-semibold">{m['financial.costs.repair_metadata_title']()}</h3>
			<p class="mt-1 text-sm text-muted-foreground">
				{m['financial.costs.repair_metadata_description']()}
			</p>
		</header>

		{#if value?.repair}
			<div class="mt-5">
				<Field label={m['financial.costs.repair_vendor']()} name={`${namePrefix}.repair.vendor`}>
					<Input
						bind:value={value.repair.vendor}
						id={`${namePrefix}-repair-vendor`}
						type="text"
						placeholder={m['financial.costs.repair_vendor_placeholder']()}
						{disabled}
					/>
					{#if errors?.repair?.vendor}<p class="mt-2 text-sm text-destructive">
							{errors.repair.vendor[0]}
						</p>{/if}
				</Field>
			</div>
		{/if}
	</section>
{:else if costType === FleetCostType.Toll}
	<section class="mt-6 rounded-2xl bg-background/40 p-4 sm:p-5">
		<header>
			<h3 class="text-base font-semibold">{m['financial.costs.toll_metadata_title']()}</h3>
			<p class="mt-1 text-sm text-muted-foreground">
				{m['financial.costs.toll_metadata_description']()}
			</p>
		</header>

		{#if value?.toll}
			<div class="mt-5">
				<Field label={m['financial.costs.toll_vendor']()} name={`${namePrefix}.toll.vendor`}>
					<Input
						bind:value={value.toll.vendor}
						id={`${namePrefix}-toll-vendor`}
						type="text"
						placeholder={m['financial.costs.toll_vendor_placeholder']()}
						{disabled}
					/>
					{#if errors?.toll?.vendor}<p class="mt-2 text-sm text-destructive">
							{errors.toll.vendor[0]}
						</p>{/if}
				</Field>
			</div>
		{/if}
	</section>
{/if}
