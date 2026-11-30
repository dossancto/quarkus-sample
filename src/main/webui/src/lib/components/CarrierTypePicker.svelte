<script lang="ts">
	import CheckCircleBold from '@iconify-svelte/solar/check-circle-bold';
	import DeliveryBold from '@iconify-svelte/solar/delivery-bold';
	import { CarrierType } from '$lib/orval/generated/retV1.schemas';
	import { m } from '$lib/paraglide/messages';

	interface Props {
		value?: CarrierType;
		disabled?: boolean;
		error?: string;
	}

	let { value = $bindable(CarrierType.Aggregated), disabled = false, error }: Props = $props();

	const options = [
		{
			value: CarrierType.Aggregated,
			label: () => m['carriers.type.aggregated'](),
			description: () => m['carriers.type.aggregated_description']()
		},
		{
			value: CarrierType.Own,
			label: () => m['carriers.type.own'](),
			description: () => m['carriers.type.own_description']()
		}
	] as const;
</script>

<section class="space-y-5">
	<div>
		<h2 class="text-2xl font-semibold">{m['carriers.type.title']()}</h2>
		<p class="mt-1 text-sm text-muted-foreground">{m['carriers.type.description']()}</p>
	</div>
	<div class="grid gap-4 md:grid-cols-2" role="group" aria-label={m['carriers.type.title']()}>
		{#each options as option (option.value)}
			<button
				type="button"
				aria-pressed={value === option.value}
				{disabled}
				class={`flex min-h-40 items-start justify-between gap-5 rounded-3xl p-6 text-left transition-all disabled:cursor-not-allowed disabled:opacity-40 ${value === option.value ? 'bg-primary text-primary-foreground shadow-xl shadow-primary/15' : 'bg-muted/40 hover:bg-muted/70'}`}
				onclick={() => (value = option.value)}
			>
				<span
					class={`grid size-12 shrink-0 place-items-center rounded-full ${value === option.value ? 'bg-primary-foreground/15' : 'bg-card text-primary'}`}
				>
					<DeliveryBold width="1.4rem" aria-hidden="true" />
				</span>
				<span class="min-w-0 flex-1">
					<span class="block text-lg font-semibold">{option.label()}</span>
					<span
						class={`mt-2 block text-sm leading-5 ${value === option.value ? 'text-primary-foreground/75' : 'text-muted-foreground'}`}
					>
						{option.description()}
					</span>
				</span>
				{#if value === option.value}
					<CheckCircleBold class="shrink-0" width="1.2rem" aria-hidden="true" />
				{/if}
			</button>
		{/each}
	</div>
	{#if error}
		<p class="text-sm text-destructive" role="alert">{error}</p>
	{/if}
</section>
