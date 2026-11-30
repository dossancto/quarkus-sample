<script lang="ts">
	import BoxBold from '@iconify-svelte/solar/box-bold';
	import CheckCircleBold from '@iconify-svelte/solar/check-circle-bold';
	import ClipboardListBold from '@iconify-svelte/solar/clipboard-list-bold';
	import DeliveryBold from '@iconify-svelte/solar/delivery-bold';
	import Radar2Bold from '@iconify-svelte/solar/radar-2-bold';
	import Routing2Bold from '@iconify-svelte/solar/routing-2-bold';
	import ScaleBold from '@iconify-svelte/solar/scale-bold';
	import { Button, Dialog } from '$lib/custom-bit';
	import { createApproveExternalDelivery } from '$lib/orval/generated/deliveries/deliveries';
	import { DeliveryStatus, FleetTrunkType } from '$lib/orval/generated/retV1.schemas';
	import { m } from '$lib/paraglide/messages';
	import { translateDeliveryStatus } from '../../../../(app)/app/trips/_utils/status-translations';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
	let approveDialogOpen = $state(false);
	let approved = $state(false);
	let error = $state('');
	let currentStatus = $state<DeliveryStatus>(data.delivery.status);

	const approveMutation = createApproveExternalDelivery();
	const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
	const canApprove = $derived(currentStatus === DeliveryStatus.Quote);

	function formatPrice(value?: number | string) {
		return currency.format(Number(value ?? 0));
	}

	function formatQuantity(value?: number | string) {
		return new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 }).format(Number(value ?? 0));
	}

	function unitsSummary() {
		const units = data.delivery.units;
		const parts = [];

		if (Number(units?.unitCount ?? 0) > 0) {
			parts.push(`${formatQuantity(units?.unitCount)} ${m['deliveries.list.units']()}`);
		}

		if (Number(units?.grossWeight ?? 0) > 0) {
			parts.push(`${formatQuantity(units?.grossWeight)} kg`);
		}

		if (Number(units?.totalVolume ?? 0) > 0) {
			parts.push(`${formatQuantity(units?.totalVolume)} m³`);
		}

		return parts.join(' · ') || m['deliveries.external.not_defined']();
	}

	function trunkTypeLabel() {
		return data.delivery.trunkType === FleetTrunkType.Refrigerated
			? m['carriers.fleet.trunk.refrigerated']()
			: m['carriers.fleet.trunk.dry']();
	}

	async function approve() {
		error = '';

		try {
			const response = await approveMutation.mutateAsync({
				externalDeliveryLinkId: data.externalDeliveryLinkId
			});

			if (response.status === 204) {
				approved = true;
				currentStatus = DeliveryStatus.ClientApproved;
				return;
			}

			error = m['deliveries.external.approve_error']();
		} catch {
			error = m['deliveries.external.approve_error']();
		}
	}
</script>

<svelte:head>
	<title>{m['deliveries.external.title']()}</title>
</svelte:head>

<main class="w-full max-w-full bg-background px-4 py-8 text-foreground sm:px-6 lg:px-8">
	<header class="mb-10 flex flex-col gap-6 xl:flex-row xl:items-start xl:justify-between">
		<div class="space-y-3">
			<p class="inline-flex items-center gap-2 text-sm font-semibold text-primary">
				<DeliveryBold width="1.1rem" height="1.1rem" />
				{m['deliveries.external.tracking']()}
				{data.delivery.displayId}
			</p>
			<h1 class="text-4xl font-semibold tracking-tight sm:text-5xl">
				{m['deliveries.external.title']()}
			</h1>
			<p class="max-w-xl text-sm text-muted-foreground">
				{m['deliveries.external.description']()}
			</p>
		</div>
		<span
			class="self-start rounded-full bg-muted/40 px-4 py-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase"
		>
			{translateDeliveryStatus(currentStatus)}
		</span>
	</header>

	{#if approved}
		<div class="mb-6 flex items-start gap-3 rounded-3xl bg-emerald-500/10 p-5 text-emerald-600">
			<CheckCircleBold width="1.4rem" height="1.4rem" class="mt-0.5 shrink-0" />
			<div>
				<p class="font-semibold">{m['deliveries.external.approved_title']()}</p>
				<p class="mt-1 text-sm text-emerald-700/80">
					{m['deliveries.external.approved_message']()}
				</p>
			</div>
		</div>
	{:else if !canApprove}
		<div class="mb-6 rounded-3xl bg-muted/20 p-5 text-sm text-muted-foreground">
			{m['deliveries.external.read_only_message']()}
		</div>
	{/if}

	<div class="grid w-full min-w-0 gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
		<div class="min-w-0 space-y-6">
			<section class="rounded-3xl bg-muted/20 p-6 sm:p-8">
				<header>
					<h2 class="text-xl font-semibold">{m['deliveries.new.client_title']()}</h2>
					<p class="text-sm text-muted-foreground">{m['deliveries.external.client']()}</p>
				</header>
				<div class="mt-6 rounded-2xl bg-background/40 p-4">
					<p class="font-semibold">{data.delivery.clientName}</p>
				</div>
			</section>

			<section class="rounded-3xl bg-muted/20 p-6 sm:p-8">
				<header>
					<h2 class="text-xl font-semibold">{m['deliveries.new.route_title']()}</h2>
					<p class="text-sm text-muted-foreground">{m['deliveries.new.route_description']()}</p>
				</header>

				<div class="mt-6 grid gap-3 md:grid-cols-2">
					<div class="rounded-2xl p-4">
						<span
							class="flex items-center gap-2 text-xs font-semibold text-muted-foreground uppercase"
						>
							<span class="size-1.5 rounded-full bg-primary"></span>
							{m['deliveries.external.origin']()}
						</span>
						<p class="mt-3 text-base font-medium">{data.delivery.collectPoint}</p>
					</div>
					<div class="rounded-2xl p-4">
						<span
							class="flex items-center gap-2 text-xs font-semibold text-muted-foreground uppercase"
						>
							<span class="size-1.5 rounded-full bg-primary"></span>
							{m['deliveries.external.destination']()}
						</span>
						<p class="mt-3 text-base font-medium">{data.delivery.deliveryPoint}</p>
					</div>
				</div>

				<div class="mt-3 flex items-start gap-3 rounded-2xl bg-muted/20 p-4">
					<span
						class="mt-0.5 grid size-10 shrink-0 place-items-center rounded-full bg-muted/40 text-muted-foreground"
					>
						<Radar2Bold width="1.1rem" height="1.1rem" />
					</span>
					<div>
						<p class="text-xs font-semibold whitespace-nowrap text-muted-foreground uppercase">
							{m['deliveries.external.distance']()}
						</p>
						<p class="mt-1 text-xl font-semibold">
							{formatQuantity(data.delivery.distance)}
							<span class="text-sm font-medium text-muted-foreground">km</span>
						</p>
					</div>
				</div>
			</section>

			<section class="rounded-3xl p-6 sm:p-8">
				<header>
					<h2 class="text-xl font-semibold">{m['deliveries.new.units_title']()}</h2>
					<p class="text-sm text-muted-foreground">{m['deliveries.new.units_description']()}</p>
				</header>

				<div class="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
					<div class="rounded-2xl bg-muted/20 p-4">
						<span class="flex items-center justify-between gap-3">
							<span
								class="text-xs font-semibold tracking-[0.1em] whitespace-nowrap text-muted-foreground uppercase"
							>
								{m['deliveries.new.unit_count']()}
							</span>
							<ClipboardListBold width="1rem" height="1rem" class="text-muted-foreground" />
						</span>
						<span class="mt-3 flex items-baseline gap-1">
							<span class="text-2xl font-semibold"
								>{formatQuantity(data.delivery.units?.unitCount)}</span
							>
							<span class="text-xs font-medium text-muted-foreground"
								>{m['deliveries.new.units']()}</span
							>
						</span>
						<span class="mt-3 block h-0.5 rounded-full bg-primary/70"></span>
					</div>

					<div class="rounded-2xl bg-muted/20 p-4">
						<span class="flex items-center justify-between gap-3">
							<span
								class="text-xs font-semibold tracking-[0.1em] whitespace-nowrap text-muted-foreground uppercase"
							>
								{m['deliveries.new.gross_weight']()}
							</span>
							<ScaleBold width="1rem" height="1rem" class="text-muted-foreground" />
						</span>
						<span class="mt-3 flex items-baseline gap-1">
							<span class="text-2xl font-semibold"
								>{formatQuantity(data.delivery.units?.grossWeight)}</span
							>
							<span class="text-xs font-medium text-muted-foreground">kg</span>
						</span>
						<span class="mt-3 block h-0.5 rounded-full bg-primary/70"></span>
					</div>

					<div class="rounded-2xl bg-muted/20 p-4">
						<span class="flex items-center justify-between gap-3">
							<span
								class="text-xs font-semibold tracking-[0.1em] whitespace-nowrap text-muted-foreground uppercase"
							>
								{m['deliveries.new.total_volume']()}
							</span>
							<BoxBold width="1rem" height="1rem" class="text-muted-foreground" />
						</span>
						<span class="mt-3 flex items-baseline gap-1">
							<span class="text-2xl font-semibold"
								>{formatQuantity(data.delivery.units?.totalVolume)}</span
							>
							<span class="text-xs font-medium text-muted-foreground">m³</span>
						</span>
						<span class="mt-3 block h-0.5 rounded-full bg-primary/70"></span>
					</div>
				</div>

				<div class="mt-3 flex items-start gap-3 rounded-2xl bg-muted/20 p-4">
					<span
						class="mt-0.5 grid size-10 shrink-0 place-items-center rounded-full bg-muted/40 text-muted-foreground"
					>
						<BoxBold width="1.1rem" height="1.1rem" />
					</span>
					<div>
						<p class="text-xs font-semibold whitespace-nowrap text-muted-foreground uppercase">
							{m['deliveries.new.unit']()}
						</p>
						<p class="mt-1 font-semibold">{trunkTypeLabel()}</p>
					</div>
				</div>
			</section>

			<section class="rounded-3xl p-6 sm:p-8">
				<header>
					<h2 class="text-xl font-semibold">{m['deliveries.new.additional_title']()}</h2>
					<p class="text-sm text-muted-foreground">
						{m['deliveries.new.additional_description']()}
					</p>
				</header>

				<dl class="mt-6 space-y-4 text-sm">
					<div class="rounded-2xl bg-muted/20 p-4">
						<dt class="text-xs font-semibold text-muted-foreground uppercase">
							{m['deliveries.external.invoice']()}
						</dt>
						<dd class="mt-1 font-medium">
							{data.delivery.invoice || m['deliveries.external.not_defined']()}
						</dd>
					</div>
					<div class="rounded-2xl bg-muted/20 p-4">
						<dt class="text-xs font-semibold text-muted-foreground uppercase">
							{m['deliveries.external.description_label']()}
						</dt>
						<dd class="mt-1 font-medium">{data.delivery.description}</dd>
					</div>
					<div class="rounded-2xl bg-muted/20 p-4">
						<dt class="text-xs font-semibold text-muted-foreground uppercase">
							{m['deliveries.external.notes']()}
						</dt>
						<dd class="mt-1 whitespace-pre-line">
							{data.delivery.additionalInformation || m['deliveries.external.not_defined']()}
						</dd>
					</div>
				</dl>
			</section>
		</div>

		<aside class="w-full min-w-0 space-y-6 xl:sticky xl:top-8 xl:self-start">
			<section class="rounded-3xl bg-muted/20 p-6">
				<header class="flex items-center justify-between gap-3">
					<h2 class="text-xl font-semibold">{m['deliveries.new.overview_title']()}</h2>
					<Routing2Bold width="1.25rem" height="1.25rem" class="text-muted-foreground" />
				</header>

				<dl class="mt-6 space-y-4 text-sm">
					<div class="flex items-start justify-between gap-4">
						<dt class="text-muted-foreground">{m['deliveries.external.status']()}</dt>
						<dd class="text-right font-medium">{translateDeliveryStatus(currentStatus)}</dd>
					</div>
					<div class="flex items-start justify-between gap-4">
						<dt class="text-muted-foreground">{m['deliveries.external.client']()}</dt>
						<dd class="max-w-50 text-right font-medium wrap-break-word">
							{data.delivery.clientName}
						</dd>
					</div>
					<div class="flex items-start justify-between gap-4">
						<dt class="text-muted-foreground">{m['deliveries.external.origin']()}</dt>
						<dd class="max-w-50 text-right font-medium wrap-break-word">
							{data.delivery.collectPoint}
						</dd>
					</div>
					<div class="flex items-start justify-between gap-4">
						<dt class="text-muted-foreground">{m['deliveries.external.destination']()}</dt>
						<dd class="max-w-50 text-right font-medium wrap-break-word">
							{data.delivery.deliveryPoint}
						</dd>
					</div>
					<div class="flex items-start justify-between gap-4">
						<dt class="text-muted-foreground">{m['deliveries.external.units']()}</dt>
						<dd class="text-right font-medium">{unitsSummary()}</dd>
					</div>
				</dl>

				<div class="mt-6 rounded-2xl bg-background/40 p-4">
					<p
						class="text-xs font-semibold tracking-[0.1em] whitespace-nowrap text-muted-foreground uppercase"
					>
						{m['deliveries.external.price']()}
					</p>
					<p class="mt-2 text-3xl font-semibold">{formatPrice(data.delivery.price)}</p>
				</div>

				{#if error}
					<p class="mt-4 text-sm text-destructive" role="alert">{error}</p>
				{/if}

				{#if canApprove}
					<Button
						type="button"
						class="mt-6 w-full gap-2"
						disabled={approveMutation.isPending}
						onclick={() => (approveDialogOpen = true)}
					>
						<CheckCircleBold width="1.2rem" height="1.2rem" />
						{m['deliveries.external.approve']()}
					</Button>
				{/if}
			</section>
		</aside>
	</div>
</main>

<Dialog bind:open={approveDialogOpen} title={m['deliveries.external.approve_confirm_title']()}>
	<div class="space-y-4">
		<div>
			<h2 class="text-start text-lg font-semibold">
				{m['deliveries.external.approve_confirm_title']()}
			</h2>
			<p class="mt-1 text-start text-sm text-muted-foreground">
				{m['deliveries.external.approve_confirm_message']()}
			</p>
		</div>
		<div class="flex flex-col gap-2 sm:flex-row">
			<Button variant="outline" onclick={() => (approveDialogOpen = false)}>
				{m['deliveries.external.approve_cancel']()}
			</Button>
			<Button
				disabled={approveMutation.isPending}
				onclick={() => {
					approveDialogOpen = false;
					approve();
				}}
			>
				{m['deliveries.external.approve_confirm']()}
			</Button>
		</div>
	</div>
</Dialog>
