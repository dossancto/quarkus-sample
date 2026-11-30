<script lang="ts">
	import BoxBold from '@iconify-svelte/solar/box-bold';
	import CheckCircleBold from '@iconify-svelte/solar/check-circle-bold';
	import SnowflakeIcon from '@iconify-svelte/solar/snowflake-broken';
	import { FleetTrunkType } from '$lib/orval/generated/retV1.schemas';
	import { m } from '$lib/paraglide/messages';

	interface Props {
		value?: FleetTrunkType;
		disabled?: boolean;
		error?: string;
	}

	let { value = $bindable(FleetTrunkType.Dry), disabled = false, error }: Props = $props();

	const options = [
		{
			value: FleetTrunkType.Dry,
			label: () => m['carriers.fleet.trunk.dry'](),
			description: () => m['carriers.fleet.trunk.dry_description']()
		},
		{
			value: FleetTrunkType.Refrigerated,
			label: () => m['carriers.fleet.trunk.refrigerated'](),
			description: () => m['carriers.fleet.trunk.refrigerated_description']()
		}
	] as const;
</script>

<section class="space-y-5">
	<div>
		<h2 class="text-2xl font-semibold">{m['carriers.fleet.cargo_title']()}</h2>
		<p class="mt-1 text-sm text-muted-foreground">
			{m['carriers.fleet.cargo_description']()}
		</p>
	</div>
	<div
		class="grid gap-4 md:grid-cols-2"
		role="group"
		aria-label={m['carriers.fleet.cargo_title']()}
	>
		{#each options as option (option.value)}
			<button
				type="button"
				aria-pressed={value === option.value}
				{disabled}
				class={`flex min-h-44 items-start justify-between gap-5 rounded-3xl p-6 text-left transition-all disabled:cursor-not-allowed disabled:opacity-40 ${value === option.value ? 'bg-primary text-primary-foreground shadow-xl shadow-primary/15' : 'bg-muted/40 hover:bg-muted/70'}`}
				onclick={() => (value = option.value)}
			>
				<span
					class={`grid size-12 shrink-0 place-items-center rounded-full ${value === option.value ? 'bg-primary-foreground/15' : 'bg-card text-primary'}`}
				>
					{#if option.value === 'Dry'}
						<BoxBold width="1.4rem" aria-hidden="true" />
					{:else}
						<SnowflakeIcon width="1.4rem" aria-hidden="true" />
					{/if}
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
