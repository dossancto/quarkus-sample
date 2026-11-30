<script lang="ts">
	import { resolve } from '$app/paths';
	import { Button, Field } from '$lib/custom-bit';
	import ArrowRightUpBold from '@iconify-svelte/solar/arrow-right-up-bold';
	import { m } from '$lib/paraglide/messages';
	import { createGetApiCarriersCarrierIdFleets } from '$lib/orval/generated/fleets/fleets';
	import type { PageData } from './$types';
	import { translateCarrierType } from '$lib/utils/carrier-type';

	let { data }: { data: PageData } = $props();

	const carrier = data.carrier;
	const fleetQuery = createGetApiCarriersCarrierIdFleets(
		() => carrier.id,
		() => ({ page: 1, pageSize: 50 })
	);
	const fleet = $derived(fleetQuery.data?.status === 200 ? (fleetQuery.data.data.items ?? []) : []);

	function formatDate(value?: string) {
		if (!value) return m['carriers.empty_value']();
		const date = new Date(value);
		return Number.isNaN(date.getTime())
			? m['carriers.empty_value']()
			: new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(
					date
				);
	}

	function vehicleTypeLabel(value?: string) {
		const labels: Record<string, () => string> = {
			Car: () => m['carriers.fleet.vehicle.car'](),
			Truck: () => m['carriers.fleet.vehicle.truck'](),
			Utility: () => m['carriers.fleet.vehicle.utility'](),
			Motorcycle: () => m['carriers.fleet.vehicle.motorcycle'](),
			Iveco: () => m['carriers.fleet.vehicle.iveco'](),
			Vuc: () => m['carriers.fleet.vehicle.vuc'](),
			Other: () => m['carriers.fleet.vehicle.other']()
		};
		return value && labels[value] ? labels[value]() : m['carriers.empty_value']();
	}
</script>

<svelte:head>
	<title>{carrier.name}</title>
</svelte:head>

<section class="max-w-full space-y-8 p-4 text-foreground sm:p-6 lg:p-10">
	<header class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
		<div class="space-y-3">
			<a href={resolve('/(app)/app/carriers')} class="text-sm text-muted-foreground">
				← {m['carriers.back']()}
			</a>

			<h1 class="text-3xl font-semibold">{carrier.name}</h1>
		</div>

		<a href={resolve('/(app)/app/carriers/[id]/edit', { id: carrier.id })}>
			<Button>{m['carriers.edit']()}</Button>
		</a>
	</header>

	<div class="grid gap-8 lg:grid-cols-2">
		<section class="space-y-5 bg-muted/20 p-6">
			<h2 class="text-lg font-semibold">{m['carriers.title']()}</h2>

			<Field label={m['carriers.name']()}>
				<p>{carrier.name}</p>
			</Field>

			<Field label={m['carriers.type.title']()}>
				<p>{translateCarrierType(carrier.type)}</p>
			</Field>

			<Field label={m['carriers.document']()}>
				<p>{carrier.document}</p>
			</Field>

			<Field label={m['carriers.email']()}>
				<p>{carrier.email}</p>
			</Field>

			<Field label={m['carriers.phone']()}>
				<p>{carrier.phoneNumber || m['carriers.empty_value']()}</p>
			</Field>

			<Field label={m['carriers.contact']()}>
				<p>{carrier.contactName}</p>
			</Field>
		</section>

		<section class="space-y-5 bg-muted/20 p-6">
			<h2 class="text-lg font-semibold">{m['carriers.address']()}</h2>
			<p>
				{carrier.address.street}, {carrier.address.number} - {carrier.address.city} - {carrier
					.address.state}
			</p>
			<p class="text-sm text-muted-foreground">
				{carrier.address.district} · {carrier.address.zipCode}
			</p>
		</section>
	</div>

	<section class="space-y-5">
		<div class="flex items-end justify-between gap-4">
			<div>
				<h2 class="text-2xl font-semibold">{m['carriers.fleet.title']()}</h2>
				<p class="mt-1 text-sm text-muted-foreground">{m['carriers.fleet.description']()}</p>
			</div>

			<a href={resolve('/(app)/app/carriers/[id]/fleet/new', { id: carrier.id })}>
				<Button variant="secondary">{m['carriers.fleet.create']()}</Button>
			</a>
		</div>

		{#if fleetQuery.isPending}
			<p class="rounded-3xl bg-muted/20 px-6 py-12 text-center text-sm text-muted-foreground">
				{m['carriers.fleet.loading']()}
			</p>
		{:else if fleet.length === 0}
			<p class="rounded-3xl bg-muted/20 px-6 py-12 text-center text-sm text-muted-foreground">
				{m['carriers.fleet.empty']()}
			</p>
		{:else}
			<div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
				{#each fleet as vehicle (vehicle.id)}
					<a
						href={resolve('/(app)/app/carriers/[id]/fleet/[fleetId]/edit', {
							id: carrier.id,
							fleetId: vehicle.id ?? ''
						})}
						class="group rounded-3xl bg-card p-5 transition-colors hover:bg-muted/50"
					>
						<div class="flex items-start justify-between gap-4">
							<div>
								<p class="text-xs font-semibold tracking-wide text-primary uppercase">
									{m['carriers.fleet.display_id']()}
									{vehicle.displayId ?? m['carriers.empty_value']()}
								</p>
								<h3 class="mt-2 text-lg font-semibold">
									{vehicle.carNumber || m['carriers.empty_value']()}
								</h3>
							</div>
							<ArrowRightUpBold
								class="text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
								width="1.2rem"
							/>
						</div>
						<dl class="mt-5 grid gap-3 text-sm">
							<div class="flex justify-between gap-4">
								<dt class="text-muted-foreground">{m['carriers.fleet.model']()}</dt>
								<dd class="text-right font-medium">
									{vehicle.carModel || m['carriers.empty_value']()}
								</dd>
							</div>
							<div class="flex justify-between gap-4">
								<dt class="text-muted-foreground">{m['carriers.fleet.type']()}</dt>
								<dd class="text-right font-medium">
									{vehicleTypeLabel(vehicle.vehicleType)}
								</dd>
							</div>
							<div class="flex justify-between gap-4">
								<dt class="text-muted-foreground">{m['carriers.fleet.description_field']()}</dt>
								<dd class="max-w-[65%] text-right font-medium">
									{vehicle.description || m['carriers.empty_value']()}
								</dd>
							</div>
							<div class="flex justify-between gap-4">
								<dt class="text-muted-foreground">{m['carriers.fleet.updated']()}</dt>
								<dd class="text-right font-medium">{formatDate(vehicle.updatedAt)}</dd>
							</div>
						</dl>
					</a>
				{/each}
			</div>
		{/if}
	</section>
</section>
