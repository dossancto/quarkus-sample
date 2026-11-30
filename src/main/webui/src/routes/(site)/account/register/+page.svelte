<script lang="ts">
	import { m } from '$lib/paraglide/messages.js';
	import { Button } from '$lib/custom-bit';
	import { startRegistration } from '$lib/auth/registration';

	let starting = $state(false);
	let errorMessage = $state('');

	async function handleRegister() {
		starting = true;
		errorMessage = '';

		try {
			await startRegistration();
		} catch {
			starting = false;
			errorMessage = m['auth.register.errors.generic']();
		}
	}
</script>

<section class="flex flex-col items-center justify-center gap-4 px-4 py-12 sm:px-6 lg:px-8">
	<h1 class="text-4xl font-bold">{m['auth.register.title']()}</h1>

	<div class="mt-4 flex w-full flex-col gap-4 md:w-1/2">
		{#if errorMessage}
			<p class="rounded border border-red-300 bg-red-50 p-3 text-red-700" role="alert">
				{errorMessage}
			</p>
		{/if}

		<Button
			class="w-full"
			variant="primary"
			type="button"
			size="sm"
			disabled={starting}
			onclick={handleRegister}>{m['auth.register.submit']()}</Button
		>
	</div>
</section>
