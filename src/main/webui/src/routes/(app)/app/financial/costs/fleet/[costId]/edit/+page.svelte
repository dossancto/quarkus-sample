<script lang="ts">
	import AltArrowLeftBold from '@iconify-svelte/solar/alt-arrow-left-bold';
	import TrashBinTrashBold from '@iconify-svelte/solar/trash-bin-trash-bold';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import CarrierSelector from '$lib/components/CarrierSelector.svelte';
	import FleetSelector from '$lib/components/FleetSelector.svelte';
	import FleetCostTypePicker from '$lib/components/FleetCostTypePicker.svelte';
	import FleetCostMetadata from '$lib/components/Financial/Costs/Fleet/FleetCostMetadata.svelte';
	import { Button, ConfirmDialog, CurrencyInput, Field, Input, Textarea } from '$lib/custom-bit';
	import {
		createDeleteFleetCost,
		createUpdateFleetCost
	} from '$lib/orval/generated/fleet-costs/fleet-costs';
	import {
		FleetCostType,
		type FuelType,
		type UpdateFleetCostRequest
	} from '$lib/orval/generated/retV1.schemas';
	import { formatCurrency } from '$lib/utils/currency';
	import { m } from '$lib/paraglide/messages';
	import { superForm } from 'sveltekit-superforms/client';
	import { valibotClient } from 'sveltekit-superforms/adapters';
	import type { PageData } from './$types';
	import { editFleetCostSchema, type EditFleetCostForm } from './_schemes/edit-fleet-cost.scheme';

	let { data }: { data: PageData } = $props();
	const initialForm = $derived(data.form);
	let error = $state('');
	let deleteOpen = $state(false);
	const updateMutation = createUpdateFleetCost();
	const deleteMutation = createDeleteFleetCost();

	const { form, errors, submitting, enhance, validateForm } = superForm(initialForm, {
		dataType: 'json',
		validators: valibotClient(editFleetCostSchema),
		onSubmit: async ({ cancel }) => {
			cancel();
			error = '';
			const validation = await validateForm({ update: true });
			if (validation.valid) await save(validation.data as EditFleetCostForm);
		}
	});

	function typeLabel() {
		if (data.cost.type === FleetCostType.Toll) return m['financial.costs.toll']();
		if (data.cost.type === FleetCostType.Repair) return m['financial.costs.repair']();
		return m['financial.costs.fuel']();
	}

	async function save(payload: EditFleetCostForm) {
		const request: UpdateFleetCostRequest = {
			total: {
				amount: payload.total.amount as number,
				currency: 'BRL'
			},
			paidAt: new Date(`${payload.paidAt}T00:00:00Z`).toISOString(),
			description: payload.description.trim() || null,
			metadata:
				data.cost.type === FleetCostType.Fuel
					? {
							fuel: {
								liters: payload.metadata.fuel?.liters as number,
								fuelType: payload.metadata.fuel?.fuelType as FuelType,
								vendor: payload.metadata.fuel?.vendor.trim() as string
							},
							repair: null,
							toll: null
						}
					: data.cost.type === FleetCostType.Repair
						? {
								fuel: null,
								repair: { vendor: payload.metadata.repair?.vendor.trim() as string },
								toll: null
							}
						: data.cost.type === FleetCostType.Toll
							? {
									fuel: null,
									repair: null,
									toll: { vendor: payload.metadata.toll?.vendor.trim() as string }
								}
							: null
		};

		try {
			const response = await updateMutation.mutateAsync({
				costId: data.cost.id,
				data: request
			});
			if (response.status === 204) {
				await goto(resolve('/app/financial/costs/fleet'));
				return;
			}
			error = m['financial.costs.edit_error']();
		} catch {
			error = m['financial.costs.edit_error']();
		}
	}

	async function deleteCost() {
		error = '';
		try {
			const response = await deleteMutation.mutateAsync({ costId: data.cost.id });
			if (response.status === 204) {
				await goto(resolve('/app/financial/costs/fleet'));
				return;
			}
			error = m['financial.costs.delete_error']();
		} catch {
			error = m['financial.costs.delete_error']();
		}
	}
</script>

<svelte:head>
	<title>{m['financial.costs.edit_title']()}</title>
</svelte:head>

<main class="min-h-full w-full max-w-full overflow-x-clip bg-background py-8 text-foreground">
	<section class="w-full max-w-7xl space-y-10 px-4 sm:px-6 lg:px-10">
		<header class="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
			<div class="space-y-3">
				<a
					href={resolve('/app/financial/costs/fleet')}
					class="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
				>
					<AltArrowLeftBold width="1rem" height="1rem" />
					{m['financial.costs.edit_back']()}
				</a>
				<h1 class="text-4xl font-semibold tracking-tight sm:text-5xl">
					{m['financial.costs.edit_title']()}
				</h1>
				<p class="max-w-2xl text-sm leading-6 text-muted-foreground">
					{m['financial.costs.edit_description']()}
				</p>
			</div>
		</header>

		<form
			id="edit-fleet-cost-form"
			method="post"
			action="?/updateFleetCost"
			use:enhance
			class="grid w-full min-w-0 gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]"
		>
			<div class="min-w-0 space-y-6">
				<section class="rounded-3xl bg-muted/20 p-6 sm:p-8">
					<header class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
						<div>
							<h2 class="text-xl font-semibold">{m['financial.costs.select_fleet_title']()}</h2>
							<p class="mt-1 text-sm text-muted-foreground">
								{m['financial.costs.edit_fleet_locked']()}
							</p>
						</div>
						<span
							class="self-start rounded-full bg-muted/40 px-3 py-1 text-xs font-semibold text-muted-foreground uppercase"
						>
							{m['financial.costs.disabled']()}
						</span>
					</header>
					<div class="mt-6 grid gap-4 md:grid-cols-2">
						<CarrierSelector
							value={data.cost.carrierId}
							selectedName={data.cost.carrierName}
							disabled
						/>
						<FleetSelector
							carrierId={data.cost.carrierId}
							value={data.cost.fleetId}
							selectedName={data.cost.fleetName}
							disabled
						/>
					</div>
				</section>

				<section class="rounded-3xl bg-muted/20 p-6 sm:p-8">
					<div class="flex items-center justify-between gap-4">
						<h2 class="text-xl font-semibold">{m['financial.costs.post_title']({ number: 1 })}</h2>
						<span
							class="rounded-full bg-muted/40 px-3 py-1 text-xs font-semibold text-muted-foreground uppercase"
						>
							{m['financial.costs.disabled']()}
						</span>
					</div>

					<FleetCostTypePicker value={data.cost.type} disabled />

					<FleetCostMetadata
						costType={data.cost.type}
						bind:value={$form.metadata}
						namePrefix="metadata"
						errors={$errors.metadata}
					/>

					<div class="mt-6 grid gap-4 md:grid-cols-2">
						<div class="rounded-2xl bg-background/40 p-4">
							<p class="text-xs font-semibold tracking-[0.1em] text-muted-foreground uppercase">
								{m['financial.costs.amount']()}
							</p>
							<CurrencyInput
								value={$form.total.amount}
								onValueChange={(value) => ($form.total.amount = value)}
								currencySymbol="R$"
								class="mt-2 h-auto border-0 bg-transparent py-0 pl-8! text-3xl! font-semibold"
								placeholder="0,00"
							/>
							{#if $errors.total?.amount}<p class="mt-2 text-sm text-destructive">
									{$errors.total.amount[0]}
								</p>{/if}
						</div>
						<Field label={m['financial.costs.paid_at']()} name="paidAt">
							<Input bind:value={$form.paidAt} type="date" />
							{#if $errors.paidAt}<p class="text-sm text-destructive">{$errors.paidAt[0]}</p>{/if}
						</Field>
						<Field
							label={m['financial.costs.description_label']()}
							name="description"
							class="md:col-span-2"
						>
							<Textarea
								bind:value={$form.description}
								placeholder={m['financial.costs.description_placeholder']()}
								rows={5}
							/>
						</Field>
					</div>
				</section>

				{#if error}<p class="text-sm text-destructive" role="alert">{error}</p>{/if}
			</div>

			<div class="w-full min-w-0 xl:sticky xl:top-24 xl:self-start">
				<aside class="rounded-3xl bg-muted/20 p-6">
					<h2 class="text-xl font-semibold">{m['financial.costs.edit_overview_title']()}</h2>
					<dl class="mt-6 space-y-4 text-sm">
						<div class="flex items-start justify-between gap-4">
							<dt class="text-muted-foreground">{m['financial.costs.type']()}</dt>
							<dd class="text-right font-medium">{typeLabel()}</dd>
						</div>
						<div class="flex items-start justify-between gap-4">
							<dt class="text-muted-foreground">{m['financial.costs.amount']()}</dt>
							<dd class="text-right font-medium">{formatCurrency($form.total.amount)}</dd>
						</div>
					</dl>
					<Button
						type="submit"
						form="edit-fleet-cost-form"
						class="mt-6 w-full"
						disabled={$submitting || updateMutation.isPending}
					>
						{m['financial.costs.save']()}
					</Button>
					<Button
						type="button"
						variant="destructive"
						class="mt-3 w-full gap-2"
						disabled={deleteMutation.isPending}
						onclick={() => (deleteOpen = true)}
					>
						<TrashBinTrashBold width="1.1rem" height="1.1rem" />
						{m['financial.costs.delete']()}
					</Button>
				</aside>
			</div>
		</form>
	</section>
</main>

<ConfirmDialog
	bind:open={deleteOpen}
	title={m['financial.costs.delete_title']()}
	message={m['financial.costs.delete_message']({ name: typeLabel() })}
	confirmLabel={m['financial.costs.delete']()}
	cancelLabel={m['financial.costs.cancel']()}
	onconfirm={deleteCost}
/>
