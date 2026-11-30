<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import AddressInput from '$lib/components/inputs/AddressInput.svelte';
	import ImagePicker from '$lib/components/images/ImagePicker.svelte';
	import { uploadOrganizationLogo } from '$lib/components/images/image-files';
	import { Button, CnpjInput, Field, Input, PhoneInput, Textarea, toast } from '$lib/custom-bit';
	import {
		createCreateOrganizationLogoUpload,
		createUpdateCurrentOrganization
	} from '$lib/orval/generated/organizations/organizations';
	import { m } from '$lib/paraglide/messages.js';
	import { superForm } from 'sveltekit-superforms/client';
	import { valibotClient } from 'sveltekit-superforms/adapters';
	import type { PageData } from './$types';
	import {
		updateOrganizationSchema,
		type UpdateOrganizationForm
	} from './_schemes/update-organization.scheme';

	let { data }: { data: PageData } = $props();
	let logoFile = $state<File | null>(null);
	let error = $state('');

	const logoUploadMutation = createCreateOrganizationLogoUpload();
	const updateMutation = createUpdateCurrentOrganization();
	const initialForm = $derived(data.form);
	const { form, errors, submitting, enhance, validateForm } = superForm(initialForm, {
		dataType: 'json',
		validators: valibotClient(updateOrganizationSchema),
		onSubmit: async ({ cancel }) => {
			cancel();
			error = '';
			const validation = await validateForm({ update: true });
			if (validation.valid) await save(validation.data as UpdateOrganizationForm);
		}
	});

	async function save(payload: UpdateOrganizationForm) {
		try {
			let logoKey: string | null = null;

			if (logoFile) {
				const upload = await logoUploadMutation.mutateAsync({
					data: { contentType: logoFile.type }
				});
				if (upload.status !== 200) {
					error = m['settings.organization.logo_error']();
					return;
				}
				await uploadOrganizationLogo(upload.data.presignedUrl, logoFile);
				logoKey = upload.data.logoKey;
			}

			const response = await updateMutation.mutateAsync({
				data: {
					name: payload.name.trim(),
					description: payload.description.trim(),
					document: payload.document.replace(/\D/g, ''),
					contactEmail: payload.contactEmail.trim(),
					contactPhoneNumber: payload.contactPhoneNumber.replace(/\D/g, ''),
					address: {
						street: payload.address.street.trim(),
						number: payload.address.number.trim(),
						district: payload.address.district.trim(),
						zipCode: payload.address.zipCode.replace(/\D/g, ''),
						city: payload.address.city.trim(),
						state: payload.address.state.trim()
					},
					logoKey
				}
			});

			if (response.status === 204) {
				logoFile = null;
				toast.success(m['settings.organization.saved']());
				await invalidateAll();
				return;
			}

			error = m['settings.organization.error']();
		} catch {
			error = m['settings.organization.error']();
		}
	}
</script>

<svelte:head>
	<title>{m['settings.organization.title']()}</title>
</svelte:head>

<section class="w-full max-w-full space-y-8 p-4 lg:p-6">
	<header class="space-y-2">
		<p class="text-sm font-medium text-primary">{m['settings.organization.eyebrow']()}</p>
		<h1 class="text-3xl font-semibold tracking-tight sm:text-4xl">
			{m['settings.organization.title']()}
		</h1>
		<p class="max-w-2xl text-sm leading-6 text-muted-foreground">
			{m['settings.organization.description']()}
		</p>
	</header>

	<form
		id="organization-settings-form"
		method="post"
		use:enhance
		class="grid w-full min-w-0 gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]"
	>
		<div class="min-w-0 space-y-6">
			<section class="rounded-3xl bg-muted/20 p-6 sm:p-8">
				<div class="space-y-1">
					<h2 class="text-xl font-semibold">{m['settings.organization.identity_title']()}</h2>
					<p class="text-sm text-muted-foreground">
						{m['settings.organization.identity_description']()}
					</p>
				</div>

				<div class="mt-6 grid min-w-0 gap-6 md:grid-cols-[12rem_minmax(0,1fr)]">
					<div class="space-y-3">
						<p class="text-sm font-semibold">{m['settings.organization.logo_label']()}</p>
						<ImagePicker
							bind:file={logoFile}
							currentImage={data.logoUrl}
							name={$form.name || m['settings.organization.logo_name']()}
							alt={m['settings.organization.logo_alt']()}
							shape="square"
							size="lg"
						/>
					</div>

					<div class="grid min-w-0 gap-6">
						<Field label={m['settings.organization.name_label']()} name="name">
							<Input
								bind:value={$form.name}
								id="name"
								name="name"
								placeholder={m['settings.organization.name_placeholder']()}
								required
							/>
							{#if $errors.name}<p class="text-sm text-destructive">{$errors.name[0]}</p>{/if}
						</Field>

						<Field label={m['settings.organization.document_label']()} name="document">
							<CnpjInput
								bind:value={$form.document}
								id="document"
								name="document"
								placeholder={m['settings.organization.document_placeholder']()}
								required
							/>
							{#if $errors.document}<p class="text-sm text-destructive">
									{$errors.document[0]}
								</p>{/if}
						</Field>

						<Field label={m['settings.organization.description_label']()} name="description">
							<Textarea
								bind:value={$form.description}
								id="description"
								name="description"
								rows={4}
								placeholder={m['settings.organization.description_placeholder']()}
								required
							/>
							{#if $errors.description}<p class="text-sm text-destructive">
									{$errors.description[0]}
								</p>{/if}
						</Field>
					</div>
				</div>
			</section>

			<section class="rounded-3xl bg-muted/20 p-6 sm:p-8">
				<div class="space-y-1">
					<h2 class="text-xl font-semibold">{m['settings.organization.contact_title']()}</h2>
					<p class="text-sm text-muted-foreground">
						{m['settings.organization.contact_description']()}
					</p>
				</div>
				<div class="mt-6 grid gap-6 md:grid-cols-2">
					<Field label={m['settings.organization.contact_email_label']()} name="contactEmail">
						<Input
							bind:value={$form.contactEmail}
							id="contactEmail"
							name="contactEmail"
							type="email"
							placeholder={m['settings.organization.contact_email_placeholder']()}
							required
						/>
						{#if $errors.contactEmail}<p class="text-sm text-destructive">
								{$errors.contactEmail[0]}
							</p>{/if}
					</Field>
					<Field label={m['settings.organization.contact_phone_label']()} name="contactPhoneNumber">
						<PhoneInput
							bind:value={$form.contactPhoneNumber}
							id="contactPhoneNumber"
							name="contactPhoneNumber"
							placeholder={m['settings.organization.contact_phone_placeholder']()}
							required
						/>
						{#if $errors.contactPhoneNumber}<p class="text-sm text-destructive">
								{$errors.contactPhoneNumber[0]}
							</p>{/if}
					</Field>
				</div>
			</section>

			<section class="space-y-6 rounded-3xl bg-muted/20 p-6 sm:p-8">
				<div class="space-y-1">
					<h2 class="text-xl font-semibold">{m['settings.organization.address_title']()}</h2>
					<p class="text-sm text-muted-foreground">
						{m['settings.organization.address_description']()}
					</p>
				</div>
				<AddressInput bind:value={$form.address} />
				{#if $errors.address}<p class="text-sm text-destructive">
						{m['settings.organization.validation.required']()}
					</p>{/if}
			</section>

			{#if error}<p class="text-sm text-destructive" role="alert">{error}</p>{/if}
		</div>

		<aside class="w-full min-w-0 xl:sticky xl:top-24 xl:self-start">
			<section class="space-y-6 rounded-3xl bg-muted/20 p-6">
				<h2 class="text-xl font-semibold">{m['settings.organization.overview_title']()}</h2>
				<dl class="space-y-4 text-sm">
					<div class="flex items-start justify-between gap-4">
						<dt class="text-muted-foreground">{m['settings.organization.name_label']()}</dt>
						<dd class="max-w-50 text-right font-medium wrap-break-word">
							{$form.name || m['settings.organization.selected_name']()}
						</dd>
					</div>
					<div class="flex items-start justify-between gap-4">
						<dt class="text-muted-foreground">{m['settings.organization.document_label']()}</dt>
						<dd class="text-right font-medium">{$form.document || '—'}</dd>
					</div>
					<div class="flex items-start justify-between gap-4">
						<dt class="text-muted-foreground">
							{m['settings.organization.contact_email_label']()}
						</dt>
						<dd class="max-w-50 text-right font-medium wrap-break-word">
							{$form.contactEmail || '—'}
						</dd>
					</div>
				</dl>

				<Button
					type="submit"
					form="organization-settings-form"
					class="w-full"
					disabled={$submitting || updateMutation.isPending || logoUploadMutation.isPending}
				>
					{#if $submitting || updateMutation.isPending || logoUploadMutation.isPending}
						{m['settings.organization.saving']()}
					{:else}
						{m['settings.organization.save']()}
					{/if}
				</Button>
			</section>
		</aside>
	</form>
</section>
