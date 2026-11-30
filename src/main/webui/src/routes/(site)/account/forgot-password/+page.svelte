<script lang="ts">
	import { resolve } from '$app/paths';
	import { m } from '$lib/paraglide/messages.js';
	import { Alert, AlertDescription, AlertTitle, Button, Field, Input } from '$lib/custom-bit';
	import { superForm } from 'sveltekit-superforms/client';
	import { valibotClient } from 'sveltekit-superforms/adapters';
	import { forgotPasswordSchema } from './_schemes/forgot-password.scheme';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	// svelte-ignore state_referenced_locally
	const { form, errors, enhance, submitting, message } = superForm(data.form, {
		validators: valibotClient(forgotPasswordSchema)
	});

	const succeeded = $derived($message === 'success');

	function errorMessage(error: string | string[] | undefined) {
		const code = Array.isArray(error) ? error[0] : error;
		if (!code) return '';
		const messages: Record<string, string> = {
			required: m['validation.required']({}),
			maxLength: m['validation.max_length']({}),
			email: m['auth.register.validation.invalid_email']({})
		};
		return messages[code] ?? code;
	}
</script>

<svelte:head>
	<title>{m['auth.forgot_password.title']()}</title>
</svelte:head>

<section class="flex flex-col items-center justify-center gap-4 px-4 py-12 sm:px-6 lg:px-8">
	<h1 class="text-4xl font-bold">{m['auth.forgot_password.title']()}</h1>

	<div class="mt-4 w-full md:w-1/2">
		{#if succeeded}
			<div class="space-y-4">
				<Alert variant="success">
					<AlertTitle>{m['auth.forgot_password.sent_title']()}</AlertTitle>
					<AlertDescription>
						{m['auth.forgot_password.sent_body']({ email: $form.email })}
					</AlertDescription>
				</Alert>
				<a href={resolve('/(site)/account/login')} class="block">
					<Button class="w-full" variant="primary" type="button" size="sm">
						{m['auth.forgot_password.back_to_login']()}
					</Button>
				</a>
			</div>
		{:else}
			<p class="mb-6 text-center text-muted-foreground">
				{m['auth.forgot_password.description']()}
			</p>

			<form method="post" action="?/forgotPassword" use:enhance>
				<div class="fields">
					{#if $message}
						<Alert variant="error">
							<AlertDescription>{$message}</AlertDescription>
						</Alert>
					{/if}

					<Field label={`${m['auth.login.email_label']()} *`} name="email">
						<Input
							id="email"
							bind:value={$form.email}
							name="email"
							type="email"
							placeholder={m['auth.login.email_placeholder']()}
							autocomplete="email"
							required
						/>
						{#if $errors.email}
							<p class="text-sm text-destructive">{errorMessage($errors.email)}</p>
						{/if}
					</Field>

					<Button class="w-full" variant="primary" type="submit" size="sm" disabled={$submitting}>
						{$submitting ? m['auth.forgot_password.sending']() : m['auth.forgot_password.submit']()}
					</Button>

					<a
						href={resolve('/(site)/account/login')}
						class="text-center text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
					>
						{m['auth.forgot_password.back_to_login']()}
					</a>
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
