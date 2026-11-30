<script lang="ts">
	import AddCircleBold from '@iconify-svelte/solar/add-circle-bold';
	import AltArrowLeftBold from '@iconify-svelte/solar/alt-arrow-left-bold';
	import CloseCircleBold from '@iconify-svelte/solar/close-circle-bold';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import CarrierSelector from '$lib/components/CarrierSelector.svelte';
	import FleetSelector from '$lib/components/FleetSelector.svelte';
	import FleetCostTypePicker from '$lib/components/FleetCostTypePicker.svelte';
	import FleetCostMetadata from '$lib/components/Financial/Costs/Fleet/FleetCostMetadata.svelte';
	import { Button, CurrencyInput, Field, Input, Textarea } from '$lib/custom-bit';
	import { createCreateFleetCosts } from '$lib/orval/generated/fleet-costs/fleet-costs';
	import {
		FleetCostType,
		FuelType,
		type CreateFleetCostRequest
	} from '$lib/orval/generated/retV1.schemas';
	import { formatCurrency } from '$lib/utils/currency';
	import { m } from '$lib/paraglide/messages';
	import { superForm } from 'sveltekit-superforms/client';
	import { valibotClient } from 'sveltekit-superforms/adapters';
	import type { PageData } from './$types';
	import {
		createFleetCostSchema,
		type CreateFleetCostForm
	} from '../../_schemes/create-fleet-cost.scheme';

	let { data }: { data: PageData } = $props();
	const initialForm = $derived(data.form);
	let selectedCarrierId = $state('');
	let selectedCarrierName = $state('');
	let selectedFleetId = $state<string | null>(null);
	let selectedFleetName = $state('');
	let error = $state('');

	const mutation = createCreateFleetCosts();
	const { form, errors, submitting, enhance, validateForm } = superForm(initialForm, {
		dataType: 'json',
		validators: valibotClient(createFleetCostSchema),
		onSubmit: async ({ cancel }) => {
			cancel();
			error = '';
			if (!selectedFleetId) {
				error = m['financial.costs.select_fleet_first']();
				return;
			}
			const validation = await validateForm({ update: true });
			if (validation.valid) await save(validation.data as CreateFleetCostForm);
		}
	});

	const totalAmount = $derived(
		$form.fleetCosts.reduce((total, cost) => total + (cost.total.amount ?? 0), 0)
	);

	function createEmptyCost() {
		return {
			type: FleetCostType.Fuel,
			total: { amount: null as number | null, currency: 'BRL' },
			paidAt: '',
			description: '',
			metadata: {
				fuel: {
					liters: null,
					fuelType: FuelType.Gasoline,
					vendor: ''
				},
				repair: { vendor: '' },
				toll: { vendor: '' }
			}
		};
	}

	function selectCarrier(id: string) {
		selectedCarrierId = id;
		selectedFleetId = null;
		selectedFleetName = '';
		$form.fleetId = '';
	}

	function selectFleet(id: string) {
		selectedFleetId = id;
		$form.fleetId = id;
		error = '';
	}

	function addCost() {
		$form.fleetCosts = [...$form.fleetCosts, createEmptyCost()];
	}

	function removeCost(index: number) {
		if ($form.fleetCosts.length === 1) return;
		$form.fleetCosts = $form.fleetCosts.filter((_, costIndex) => costIndex !== index);
	}

	async function save(payload: CreateFleetCostForm) {
		if (!selectedFleetId) {
			error = m['financial.costs.select_fleet_first']();
			return;
		}

		const request: CreateFleetCostRequest = {
			fleetId: selectedFleetId,
			fleetCosts: payload.fleetCosts.map((cost) => ({
				type: cost.type,
				total: {
					amount: cost.total.amount as number,
					currency: 'BRL'
				},
				paidAt: cost.paidAt ? new Date(`${cost.paidAt}T00:00:00Z`).toISOString() : null,
				description: cost.description.trim() || null,
				metadata:
					cost.type === FleetCostType.Fuel
						? {
								fuel: {
									liters: cost.metadata.fuel?.liters as number,
									fuelType: cost.metadata.fuel
										?.fuelType as (typeof FuelType)[keyof typeof FuelType],
									vendor: cost.metadata.fuel?.vendor.trim() as string
								},
								repair: null,
								toll: null
							}
						: cost.type === FleetCostType.Repair
							? {
									fuel: null,
									repair: {
										vendor: cost.metadata.repair?.vendor.trim() as string
									},
									toll: null
								}
							: cost.type === FleetCostType.Toll
								? {
										fuel: null,
										repair: null,
										toll: {
											vendor: cost.metadata.toll?.vendor.trim() as string
										}
									}
								: null
			}))
		};

		try {
			const response = await mutation.mutateAsync({ data: request });
			if (response.status === 204) {
				await goto(resolve('/app/financial/costs'));
				return;
			}
			error = m['financial.costs.error']();
		} catch {
			error = m['financial.costs.error']();
		}
	}
</script>

<svelte:head>
	<title>{m['financial.costs.new_page_title']()}</title>
</svelte:head>

<main class="w-full max-w-full overflow-x-clip bg-background py-8 text-foreground">
	<section class="w-full max-w-7xl space-y-10 px-4 sm:px-6 lg:px-10">
		<header class="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
			<div class="space-y-3">
				<a
					href={resolve('/app/financial/costs')}
					class="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
				>
					<AltArrowLeftBold width="1rem" height="1rem" />
					{m['financial.costs.new_back']()}
				</a>
				<h1 class="text-4xl font-semibold tracking-tight sm:text-5xl">
					{m['financial.costs.new_page_title']()}
				</h1>
				<p class="max-w-2xl text-sm leading-6 text-muted-foreground">
					{m['financial.costs.new_page_description']()}
				</p>
			</div>
		</header>

		<form
			id="fleet-cost-form"
			method="post"
			action="?/createFleetCost"
			use:enhance
			class="grid w-full min-w-0 gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]"
		>
			<div class="min-w-0 space-y-6">
				<section class="rounded-3xl bg-muted/20 p-6 sm:p-8">
					<header class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
						<div>
							<h2 class="text-xl font-semibold">{m['financial.costs.select_fleet_title']()}</h2>
							<p class="mt-1 text-sm text-muted-foreground">
								{m['financial.costs.select_fleet_description']()}
							</p>
						</div>
						<span
							class="self-start rounded-full bg-muted/40 px-3 py-1 text-xs font-semibold text-muted-foreground uppercase"
						>
							{m['financial.costs.new_required']()}
						</span>
					</header>
					<div class="mt-6 grid min-w-0 grid-cols-1 gap-4 md:grid-cols-2">
						<div class="min-w-0">
							<CarrierSelector
								bind:value={selectedCarrierId}
								bind:selectedName={selectedCarrierName}
								onSelect={selectCarrier}
							/>
						</div>
						<div class="min-w-0">
							<FleetSelector
								carrierId={selectedCarrierId}
								bind:value={selectedFleetId}
								bind:selectedName={selectedFleetName}
								onSelect={selectFleet}
							/>
						</div>
					</div>
					{#if $errors.fleetId}<p class="mt-3 text-sm text-destructive">
							{$errors.fleetId[0]}
						</p>{/if}
				</section>

				{#each $form.fleetCosts as cost, index (index)}
					<section class="rounded-3xl bg-muted/20 p-6 sm:p-8">
						<div class="flex items-center justify-between gap-4">
							<h2 class="text-xl font-semibold">
								{m['financial.costs.post_title']({ number: index + 1 })}
							</h2>
							{#if $form.fleetCosts.length > 1}
								<Button
									type="button"
									variant="ghost"
									size="sm"
									aria-label={m['financial.costs.remove_post']()}
									onclick={() => removeCost(index)}
								>
									<CloseCircleBold width="1rem" height="1rem" />
								</Button>
							{/if}
						</div>

						<FleetCostTypePicker
							bind:value={$form.fleetCosts[index].type}
							name={`fleetCosts.${index}.type`}
							error={$errors.fleetCosts?.[index]?.type?.[0]}
						/>

						<FleetCostMetadata
							costType={$form.fleetCosts[index].type}
							bind:value={$form.fleetCosts[index].metadata}
							namePrefix={`fleetCosts.${index}.metadata`}
							errors={$errors.fleetCosts?.[index]?.metadata}
						/>

						<div class="mt-6 grid gap-4 md:grid-cols-2">
							<div class="rounded-2xl bg-background/40 p-4">
								<p class="text-xs font-semibold tracking-[0.1em] text-muted-foreground uppercase">
									{m['financial.costs.amount']()}
								</p>
								<CurrencyInput
									value={$form.fleetCosts[index].total.amount}
									onValueChange={(value) => ($form.fleetCosts[index].total.amount = value)}
									currencySymbol="R$"
									class="mt-2 h-auto border-0 bg-transparent py-0 pl-8! text-3xl! font-semibold"
									placeholder="0,00"
								/>
							</div>
							<Field label={m['financial.costs.paid_at']()} name={`fleetCosts.${index}.paidAt`}>
								<Input
									bind:value={$form.fleetCosts[index].paidAt}
									id={`paidAt-${index}`}
									type="date"
								/>
							</Field>
							<Field
								label={m['financial.costs.description_label']()}
								name={`fleetCosts.${index}.description`}
								class="md:col-span-2"
							>
								<Textarea
									bind:value={$form.fleetCosts[index].description}
									id={`description-${index}`}
									placeholder={m['financial.costs.description_placeholder']()}
									rows={4}
								/>
							</Field>
						</div>
					</section>
				{/each}

				<Button type="button" variant="ghost" class="w-full gap-2" onclick={addCost}>
					<AddCircleBold width="1.1rem" height="1.1rem" />
					{m['financial.costs.add_post']()}
				</Button>

				{#if error}<p class="text-sm text-destructive" role="alert">{error}</p>{/if}
			</div>

			<div class="w-full min-w-0 xl:sticky xl:top-24 xl:self-start">
				<aside class="min-w-0 space-y-6">
					<section class="rounded-3xl bg-muted/20 p-6">
						<h2 class="text-xl font-semibold">{m['financial.costs.new_overview_title']()}</h2>
						<dl class="mt-6 space-y-4 text-sm">
							<div class="flex items-start justify-between gap-4">
								<dt class="text-muted-foreground">{m['financial.costs.new_selected_fleet']()}</dt>
								<dd class="max-w-50 text-right font-medium wrap-break-word">
									{selectedFleetName || m['financial.costs.new_not_selected']()}
								</dd>
							</div>
							<div class="flex items-start justify-between gap-4">
								<dt class="text-muted-foreground">{m['financial.costs.new_post_count']()}</dt>
								<dd class="text-right font-medium">{$form.fleetCosts.length}</dd>
							</div>
						</dl>

						<div class="mt-6 rounded-2xl bg-background/40 p-4">
							<p
								class="text-xs font-semibold tracking-[0.1em] whitespace-nowrap text-muted-foreground uppercase"
							>
								{m['financial.costs.new_total']()}
							</p>
							<p class="mt-2 text-3xl font-semibold">{formatCurrency(totalAmount)}</p>
						</div>

						<div class="flex flex-col gap-3">
							<Button
								type="submit"
								form="fleet-cost-form"
								class="mt-4 w-full"
								disabled={$submitting || mutation.isPending}
							>
								{#if $submitting || mutation.isPending}
									{m['financial.costs.saving']()}
								{:else}
									{m['financial.costs.save']()}
								{/if}
							</Button>

							<a
								href={resolve('/app/financial/costs')}
								class="inline-flex h-11 w-full items-center justify-center rounded-full bg-muted
							px-5 text-sm font-medium hover:bg-muted/70"
							>
								{m['financial.costs.new_cancel']()}
							</a>
						</div>
					</section>
				</aside>
			</div>
		</form>
	</section>
</main>
