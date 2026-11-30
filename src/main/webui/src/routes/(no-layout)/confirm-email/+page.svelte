<script lang="ts">
	import { Button, toast } from '$lib/custom-bit';
	import { createPostResendConfirmationEmail } from '$lib/orval/generated';
	import { m } from '$lib/paraglide/messages.js';

	const { data } = $props();

	const { user } = data;

	const resendEmailConfirmationMutation = createPostResendConfirmationEmail(() => ({
		mutation: {
			onSuccess: () => toast.success(m['auth.confirm_email.resend_success']()),
			onError: () => toast.error(m['auth.confirm_email.resend_error']())
		}
	}));

	function resendEmail() {
		if (!user?.uniqueName) return;

		// The identity user name is always the user's email
		resendEmailConfirmationMutation.mutate({ data: { email: user.uniqueName } });
	}
</script>

<svelte:head>
	<title>{m['auth.confirm_email.title']()}</title>
</svelte:head>

<section
	class="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4 py-12 text-center sm:px-6 lg:px-8"
>
	<h1 class="text-4xl font-bold">{m['auth.confirm_email.title']()}</h1>
	<p class="max-w-md text-muted-foreground">
		{m['auth.confirm_email.description']()}
	</p>

	{#if user?.uniqueName}
		<Button
			type="button"
			variant="outline"
			onclick={resendEmail}
			disabled={resendEmailConfirmationMutation.isPending}
		>
			{resendEmailConfirmationMutation.isPending
				? m['auth.confirm_email.resending']()
				: m['auth.confirm_email.resend']()}
		</Button>
	{/if}
</section>
