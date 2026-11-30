<script lang="ts">
	import { Button, Field } from '$lib/custom-bit';
	import { m } from '$lib/paraglide/messages.js';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
	const client = data.client;
</script>

<svelte:head><title>{client.name ?? m['clients.details_title']()}</title></svelte:head>

<section class="max-w-full space-y-8 p-4 text-foreground sm:p-6 lg:p-10">
	<header class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
		<div class="space-y-2">
			<a href="/app/clients" class="text-sm text-muted-foreground hover:text-foreground"
				>← {m['clients.back']()}</a
			>
			<h1 class="text-3xl font-semibold">{client.name}</h1>
		</div>
		<div class="flex gap-2">
			<a href={`/app/clients/${client.id}/edit`}><Button>{m['clients.edit']()}</Button></a>
		</div>
	</header>

	<div class="grid gap-8 lg:grid-cols-2">
		<section class="space-y-5 bg-muted/20 p-6">
			<h2 class="text-lg font-semibold">{m['clients.details_title']()}</h2>
			<div class="grid gap-4 sm:grid-cols-2">
				<Field label={m['clients.name']()}><p>{client.name}</p></Field>
				<Field label={m['clients.document']()}><p>{client.document}</p></Field>
				<Field label={m['clients.email']()}><p>{client.email}</p></Field>
				<Field label={m['clients.phone']()}><p>{client.phoneNumber || '—'}</p></Field>
				<Field label={m['clients.contact']()}><p>{client.name}</p></Field>
			</div>
		</section>
		<section class="space-y-5 bg-muted/20 p-6">
			<h2 class="text-lg font-semibold">{m['clients.address']()}</h2>
			<div class="grid gap-4 sm:grid-cols-2">
				<Field label={m['clients.new.street']()}><p>{client.address?.street}</p></Field>
				<Field label={m['clients.new.number']()}><p>{client.address?.number}</p></Field>
				<Field label={m['clients.new.district']()}><p>{client.address?.district}</p></Field>
				<Field label={m['clients.new.postal_code']()}><p>{client.address?.zipCode}</p></Field>
				<Field label={m['clients.new.city']()}><p>{client.address?.city}</p></Field>
				<Field label={m['clients.new.state']()}><p>{client.address?.state}</p></Field>
			</div>
		</section>
	</div>
</section>
