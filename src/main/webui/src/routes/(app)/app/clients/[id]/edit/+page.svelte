<script lang="ts">
	import { goto } from '$app/navigation';
	import AddressInput from '$lib/components/inputs/AddressInput.svelte';
	import { Button, DocumentInput, Field, Input, PhoneInput } from '$lib/custom-bit';
	import { createUpdateClient } from '$lib/orval/generated/clients/clients';
	import { m } from '$lib/paraglide/messages.js';
	import { superForm } from 'sveltekit-superforms/client';
	import { valibotClient } from 'sveltekit-superforms/adapters';
	import type { PageData } from './$types';
	import { createClientSchema } from '../../new/_schemes/create-client.scheme';

	let { data }: { data: PageData } = $props();
	let error = $state('');
	const updateMutation = createUpdateClient();
	const { form, errors, submitting, enhance } = superForm(data.form, {
		dataType: 'json',
		validators: valibotClient(createClientSchema),
		onSubmit: async ({ cancel }) => {
			cancel();
			error = '';
			const payload = structuredClone($form);
			payload.document = payload.document.replace(/\D/g, '');
			payload.phoneNumber = payload.phoneNumber.replace(/\D/g, '');
			payload.address.zipCode = payload.address.zipCode.replace(/\D/g, '');
			try {
				const response = await updateMutation.mutateAsync({ id: data.id, data: payload });
				if (response.status === 204) {
					await goto(`/app/clients/${data.id}`);
					return;
				}
				error = m['clients.error']();
			} catch {
				error = m['clients.error']();
			}
		}
	});
</script>

<svelte:head><title>{m['clients.edit']()}</title></svelte:head>

<section class="max-w-full space-y-8 p-4 text-foreground sm:p-6 lg:p-10">
	<header class="space-y-3">
		<a href={`/app/clients/${data.id}`} class="text-sm text-muted-foreground hover:text-foreground"
			>← {m['clients.back']()}</a
		>
		<h1 class="text-3xl font-semibold">{m['clients.edit']()}</h1>
	</header>
	<form method="post" action="?/updateClient" use:enhance class="max-w-full space-y-8">
		<div class="grid gap-8 lg:grid-cols-2">
			<section class="space-y-5 bg-muted/20 p-6">
				<h2 class="text-lg font-semibold">{m['clients.new.basic_information']()}</h2>
				<div class="grid gap-5">
					<Field label={m['clients.new.client_name']()} name="name"
						><Input bind:value={$form.name} name="name" required />{#if $errors.name}<p
								class="text-sm text-destructive"
							>
								{$errors.name[0]}
							</p>{/if}</Field
					>
					<Field label={m['clients.new.document']()} name="document"
						><DocumentInput
							bind:value={$form.document}
							name="document"
							required
						/>{#if $errors.document}<p class="text-sm text-destructive">
								{$errors.document[0]}
							</p>{/if}</Field
					>
					<Field label={m['clients.new.email']()} name="email"
						><Input
							bind:value={$form.email}
							name="email"
							type="email"
							required
						/>{#if $errors.email}<p class="text-sm text-destructive">
								{$errors.email[0]}
							</p>{/if}</Field
					>
					<Field label={m['clients.new.phone']()} name="phoneNumber"
						><PhoneInput
							bind:value={$form.phoneNumber}
							name="phoneNumber"
							required
						/>{#if $errors.phoneNumber}<p class="text-sm text-destructive">
								{$errors.phoneNumber[0]}
							</p>{/if}</Field
					>
					<Field label={m['clients.new.contact_name']()} name="contactName"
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
				<AddressInput bind:value={$form.address} />
			</section>
		</div>
		{#if error}<p class="text-sm text-destructive" role="alert">{error}</p>{/if}
		<Button type="submit" disabled={$submitting || updateMutation.isPending}
			>{$submitting || updateMutation.isPending
				? m['clients.saving']()
				: m['clients.save']()}</Button
		>
	</form>
</section>
