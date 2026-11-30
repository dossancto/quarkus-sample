<script lang="ts">
	import { goto } from '$app/navigation';
	import { Button, DocumentInput, Field, Input, Textarea } from '$lib/custom-bit';
	import ImagePicker from '$lib/components/images/ImagePicker.svelte';
	import { createPostOrganizations } from '$lib/orval/generated/organizations/organizations';
	import { m } from '$lib/paraglide/messages';
	import { superForm } from 'sveltekit-superforms/client';
	import { valibotClient } from 'sveltekit-superforms/adapters';
	import type { PageData } from './$types';
	import { onboardingSchema } from './_schemes/onboarding.scheme';

	let { data }: { data: PageData } = $props();
	let avatarFile = $state<File | null>(null);
	let error = $state('');

	const initialForm = $derived(data.form);
	const { form, errors, submitting, validate } = superForm(initialForm, {
		validators: valibotClient(onboardingSchema)
	});
	const createOrganizationMutation = createPostOrganizations();

	async function createOrganization() {
		error = '';
		try {
			const digits = $form.document.replace(/\D/g, '');
			const response = await createOrganizationMutation.mutateAsync({
				data: {
					name: $form.name.trim(),
					description: $form.description.trim(),
					logoUrl: null,
					document: $form.document.trim(),
					documentType: digits.length === 14 ? 'Cnpj' : 'Cpf'
				}
			});

			if (response.status === 204) {
				await goto('/app');
			} else {
				error = m['onboarding.errors.already_belongs']();
			}
		} catch {
			error = m['onboarding.errors.generic']();
		}
	}
</script>

<svelte:head>
	<title>{m['onboarding.title']()}</title>
</svelte:head>

<main class="min-h-screen bg-background px-4 py-10 text-foreground sm:px-6 lg:px-8">
	<div class="mx-auto w-full max-w-3xl">
		<header class="mb-8 text-center">
			<p class="mb-3 text-sm font-semibold tracking-wide text-primary uppercase">
				{m['onboarding.welcome']()}
			</p>
			<h1 class="text-3xl font-bold tracking-tight sm:text-4xl">{m['onboarding.title']()}</h1>
			<p class="mx-auto mt-3 max-w-xl text-muted-foreground">
				{m['onboarding.description']()}
			</p>
		</header>

		<form
			class="rounded-xl border border-border p-6 shadow-md sm:p-8"
			method="post"
			onsubmit={async (event) => {
				event.preventDefault();
				const validationErrors = await Promise.all([
					validate('name'),
					validate('description'),
					validate('document')
				]);
				if (validationErrors.some((value) => value?.length)) return;
				if (!$submitting) await createOrganization();
			}}
		>
			<div class="mb-8 flex flex-row items-end text-center">
				<ImagePicker
					bind:file={avatarFile}
					name={$form.name || m['onboarding.avatar_name']()}
					alt={m['onboarding.avatar_alt']()}
					size="lg"
					disabled
				/>
				<p class="mt-3 text-sm text-muted-foreground">{m['onboarding.avatar_unavailable']()}</p>
			</div>

			<div class="grid gap-6 md:grid-cols-2">
				<Field label={m['onboarding.organization_name']()} name="name" class="md:col-span-2">
					<Input
						bind:value={$form.name}
						id="name"
						name="name"
						placeholder={m['onboarding.organization_name_placeholder']()}
						autocomplete="organization"
						required
					/>
					{#if $errors.name}<p class="mt-1 text-sm text-destructive">{$errors.name[0]}</p>{/if}
				</Field>

				<Field label={m['onboarding.document']()} name="document" class="md:col-span-2">
					<DocumentInput
						bind:value={$form.document}
						id="document"
						name="document"
						placeholder={m['onboarding.document_placeholder']()}
						required
					/>
					{#if $errors.document}<p class="mt-1 text-sm text-destructive">
							{$errors.document[0]}
						</p>{/if}
				</Field>

				<Field label={m['onboarding.description_label']()} name="description" class="md:col-span-2">
					<Textarea
						bind:value={$form.description}
						id="description"
						name="description"
						rows={4}
						placeholder={m['onboarding.description_placeholder']()}
						required
					/>
					{#if $errors.description}<p class="mt-1 text-sm text-destructive">
							{$errors.description[0]}
						</p>{/if}
				</Field>
			</div>

			{#if error}
				<p class="mt-6 rounded bg-destructive/10 p-3 text-sm text-destructive" role="alert">
					{error}
				</p>
			{/if}

			<div class="mt-8 flex justify-end border-t border-border pt-6">
				<Button type="submit" disabled={$submitting || createOrganizationMutation.isPending}>
					{$submitting || createOrganizationMutation.isPending
						? m['onboarding.submitting']()
						: m['onboarding.submit']()}
				</Button>
			</div>
		</form>
	</div>
</main>
