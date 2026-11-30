<script lang="ts">
	import { goto } from '$app/navigation';
	import AddressInput from '$lib/components/inputs/AddressInput.svelte';
	import { Button, DocumentInput, Field, Input, PhoneInput } from '$lib/custom-bit';
	import { createCreateClient } from '$lib/orval/generated/clients/clients';
	import { m } from '$lib/paraglide/messages.js';
	import { superForm } from 'sveltekit-superforms/client';
	import { valibotClient } from 'sveltekit-superforms/adapters';
	import type { PageData } from './$types';
	import { createClientSchema } from './_schemes/create-client.scheme';

	let { data }: { data: PageData } = $props();
	let error = $state('');
	const createClientMutation = createCreateClient();
	const { form, errors, submitting, enhance } = superForm(data.form, {
		dataType: 'json',
		validators: valibotClient(createClientSchema),
		onSubmit: async ({ cancel }) => {
			cancel();
			error = '';

			const payload = structuredClone($form);
			payload.document = payload.document;
			payload.phoneNumber = payload.phoneNumber.replace(/\D/g, '');
			payload.address.zipCode = payload.address.zipCode.replace(/\D/g, '');

			try {
				const response = await createClientMutation.mutateAsync({ data: payload });

				if (response.status === 201) {
					await goto('/app/clients');
					return;
				}

				error = m['clients.new.error']();
			} catch {
				error = m['clients.new.error']();
			}
		}
	});
</script>

<svelte:head>
	<title>{m['clients.new.title']()}</title>
</svelte:head>

<main class="min-h-screen bg-background px-4 py-8 text-foreground sm:px-6 lg:px-10">
	<header class="mb-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
		<div class="space-y-3">
			<a class="text-sm text-muted-foreground" href="/app/clients">
				<span aria-hidden="true">←</span>
				{m['clients.new.back']()}
			</a>
			<h1 class="text-3xl font-semibold">{m['clients.new.title']()}</h1>
			<p class="max-w-2xl text-sm text-muted-foreground">{m['clients.new.description']()}</p>
		</div>
		<div class="flex items-center gap-3">
			<Button type="button" variant="ghost" onclick={() => goto('/app/clients')}>
				{m['clients.new.discard']()}
			</Button>
			<!-- <Button -->
			<!-- 	type="submit" -->
			<!-- 	form="create-client-form" -->
			<!-- 	disabled={$submitting || createClientMutation.isPending} -->
			<!-- > -->
			<!-- 	{#if $submitting || createClientMutation.isPending}{m['clients.new.saving']()}{:else}{m[ -->
			<!-- 			'clients.new.save' -->
			<!-- 		]()}{/if} -->
			<!-- </Button> -->
		</div>
	</header>

	<form
		id="create-client-form"
		method="post"
		action="?/createClient"
		use:enhance
		class="space-y-12"
	>
		<section class="space-y-6 bg-muted/20 p-6 sm:p-8">
			<div class="space-y-1">
				<h2 class="text-xl font-semibold">{m['clients.new.basic_information']()}</h2>
				<p class="text-sm text-muted-foreground">{m['clients.new.basic_description']()}</p>
			</div>
			<div class="grid gap-6 md:grid-cols-2">
				<Field label={m['clients.new.client_name']()} name="name">
					<Input
						bind:value={$form.name}
						id="name"
						name="name"
						placeholder={m['clients.new.client_name_placeholder']()}
						required
					/>
					{#if $errors.name}<p class="text-sm text-destructive">{$errors.name[0]}</p>{/if}
				</Field>
				<Field label={m['clients.new.document']()} name="document">
					<DocumentInput
						bind:value={$form.document}
						id="document"
						name="document"
						placeholder={m['clients.new.document_placeholder']()}
						required
					/>
					{#if $errors.document}<p class="text-sm text-destructive">{$errors.document[0]}</p>{/if}
				</Field>
				<Field label={m['clients.new.email']()} name="email">
					<Input
						bind:value={$form.email}
						id="email"
						name="email"
						type="email"
						placeholder={m['clients.new.email_placeholder']()}
						required
					/>
					{#if $errors.email}<p class="text-sm text-destructive">{$errors.email[0]}</p>{/if}
				</Field>
				<Field label={m['clients.new.phone']()} name="phoneNumber">
					<PhoneInput
						bind:value={$form.phoneNumber}
						id="phoneNumber"
						name="phoneNumber"
						placeholder={m['clients.new.phone_placeholder']()}
						required
					/>
					{#if $errors.phoneNumber}<p class="text-sm text-destructive">
							{$errors.phoneNumber[0]}
						</p>{/if}
				</Field>
				<Field label={m['clients.new.contact_name']()} name="contactName">
					<Input
						bind:value={$form.contactName}
						id="contactName"
						name="contactName"
						placeholder={m['clients.new.contact_name_placeholder']()}
						required
					/>
					{#if $errors.contactName}<p class="text-sm text-destructive">
							{$errors.contactName[0]}
						</p>{/if}
				</Field>
			</div>
		</section>

		<section class="space-y-6 bg-muted/20 p-6 sm:p-8">
			<div class="space-y-1">
				<h2 class="text-xl font-semibold">{m['clients.new.address']()}</h2>
				<p class="text-sm text-muted-foreground">{m['clients.new.address_description']()}</p>
			</div>
			<AddressInput bind:value={$form.address} />
		</section>

		{#if error}<p class="text-sm text-destructive" role="alert">{error}</p>{/if}
	</form>

	<footer
		class="mt-12 flex flex-col gap-4 py-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between"
	>
		<Button
			type="submit"
			form="create-client-form"
			disabled={$submitting || createClientMutation.isPending}
		>
			{#if $submitting || createClientMutation.isPending}{m['clients.new.saving']()}{:else}{m[
					'clients.new.save'
				]()}{/if}
		</Button>
	</footer>
</main>
