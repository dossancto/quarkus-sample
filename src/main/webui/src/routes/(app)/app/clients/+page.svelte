<script lang="ts">
	import EyeBold from '@iconify-svelte/solar/eye-bold';
	import { Button, InfiniteScrollQuery, Skeleton } from '$lib/custom-bit';
	import { createListClientsInfinite } from '$lib/orval/generated/clients/clients';
	import { m } from '$lib/paraglide/messages.js';

	const clientsQuery = createListClientsInfinite(
		() => ({ page: 1, pageSize: 20 }),
		() => ({
			query: {
				initialPageParam: 1,
				getNextPageParam: (lastPage) =>
					lastPage.status === 200 && lastPage.data.details?.hasMore
						? Number(lastPage.data.details.currentPage ?? 1) + 1
						: undefined
			}
		})
	);
	const clients = $derived(
		clientsQuery.data?.pages.flatMap((page) =>
			page.status === 200 ? (page.data.items ?? []) : []
		) ?? []
	);
</script>

<svelte:head>
	<title>{m['clients.title']()}</title>
</svelte:head>

<section class="max-w-full space-y-8 p-4 text-foreground sm:p-6 lg:p-10">
	<header class="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
		<div class="space-y-2">
			<h1 class="text-3xl font-semibold tracking-tight">{m['clients.title']()}</h1>
			<p class="text-sm text-muted-foreground">{m['clients.description']()}</p>
		</div>
		<a href="/app/clients/new"><Button>{m['clients.new.action']()}</Button></a>
	</header>

	<InfiniteScrollQuery
		query={clientsQuery}
		hasItems={clients.length > 0}
		loadingItemsLabel={m['clients.loading']()}
		loadingMoreItemsLabel={m['clients.loading_more']()}
		notMoreItemsLabel={m['clients.no_more']()}
		failedToLoadItemsLabel={m['clients.error']()}
	>
		{#if !clients.length && clientsQuery.isPending}
			<div class="space-y-3" aria-label={m['clients.loading']()}>
				{#each Array(5) as _}<Skeleton class="h-12 w-full" />{/each}
			</div>
		{:else if !clients.length}
			<p class="py-12 text-center text-sm text-muted-foreground">{m['clients.empty']()}</p>
		{:else}
			<div class="hidden overflow-x-auto md:block">
				<table class="w-full text-left text-sm">
					<thead class="text-muted-foreground">
						<tr class="border-b border-border/60">
							<th class="px-3 py-3 font-medium">{m['clients.name']()}</th>
							<th class="px-3 py-3 font-medium">{m['clients.address']()}</th>
							<th class="px-3 py-3 font-medium">{m['clients.phone']()}</th>
							<th class="px-3 py-3 font-medium">{m['clients.contact']()}</th>
							<th class="px-3 py-3 text-right font-medium"
								><span class="sr-only">{m['clients.view']()}</span></th
							>
						</tr>
					</thead>
					<tbody class="divide-y divide-border/60">
						{#each clients as client (client.id)}
							<tr class="hover:bg-muted/20">
								<td class="px-3 py-4 font-medium">{client.name}</td>
								<td class="px-3 py-4 font-medium">
									{client.address?.street}, {client.address?.number} - {client.address?.city} - {client
										.address?.state}
								</td>

								<td class="px-3 py-4 text-muted-foreground"
									>{client.phoneNumber || m['clients.empty_value']()}</td
								>
								<td class="px-3 py-4 text-muted-foreground">{client.contactName}</td>
								<td class="px-3 py-4 text-right">
									<a href={`/app/clients/${client.id}`}>
										<Button size="sm" aria-label={m['clients.view']()} title={m['clients.view']()}>
											<EyeBold width="1.1rem" height="1.1rem" />
										</Button>
									</a>
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
			<div class="space-y-3 md:hidden">
				{#each clients as client (client.id)}
					<div class="flex items-start justify-between gap-4 bg-muted/20 p-4">
						<div>
							<p class="font-medium">{client.name}</p>
							<p class="mt-1 text-sm text-muted-foreground">{client.address}</p>
							<p class="mt-1 text-sm text-muted-foreground">
								{client.phoneNumber || m['clients.empty_value']()}
							</p>
							<p class="mt-1 text-sm text-muted-foreground">{client.contactName}</p>
						</div>
						<a href={`/app/clients/${client.id}`}>
							<Button
								variant="ghost"
								size="sm"
								aria-label={m['clients.view']()}
								title={m['clients.view']()}
							>
								<EyeBold width="1.1rem" height="1.1rem" />
							</Button>
						</a>
					</div>
				{/each}
			</div>
		{/if}
	</InfiniteScrollQuery>
</section>
