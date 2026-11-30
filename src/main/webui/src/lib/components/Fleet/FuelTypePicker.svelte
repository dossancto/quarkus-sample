<script lang="ts">
	import CheckCircleBold from '@iconify-svelte/solar/check-circle-bold';
	import { FuelType } from '$lib/orval/generated/retV1.schemas';
	import { m } from '$lib/paraglide/messages';

	interface Props {
		value?: FuelType;
		disabled?: boolean;
		error?: string;
		label?: string;
		name?: string;
		onValueChange?: (value: FuelType) => void;
	}

	let {
		value = $bindable(FuelType.Gasoline),
		disabled = false,
		error,
		label = m['financial.costs.fuel_type'](),
		name,
		onValueChange
	}: Props = $props();

	const options = [
		{
			value: FuelType.Gasoline,
			label: () => m['financial.costs.gasoline'](),
			description: () => m['financial.costs.gasoline_description']()
		},
		{
			value: FuelType.Diesel,
			label: () => m['financial.costs.diesel'](),
			description: () => m['financial.costs.diesel_description']()
		},
		{
			value: FuelType.Ethanol,
			label: () => m['financial.costs.ethanol'](),
			description: () => m['financial.costs.ethanol_description']()
		},
		{
			value: FuelType.Electric,
			label: () => m['financial.costs.electric'](),
			description: () => m['financial.costs.electric_description']()
		}
	] as const;
</script>

<fieldset {name} class="space-y-4">
	<legend class="text-sm font-medium text-foreground">{label}</legend>
	<div class="grid gap-3 md:grid-cols-2 xl:grid-cols-4" role="group" aria-label={label}>
		{#each options as option (option.value)}
			<button
				type="button"
				aria-pressed={value === option.value}
				{disabled}
				class={`flex min-h-36 items-start justify-between gap-4 rounded-3xl p-5 text-left transition-all disabled:cursor-not-allowed ${value === option.value ? 'bg-primary text-primary-foreground shadow-xl shadow-primary/15' : 'bg-background/60 hover:bg-muted/70 disabled:opacity-100'}`}
				onclick={() => {
					value = option.value;
					onValueChange?.(option.value);
				}}
			>
				<span class="min-w-0 flex-1">
					<span class="block text-lg font-semibold">{option.label()}</span>
					<span
						class={`mt-2 block text-sm leading-5 ${value === option.value ? 'text-primary-foreground/75' : 'text-muted-foreground'}`}
					>
						{option.description()}
					</span>
				</span>
				{#if value === option.value}
					<CheckCircleBold width="1.2rem" class="shrink-0" aria-hidden="true" />
				{/if}
			</button>
		{/each}
	</div>
	{#if error}
		<p class="text-sm text-destructive" role="alert">{error}</p>
	{/if}
</fieldset>
