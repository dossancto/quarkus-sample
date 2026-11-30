<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { m } from '$lib/paraglide/messages.js';
	import { Button, Field, Input, PasswordInput } from '$lib/custom-bit';
	import { writeSession } from '$lib/auth/session';
	import { keycloak } from '$lib/keycloak/config';
	import {
		createPostKeycloakToken,
		TokenRequestGrantType
	} from '$lib/orval/keycloak/generated/keycloak';

	let email = $state('');
	let password = $state('');
	let errorMessage = $state('');

	const tokenMutation = createPostKeycloakToken();

	async function handleSubmit(event: SubmitEvent) {
		event.preventDefault();
		errorMessage = '';

		try {
			const response = await tokenMutation.mutateAsync({
				realm: keycloak.realm,
				data: {
					grant_type: TokenRequestGrantType.password,
					client_id: keycloak.clientId,
					username: email,
					password
				}
			});

			if (response.status !== 200) {
				errorMessage = m['auth.login.errors.invalid_credentials']();
				return;
			}

			writeSession(response.data);

			const returnTo = page.url.searchParams.get('returnTo');
			const isSafeReturn = returnTo?.startsWith('/') && !returnTo.startsWith('//');
			// returnTo was checked above to be an in-app path, so it can't leave the site.
			// eslint-disable-next-line svelte/no-navigation-without-resolve
			await goto(isSafeReturn && returnTo ? returnTo : resolve('/(app)/app'));
		} catch {
			errorMessage = m['auth.login.errors.generic']();
		}
	}
</script>

<section class="flex flex-col items-center justify-center gap-4 px-4 py-12 sm:px-6 lg:px-8">
	<h1 class="text-4xl font-bold">{m['auth.login.title']()}</h1>

	<form class="mt-4 w-full md:w-1/2" onsubmit={handleSubmit}>
		{#if errorMessage}
			<p class="mb-4 rounded border border-red-300 bg-red-50 p-3 text-red-700" role="alert">
				{errorMessage}
			</p>
		{/if}

		<div class="fields">
			<Field label={m['auth.login.email_label']()} name="email">
				<Input
					name="email"
					placeholder={m['auth.login.email_placeholder']()}
					autocomplete="email"
					bind:value={email}
					required
				/>
			</Field>

			<Field label={m['auth.login.password_label']()} name="password">
				<PasswordInput
					name="password"
					placeholder={m['auth.login.password_placeholder']()}
					autocomplete="current-password"
					bind:value={password}
					required
				/>
				<div class="mt-1 flex justify-end">
					<a
						href={resolve('/(site)/account/forgot-password')}
						class="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
					>
						{m['auth.forgot_password.link']()}
					</a>
				</div>
			</Field>

			<span class="align-center flex w-full justify-center">
				<Button
					class="w-full"
					variant="primary"
					type="submit"
					size="sm"
					disabled={tokenMutation.isPending}>{m['auth.login.submit']()}</Button
				>
			</span>
		</div>
	</form>
</section>

<style>
	.fields {
		display: grid;
		grid-template-columns: 1fr;
		gap: 1rem;
	}
</style>
