<script lang="ts">
	import { goto } from '$app/navigation';
	import AddressInput from '$lib/components/inputs/AddressInput.svelte';
	import CarrierTypePicker from '$lib/components/CarrierTypePicker.svelte';
	import { Button, DocumentInput, Field, Input, PhoneInput } from '$lib/custom-bit';
	import { createUpdateCarrier } from '$lib/orval/generated/carriers/carriers';
	import { m } from '$lib/paraglide/messages.js';
	import { superForm } from 'sveltekit-superforms/client';
	import { valibotClient } from 'sveltekit-superforms/adapters';
	import type { PageData } from './$types';
	import { carrierSchema } from '../../_schemes/carrier.scheme';

	let { data }: { data: PageData } = $props();
	let error = $state('');
	const updateCarrierMutation = createUpdateCarrier();
	const { form, errors, submitting, enhance } = superForm(data.form, {
		dataType: 'json',
		validators: valibotClient(carrierSchema),
		onSubmit: async ({ cancel }) => {
			cancel();
			error = '';
			const payload = structuredClone($form);
			payload.document = payload.document.replace(/\D/g, '');
			payload.phoneNumber = payload.phoneNumber.replace(/\D/g, '');
			payload.address.zipCode = payload.address.zipCode.replace(/\D/g, '');
			try {
				const response = await updateCarrierMutation.mutateAsync({
					carrierId: data.id,
					data: payload
				});
				if (response.status === 204) {
					await goto(`/app/carriers/${data.id}`);
					return;
				}
				error = m['carriers.error']();
			} catch {
				error = m['carriers.error']();
			}
		}
	});
</script>

<svelte:head><title>{m['carriers.edit']()}</title></svelte:head>

<section class="max-w-full space-y-8 p-4 text-foreground sm:p-6 lg:p-10">
	<header class="space-y-3">
		<a href={`/app/carriers/${data.id}`} class="text-sm text-muted-foreground hover:text-foreground"
			>← {m['carriers.back']()}</a
		>
		<h1 class="text-3xl font-semibold">{m['carriers.edit']()}</h1>
	</header>
	<form method="post" action="?/updateCarrier" use:enhance class="max-w-full space-y-8">
		<div class="grid gap-8 lg:grid-cols-2">
			<section class="space-y-5 bg-muted/20 p-6">
				<h2 class="text-lg font-semibold">{m['carriers.new.basic_information']()}</h2>
				<div class="grid gap-5">
					<Field label={m['carriers.new.name']()} name="name"
						><Input bind:value={$form.name} name="name" required />{#if $errors.name}<p
								class="text-sm text-destructive"
							>
								{$errors.name[0]}
							</p>{/if}</Field
					>
					<Field label={m['carriers.new.document']()} name="document"
						><DocumentInput
							bind:value={$form.document}
							name="document"
							required
						/>{#if $errors.document}<p class="text-sm text-destructive">
								{$errors.document[0]}
							</p>{/if}</Field
					>
					<Field label={m['carriers.new.email']()} name="email"
						><Input
							bind:value={$form.email}
							name="email"
							type="email"
							required
						/>{#if $errors.email}<p class="text-sm text-destructive">
								{$errors.email[0]}
							</p>{/if}</Field
					>
					<Field label={m['carriers.new.phone']()} name="phoneNumber"
						><PhoneInput
							bind:value={$form.phoneNumber}
							name="phoneNumber"
							required
						/>{#if $errors.phoneNumber}<p class="text-sm text-destructive">
								{$errors.phoneNumber[0]}
							</p>{/if}</Field
					>
					<Field label={m['carriers.new.contact']()} name="contactName"
						><Input
							bind:value={$form.contactName}
							name="contactName"
							required
						/>{#if $errors.contactName}<p class="text-sm text-destructive">
								{$errors.contactName[0]}
							</p>{/if}</Field
					>
				</div>
			</section>
			<section class="space-y-5 bg-muted/20 p-6">
				<CarrierTypePicker bind:value={$form.type} />
			</section>
			<section class="space-y-5 bg-muted/20 p-6">
				<AddressInput bind:value={$form.address} />
			</section>
		</div>
		{#if error}<p class="text-sm text-destructive" role="alert">{error}</p>{/if}
		<Button type="submit" disabled={$submitting || updateCarrierMutation.isPending}
			>{$submitting || updateCarrierMutation.isPending
				? m['carriers.saving']()
				: m['carriers.save']()}</Button
		>
	</form>
</section>
