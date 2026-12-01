<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import { m } from '$lib/paraglide/messages.js';
	import { writeSession } from '$lib/auth/session';
	import { getRedirectUri, takePendingAuth } from '$lib/auth/registration';
	import { keycloak } from '$lib/keycloak/config';
	import {
		createPostKeycloakToken,
		TokenRequestGrantType
	} from '$lib/orval/keycloak/generated/keycloak';

	let failed = $state(false);

	const tokenMutation = createPostKeycloakToken();

	onMount(async () => {
		const pending = takePendingAuth();
		const code = page.url.searchParams.get('code');
		const state = page.url.searchParams.get('state');

		if (!pending || !code || state !== pending.state) {
			failed = true;
			return;
		}

		try {
			const response = await tokenMutation.mutateAsync({
				realm: keycloak.realm,
				data: {
					grant_type: TokenRequestGrantType.authorization_code,
					client_id: keycloak.clientId,
					code,
					redirect_uri: getRedirectUri(),
					code_verifier: pending.verifier
				}
			});

			if (response.status !== 200) {
				failed = true;
				return;
			}

			writeSession(response.data);
			await goto(resolve('/(settings)/settings/preferences'));
		} catch {
			failed = true;
		}
	});
</script>

<section class="flex flex-col items-center justify-center gap-4 px-4 py-12 sm:px-6 lg:px-8">
	{#if failed}
		<p class="rounded border border-red-300 bg-red-50 p-3 text-red-700" role="alert">
			{m['auth.login.errors.generic']()}
		</p>
		<a href={resolve('/(site)/account/login')} class="underline">{m['auth.login.submit']()}</a>
	{:else}
		<p class="text-muted-foreground">{m['auth.login.submit']()}…</p>
	{/if}
</section>
