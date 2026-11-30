<script lang="ts">
	import CheckCircleBold from '@iconify-svelte/solar/check-circle-bold';
	import { CancellationReason } from '$lib/orval/generated/retV1.schemas';
	import { m } from '$lib/paraglide/messages';

	interface Props {
		value?: CancellationReason | null;
		disabled?: boolean;
		error?: string;
		label?: string;
	}

	let {
		value = $bindable(null),
		disabled = false,
		error,
		label = m['cancellation.reason_label']()
	}: Props = $props();

	const options = [
		{
			value: CancellationReason.ClientCancelled,
			label: () => m['enums.cancellation_reason.client_cancelled']()
		},
		{
			value: CancellationReason.ClientUnavailable,
			label: () => m['enums.cancellation_reason.client_unavailable']()
		},
		{
			value: CancellationReason.ClientAddressIncorrect,
			label: () => m['enums.cancellation_reason.client_address_incorrect']()
		},
		{
			value: CancellationReason.CarrierUnavailable,
			label: () => m['enums.cancellation_reason.carrier_unavailable']()
		},
		{
			value: CancellationReason.VehicleBreakdown,
			label: () => m['enums.cancellation_reason.vehicle_breakdown']()
		},
		{
			value: CancellationReason.WeatherConditions,
			label: () => m['enums.cancellation_reason.weather_conditions']()
		},
		{
			value: CancellationReason.Other,
			label: () => m['enums.cancellation_reason.other']()
		}
	] as const;
</script>

<fieldset class="space-y-4">
	<legend class="text-sm font-medium text-foreground">{label}</legend>
	<div class="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label={label}>
		{#each options as option (option.value)}
			<button
				type="button"
				role="radio"
				aria-checked={value === option.value}
				{disabled}
				class={`flex min-h-16 items-center justify-between gap-4 rounded-2xl p-4 text-left text-sm font-semibold transition-all disabled:cursor-not-allowed ${value === option.value ? 'bg-primary text-primary-foreground shadow-xl shadow-primary/15' : 'bg-background/60 hover:bg-muted/70 disabled:opacity-100'}`}
				onclick={() => (value = option.value)}
			>
				<span class="min-w-0 flex-1 break-words">{option.label()}</span>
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
