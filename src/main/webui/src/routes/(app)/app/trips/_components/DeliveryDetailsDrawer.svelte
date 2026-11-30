<script lang="ts">
	import { Button, Drawer } from '$lib/custom-bit';
	import type { GetTripDetailsUsecaseResponseDelivery } from '$lib/orval/generated/retV1.schemas';
	import { m } from '$lib/paraglide/messages';
	import { translateDeliveryStatus } from '../_utils/status-translations';

	interface Props {
		open?: boolean;
		delivery: GetTripDetailsUsecaseResponseDelivery | null;
	}

	let { open = $bindable(false), delivery }: Props = $props();

	function formatPrice(value: number) {
		return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
	}
</script>

<Drawer
	bind:open
	title={m['trips.inprogress.delivery_details']()}
	direction="right"
	mobileDirection="bottom"
	class="p-6 sm:p-8"
>
	{#if delivery}
		<div class="space-y-6">
			<header class="flex items-start justify-between gap-4">
				<div>
					<p class="text-sm font-bold text-primary">
						E-{(delivery.id ?? '').slice(0, 8)}
					</p>
					<h2 class="mt-2 text-2xl font-semibold">{delivery.clientName}</h2>
					<p class="mt-1 text-sm text-muted-foreground">
						{translateDeliveryStatus(delivery.status)}
					</p>
				</div>
				<Button type="button" variant="ghost" size="sm" onclick={() => (open = false)}>
					{m['trips.inprogress.close_details']()}
				</Button>
			</header>
			<section class="space-y-4 rounded-2xl bg-muted/20 p-4 text-sm">
				<div>
					<p class="text-xs text-muted-foreground">{m['trips.inprogress.collect_point']()}</p>
					<p class="mt-1 font-medium">{delivery.collectPoint}</p>
				</div>
				<div>
					<p class="text-xs text-muted-foreground">{m['trips.inprogress.delivery_point']()}</p>
					<p class="mt-1 font-medium">{delivery.deliveryPoint}</p>
				</div>
			</section>
			<div class="grid grid-cols-2 gap-4 text-sm">
				<div>
					<p class="text-muted-foreground">{m['trips.inprogress.price']()}</p>
					<p class="mt-1 font-semibold">{formatPrice(Number(delivery.price ?? 0))}</p>
				</div>
				<div>
					<p class="text-muted-foreground">{m['trips.inprogress.distance']()}</p>
					<p class="mt-1 font-semibold">{delivery.distance} km</p>
				</div>
			</div>
			{#if delivery.description}
				<div>
					<p class="text-sm text-muted-foreground">{m['trips.inprogress.description_label']()}</p>
					<p class="mt-1 text-sm">{delivery.description}</p>
				</div>
			{/if}
		</div>
	{/if}
</Drawer>
