<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import { m } from '$lib/paraglide/messages.js';
	import { exchangeAuthorizationCode } from '$lib/auth/session';
	import { getRedirectUri, takePendingAuth } from '$lib/auth/registration';

	let failed = $state(false);

	onMount(async () => {
		const pending = takePendingAuth();
		const code = page.url.searchParams.get('code');
		const state = page.url.searchParams.get('state');

		if (!pending || !code || state !== pending.state) {
			failed = true;
			return;
		}

		try {
			const signedIn = await exchangeAuthorizationCode({
				code,
				redirectUri: getRedirectUri(),
				codeVerifier: pending.verifier
			});

			if (!signedIn) {
				failed = true;
				return;
			}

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
