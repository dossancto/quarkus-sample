<script lang="ts">
	import { createGetApiHello, createGetApiSecure } from '$lib/orval/generated';
	import { m } from '$lib/paraglide/messages';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
	const user = $derived(data.user);

	const helloQuery = createGetApiSecure();
</script>

<svelte:head>
	<title>{m['settings.account.title']()}</title>
</svelte:head>

<section class="w-full space-y-8 p-4 lg:p-6">
	<header class="space-y-2">
		<p class="text-sm font-medium text-primary">{m['settings.account.eyebrow']()}</p>
		<h1 class="text-3xl font-semibold tracking-tight">{m['settings.account.title']()}</h1>
		<p class="max-w-2xl text-sm text-muted-foreground">{m['settings.account.description']()}</p>

		{helloQuery.data?.status === 200 && helloQuery.data.data}
	</header>

	<section class="max-w-2xl rounded-3xl bg-card p-6 sm:p-8">
		<div class="flex items-center gap-4">
			<div
				class="grid size-14 place-items-center rounded-full bg-primary text-lg font-semibold text-primary-foreground"
			>
				{(user?.uniqueName?.[0] ?? '?').toUpperCase()}
			</div>
			<div class="min-w-0">
				<h2 class="text-xl font-semibold">{m['settings.account.personal_title']()}</h2>
				<p class="truncate text-sm text-muted-foreground">
					{user?.uniqueName || m['settings.account.not_available']()}
				</p>
			</div>
		</div>

		<dl class="mt-8 space-y-5 text-sm">
			<div
				class="flex flex-col gap-1 border-b border-border pb-4 sm:flex-row sm:justify-between sm:gap-6"
			>
				<dt class="text-muted-foreground">{m['settings.account.user_id']()}</dt>
				<dd class="font-medium break-all">
					{user?.userId || m['settings.account.not_available']()}
				</dd>
			</div>
			<div
				class="flex flex-col gap-1 border-b border-border pb-4 sm:flex-row sm:justify-between sm:gap-6"
			>
				<dt class="text-muted-foreground">{m['settings.account.organization']()}</dt>
				<dd class="font-medium break-all">
					{user?.organizationId || m['settings.account.not_available']()}
				</dd>
			</div>
			<div class="flex flex-col gap-1 sm:flex-row sm:justify-between sm:gap-6">
				<dt class="text-muted-foreground">{m['settings.account.role']()}</dt>
				<dd class="font-medium">
					{Array.isArray(user?.role)
						? user.role.join(', ')
						: user?.role || m['settings.account.not_available']()}
				</dd>
			</div>
		</dl>
	</section>
</section>
