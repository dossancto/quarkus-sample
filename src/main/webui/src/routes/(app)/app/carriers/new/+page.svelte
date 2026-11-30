<script lang="ts">
	import { goto } from '$app/navigation';
	import AddressInput from '$lib/components/inputs/AddressInput.svelte';
	import CarrierTypePicker from '$lib/components/CarrierTypePicker.svelte';
	import { Button, DocumentInput, Field, Input, PhoneInput } from '$lib/custom-bit';
	import { createCreateCarrier } from '$lib/orval/generated/carriers/carriers';
	import { m } from '$lib/paraglide/messages.js';
	import { superForm } from 'sveltekit-superforms/client';
	import { valibotClient } from 'sveltekit-superforms/adapters';
	import type { PageData } from './$types';
	import { carrierSchema } from '../_schemes/carrier.scheme';

	let { data }: { data: PageData } = $props();
	let error = $state('');
	const createCarrierMutation = createCreateCarrier();
	const { form, errors, submitting, enhance } = superForm(data.form, {
		dataType: 'json',
		validators: valibotClient(carrierSchema),
		onSubmit: async ({ cancel }) => {
			cancel();
			error = '';

			const payload = structuredClone($form);
			payload.document = payload.document;
			payload.phoneNumber = payload.phoneNumber.replace(/\D/g, '');
			payload.address.zipCode = payload.address.zipCode.replace(/\D/g, '');

			try {
				const response = await createCarrierMutation.mutateAsync({ data: payload });

				if (response.status === 201) {
					await goto('/app/carriers');
					return;
				}

				error = m['carriers.new.error']();
			} catch {
				error = m['carriers.new.error']();
			}
		}
	});
</script>

<svelte:head>
	<title>{m['carriers.new.title']()}</title>
</svelte:head>

<main class="min-h-screen bg-background px-4 py-8 text-foreground sm:px-6 lg:px-10">
	<header class="mb-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
		<div class="space-y-3">
			<a class="text-sm text-muted-foreground" href="/app/carriers">
				<span aria-hidden="true">←</span>
				{m['carriers.new.back']()}
			</a>
			<h1 class="text-3xl font-semibold">{m['carriers.new.title']()}</h1>
			<p class="max-w-2xl text-sm text-muted-foreground">{m['carriers.new.description']()}</p>
		</div>
		<div class="flex items-center gap-3">
			<Button type="button" variant="ghost" onclick={() => goto('/app/carriers')}>
				{m['carriers.new.discard']()}
			</Button>
			<!-- <Button -->
			<!-- 	type="submit" -->
			<!-- 	form="create-carrier-form" -->
			<!-- 	disabled={$submitting || createCarrierMutation.isPending} -->
			<!-- > -->
			<!-- 	{#if $submitting || createCarrierMutation.isPending}{m['carriers.new.saving']()}{:else}{m[ -->
			<!-- 			'carriers.new.save' -->
			<!-- 		]()}{/if} -->
			<!-- </Button> -->
		</div>
	</header>

	<form
		id="create-carrier-form"
		method="post"
		action="?/createCarrier"
		use:enhance
		class="space-y-12"
	>
		<section class="space-y-6 bg-muted/20 p-6 sm:p-8">
			<div class="space-y-1">
				<h2 class="text-xl font-semibold">{m['carriers.new.basic_information']()}</h2>
				<p class="text-sm text-muted-foreground">{m['carriers.new.basic_description']()}</p>
			</div>
			<div class="grid gap-6 md:grid-cols-2">
				<Field label={m['carriers.new.name']()} name="name">
					<Input
						bind:value={$form.name}
						id="name"
						name="name"
						placeholder={m['carriers.new.name_placeholder']()}
						required
					/>
					{#if $errors.name}<p class="text-sm text-destructive">{$errors.name[0]}</p>{/if}
				</Field>
				<Field label={m['carriers.new.document']()} name="document">
					<DocumentInput
						bind:value={$form.document}
						id="document"
						name="document"
						placeholder={m['carriers.new.document_placeholder']()}
						required
					/>
					{#if $errors.document}<p class="text-sm text-destructive">{$errors.document[0]}</p>{/if}
				</Field>
				<Field label={m['carriers.new.email']()} name="email">
					<Input
						bind:value={$form.email}
						id="email"
						name="email"
						type="email"
						placeholder={m['carriers.new.email_placeholder']()}
						required
					/>
					{#if $errors.email}<p class="text-sm text-destructive">{$errors.email[0]}</p>{/if}
				</Field>
				<Field label={m['carriers.new.phone']()} name="phoneNumber">
					<PhoneInput
						bind:value={$form.phoneNumber}
						id="phoneNumber"
						name="phoneNumber"
						placeholder={m['carriers.new.phone_placeholder']()}
						required
					/>
					{#if $errors.phoneNumber}<p class="text-sm text-destructive">
							{$errors.phoneNumber[0]}
						</p>{/if}
				</Field>
				<Field label={m['carriers.new.contact']()} name="contactName">
					<Input
						bind:value={$form.contactName}
						id="contactName"
						name="contactName"
						placeholder={m['carriers.new.contact_name_placeholder']()}
						required
					/>
					{#if $errors.contactName}<p class="text-sm text-destructive">
							{$errors.contactName[0]}
						</p>{/if}
				</Field>
			</div>
		</section>

		<section class="space-y-6 bg-muted/20 p-6 sm:p-8">
			<CarrierTypePicker bind:value={$form.type} />
		</section>

		<section class="space-y-6 bg-muted/20 p-6 sm:p-8">
			<AddressInput bind:value={$form.address} />
		</section>

		{#if error}<p class="text-sm text-destructive" role="alert">{error}</p>{/if}
	</form>

	<footer
		class="mt-12 flex flex-col gap-4 py-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between"
	>
		<Button
			type="submit"
			form="create-carrier-form"
			disabled={$submitting || createCarrierMutation.isPending}
		>
			{#if $submitting || createCarrierMutation.isPending}{m['carriers.new.saving']()}{:else}{m[
					'carriers.new.save'
				]()}{/if}
		</Button>
	</footer>
</main>
