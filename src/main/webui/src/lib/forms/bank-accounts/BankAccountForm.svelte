<script lang="ts">
	import {
		Button,
		Card,
		DocumentInput,
		Field,
		Input,
		PhoneInput,
		RadioGroup
	} from '$lib/custom-bit';
	import { superForm } from 'sveltekit-superforms/client';
	import { valibotClient } from 'sveltekit-superforms/adapters';
	import type { SuperValidated } from 'sveltekit-superforms';
	import type { CreateBankAccountForm } from './schema';
	import { createBankAccountSchema } from './schema';
	import { PixType } from '$lib/orval/generated/retv1.schemas';
	import { m } from '$lib/paraglide/messages.js';

	interface BankOption {
		id: string;
		name: string;
	}

	interface Props {
		initialForm: SuperValidated<CreateBankAccountForm>;
		banks: readonly BankOption[];
		onSubmit: (form: CreateBankAccountForm) => void | Promise<void>;
		pending?: boolean;
	}

	let { initialForm, banks, onSubmit, pending = false }: Props = $props();

	// The form owns its reactive state so consumers only receive validated values.
	// svelte-ignore state_referenced_locally
	const { form, errors, enhance, validateForm } = superForm(initialForm, {
		dataType: 'json',
		validators: valibotClient(createBankAccountSchema),
		onSubmit: async ({ cancel }) => {
			cancel();

			const result = await validateForm({ update: true });
			if (!result.valid) return;

			await onSubmit(structuredClone($form));
		}
	});

	const accountTypes = [
		{ value: 'CACC', label: m['components.bank_account_form.account_types.checking']() },
		{ value: 'SVGS', label: m['components.bank_account_form.account_types.savings']() },
		{ value: 'TRAN', label: m['components.bank_account_form.account_types.prepaid_payment']() }
	];
	const pixKeyTypes = [
		{ value: PixType.Email, label: m['components.bank_account_form.pix_key_types.email']() },
		{ value: PixType.Phone, label: m['components.bank_account_form.pix_key_types.phone']() },
		{ value: 'Document', label: m['components.bank_account_form.pix_key_types.document']() },
		{ value: PixType.UUID, label: m['components.bank_account_form.pix_key_types.random']() }
	];

	function error(field: string) {
		const value = $errors[field as keyof typeof $errors];
		return Array.isArray(value) ? value[0] : value;
	}
</script>

<form class="space-y-8" method="post" use:enhance>
	<header class="space-y-2">
		<p class="text-sm font-semibold tracking-[0.2em] text-primary uppercase">
			{m['components.bank_account_form.step']({ step: 2 })}
		</p>
		<h1 class="text-3xl font-semibold">{m['components.bank_account_form.title']()}</h1>
		<p class="text-sm text-muted-foreground">
			{m['components.bank_account_form.subtitle']()}
		</p>
	</header>

	<section class="grid gap-6 lg:grid-cols-2">
		<Card variant="secondary">
			<h2 class="font-semibold">{m['components.bank_account_form.holder.title']()}</h2>
			<p class="mb-5 text-sm text-muted-foreground">
				{m['components.bank_account_form.holder.description']()}
			</p>
			<div class="grid gap-4 sm:grid-cols-2">
				<Field label={m['components.bank_account_form.fields.name']()}>
					<Input bind:value={$form.name} name="name" required />
					{#if error('name')}<p class="text-sm text-destructive">{error('name')}</p>{/if}
				</Field>
				<Field label={m['components.bank_account_form.fields.document']()}>
					<DocumentInput bind:value={$form.document} name="document" required />
					{#if error('document')}<p class="text-sm text-destructive">{error('document')}</p>{/if}
				</Field>
			</div>
		</Card>

		<Card variant="secondary">
			<h2 class="font-semibold">{m['components.bank_account_form.bank.title']()}</h2>
			<p class="mb-5 text-sm text-muted-foreground">
				{m['components.bank_account_form.bank.description']()}
			</p>
			<div class="grid gap-4 sm:grid-cols-2">
				<Field label={m['components.bank_account_form.fields.bank']()}>
					<select
						bind:value={$form.bankId}
						name="bankId"
						class="h-10 w-full rounded-xs border border-border bg-background px-3 text-sm"
						required
					>
						<option value="">{m['components.bank_account_form.fields.bank_placeholder']()}</option>
						{#each banks as bank}
							<option value={bank.id}>{bank.name}</option>
						{/each}
					</select>
					{#if error('bankId')}<p class="text-sm text-destructive">{error('bankId')}</p>{/if}
				</Field>
				<Field label={m['components.bank_account_form.fields.account_type']()}>
					<select
						bind:value={$form.accountType}
						name="accountType"
						class="h-10 w-full rounded-xs border border-border bg-background px-3 text-sm"
						required
					>
						{#each accountTypes as accountType}
							<option value={accountType.value}>{accountType.label}</option>
						{/each}
					</select>
					{#if error('accountType')}<p class="text-sm text-destructive">
							{error('accountType')}
						</p>{/if}
				</Field>
				<Field label={m['components.bank_account_form.fields.account_number']()}>
					<Input bind:value={$form.accountNumber} name="accountNumber" required />
					{#if error('accountNumber')}<p class="text-sm text-destructive">
							{error('accountNumber')}
						</p>{/if}
				</Field>
				<Field label={m['components.bank_account_form.fields.agency']()}>
					<Input bind:value={$form.agency} name="agency" required />
					{#if error('agency')}<p class="text-sm text-destructive">{error('agency')}</p>{/if}
				</Field>
			</div>
		</Card>
	</section>

	<Card variant="secondary">
		<h2 class="font-semibold">{m['components.bank_account_form.pix.title']()}</h2>
		<p class="mb-5 text-sm text-muted-foreground">
			{m['components.bank_account_form.pix.description']()}
		</p>
		<Field label={m['components.bank_account_form.fields.key_type']()}>
			<RadioGroup
				name="keyType"
				options={pixKeyTypes}
				orientation="vertical"
				bind:value={$form.keyType}
			/>
			{#if error('keyType')}<p class="text-sm text-destructive">{error('keyType')}</p>{/if}
		</Field>
		{#if $form.keyType === 'Document'}
			<input type="hidden" name="pixKey" value={$form.document} />
		{:else}
			<Field label={m['components.bank_account_form.fields.pix_key']()}>
				{#if $form.keyType === PixType.Phone}
					<PhoneInput bind:value={$form.pixKey} name="pixKey" required />
				{:else}
					<Input bind:value={$form.pixKey} name="pixKey" required />
				{/if}
				{#if error('pixKey')}<p class="text-sm text-destructive">{error('pixKey')}</p>{/if}
			</Field>
		{/if}
	</Card>

	<div class="flex justify-end pt-4">
		<Button type="submit" disabled={pending}>{m['common.save']()}</Button>
	</div>
</form>
