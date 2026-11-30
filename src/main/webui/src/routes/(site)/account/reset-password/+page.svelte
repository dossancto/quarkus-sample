<script lang="ts">
	import { resolve } from '$app/paths';
	import { m } from '$lib/paraglide/messages.js';
	import {
		Alert,
		AlertDescription,
		AlertTitle,
		Button,
		Field,
		Input,
		PasswordInput
	} from '$lib/custom-bit';
	import { PasswordRulesChecklist } from '$lib/custom-bit';
	import { passwordRules } from '$lib/validators';
	import { superForm } from 'sveltekit-superforms/client';
	import { valibotClient } from 'sveltekit-superforms/adapters';
	import { resetPasswordSchema } from './_schemes/reset-password.scheme';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	// svelte-ignore state_referenced_locally
	const { form, errors, enhance, submitting, message } = superForm(data.form, {
		validators: valibotClient(resetPasswordSchema)
	});

	const succeeded = $derived($message === 'success');

	// Rule errors are already shown in the checklist
	const passwordError = $derived.by(() => {
		const code = Array.isArray($errors.password) ? $errors.password[0] : $errors.password;
		if (!code || code === 'required' || passwordRules.some((rule) => rule.code === code)) return '';
		return errorMessage(code);
	});

	function errorMessage(error: string | string[] | undefined) {
		const code = Array.isArray(error) ? error[0] : error;
		if (!code) return '';
		const messages: Record<string, string> = {
			required: m['validation.required']({}),
			email: m['auth.register.validation.invalid_email']({}),
			passwordsMismatch: m['auth.register.validation.passwords_mismatch']({})
		};
		return messages[code] ?? code;
	}
</script>

<svelte:head>
	<title>{m['auth.reset_password.title']()}</title>
</svelte:head>

<section class="flex flex-col items-center justify-center gap-4 px-4 py-12 sm:px-6 lg:px-8">
	<h1 class="text-4xl font-bold">{m['auth.reset_password.title']()}</h1>

	<div class="mt-4 w-full md:w-1/2">
		{#if !data.validLink}
			<Alert variant="error">
				<AlertTitle>{m['auth.reset_password.invalid_link_title']()}</AlertTitle>
				<AlertDescription>{m['auth.reset_password.invalid_link_body']()}</AlertDescription>
			</Alert>
		{:else if succeeded}
			<div class="space-y-4">
				<Alert variant="success">
					<AlertTitle>{m['auth.reset_password.success_title']()}</AlertTitle>
					<AlertDescription>{m['auth.reset_password.success_body']()}</AlertDescription>
				</Alert>
				<a href={resolve('/(site)/account/login')} class="block">
					<Button class="w-full" variant="primary" type="button" size="sm">
						{m['auth.reset_password.back_to_login']()}
					</Button>
				</a>
			</div>
		{:else}
			<p class="mb-6 text-center text-muted-foreground">
				{m['auth.reset_password.description']()}
			</p>

			<form method="post" action="?/resetPassword" use:enhance>
				<input type="hidden" name="email" value={$form.email} />
				<input type="hidden" name="resetCode" value={$form.resetCode} />

				<div class="fields">
					{#if $message}
						<Alert variant="error">
							<AlertDescription>{$message}</AlertDescription>
						</Alert>
					{/if}

					<Field label={m['auth.register.email_label']()} name="email-display">
						<Input id="email-display" value={$form.email} type="email" disabled />
						{#if $errors.email}
							<p class="text-sm text-destructive">{errorMessage($errors.email)}</p>
						{/if}
					</Field>

					<Field label={`${m['auth.reset_password.password_label']()} *`} name="password">
						<PasswordInput
							name="password"
							bind:value={$form.password}
							placeholder={m['auth.register.password_placeholder']()}
							autocomplete="new-password"
							required
						/>
						<PasswordRulesChecklist password={$form.password} />
						{#if passwordError}
							<p class="text-sm text-destructive">{passwordError}</p>
						{/if}
					</Field>

					<Field label={`${m['auth.register.confirm_password_label']()} *`} name="confirmPassword">
						<PasswordInput
							name="confirmPassword"
							bind:value={$form.confirmPassword}
							placeholder={m['auth.register.confirm_password_placeholder']()}
							autocomplete="new-password"
							required
						/>
						{#if $errors.confirmPassword}
							<p class="text-sm text-destructive">{errorMessage($errors.confirmPassword)}</p>
						{/if}
					</Field>

					<Button class="w-full" variant="primary" type="submit" size="sm" disabled={$submitting}>
						{$submitting
							? m['auth.reset_password.submitting']()
							: m['auth.reset_password.submit']()}
					</Button>
				</div>
			</form>
		{/if}
	</div>
</section>

<style>
	.fields {
		display: grid;
		grid-template-columns: 1fr;
		gap: 1rem;
	}
</style>
