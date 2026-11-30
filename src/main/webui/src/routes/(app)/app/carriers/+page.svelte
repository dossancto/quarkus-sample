<script lang="ts">
	import EyeBold from '@iconify-svelte/solar/eye-bold';
	import { resolve } from '$app/paths';
	import { Button, InfiniteScrollQuery, Skeleton } from '$lib/custom-bit';
	import { createListCarrierDetailsInfinite } from '$lib/orval/generated/carriers/carriers';
	import { m } from '$lib/paraglide/messages';
	import { translateCarrierType } from '$lib/utils/carrier-type';

	const query = createListCarrierDetailsInfinite(
		() => ({ page: 1, pageSize: 20 }),
		() => ({
			query: {
				initialPageParam: 1,
				getNextPageParam: (last) =>
					last.status === 200 && last.data.details?.hasMore
						? Number(last.data.details.currentPage ?? 1) + 1
						: undefined
			}
		})
	);

	const carriers = $derived(
		query.data?.pages.flatMap((page) => (page.status === 200 ? (page.data.items ?? []) : [])) ?? []
	);
</script>

<svelte:head>
	<title>{m['carriers.title']()}</title>
</svelte:head>

<section class="max-w-full space-y-8 p-4 text-foreground sm:p-6 lg:p-10">
	<header class="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
		<div class="space-y-2">
			<h1 class="text-3xl font-semibold">{m['carriers.title']()}</h1>
			<p class="text-sm text-muted-foreground">{m['carriers.description']()}</p>
		</div>
		<a href={resolve('/app/carriers/new')}>
			<Button>{m['carriers.action']()}</Button>
		</a>
	</header>

	<InfiniteScrollQuery
		{query}
		hasItems={carriers.length > 0}
		loadingItemsLabel={m['carriers.loading']()}
		loadingMoreItemsLabel={m['carriers.loading_more']()}
		notMoreItemsLabel={m['carriers.no_more']()}
		failedToLoadItemsLabel={m['carriers.error']()}
	>
		{#if !carriers.length && query.isPending}
			<Skeleton class="h-12 w-full" />
		{:else if !carriers.length}
			<p class="py-12 text-center text-sm text-muted-foreground">
				{m['carriers.empty']()}
			</p>
		{:else}
			<div class="hidden overflow-x-auto md:block">
				<table class="w-full text-left text-sm">
					<thead class="text-muted-foreground">
						<tr class="border-b border-border/60">
							<th class="px-3 py-3 font-medium">{m['carriers.name']()}</th>
							<th class="px-3 py-3 font-medium">{m['carriers.type.title']()}</th>
							<th class="px-3 py-3 font-medium">{m['carriers.address']()}</th>
							<th class="px-3 py-3 font-medium">{m['carriers.phone']()}</th>
							<th class="px-3 py-3 font-medium">{m['carriers.contact']()}</th>
							<th class="px-3 py-3 text-right font-medium">
								<span class="sr-only">{m['carriers.view']()}</span>
							</th>
						</tr>
					</thead>
					<tbody class="divide-y divide-border/60">
						{#each carriers as carrier (carrier.id)}
							<tr class="hover:bg-muted/20">
								<td class="px-3 py-4 font-medium">{carrier.name}</td>
								<td class="px-3 py-4 text-muted-foreground">{translateCarrierType(carrier.type)}</td
								>

								<td class="px-3 py-4 text-muted-foreground">
									{carrier.address.street}, {carrier.address.number} - {carrier.address.city} - {carrier
										.address.state}
								</td>

								<td class="px-3 py-4 text-muted-foreground">
									{carrier.phoneNumber || m['carriers.empty_value']()}
								</td>

								<td class="px-3 py-4 text-muted-foreground">{carrier.contactName}</td>

								<td class="px-3 py-4 text-right">
									<a href={resolve(`/app/carriers/${carrier.id}`)}>
										<Button
											size="sm"
											aria-label={m['carriers.view']()}
											title={m['carriers.view']()}
										>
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
				{#each carriers as carrier (carrier.id)}
					<div class="flex items-start justify-between gap-4 bg-muted/20 p-4">
						<div>
							<p class="font-medium">{carrier.name}</p>
							<p class="mt-1 text-sm text-muted-foreground">{translateCarrierType(carrier.type)}</p>
							<p class="mt-1 text-sm text-muted-foreground">
								{carrier.address.street}, {carrier.address.number} - {carrier.address.city} - {carrier
									.address.state}
							</p>
							<p class="mt-1 text-sm text-muted-foreground">
								{carrier.phoneNumber || m['carriers.empty_value']()}
							</p>
							<p class="mt-1 text-sm text-muted-foreground">{carrier.contactName}</p>
						</div>
						<a href={resolve(`/app/carriers/${carrier.id}`)}>
							<Button variant="ghost" size="sm" aria-label={m['carriers.view']()}>
								<EyeBold width="1.1rem" height="1.1rem" />
							</Button>
						</a>
					</div>
				{/each}
			</div>
		{/if}
	</InfiniteScrollQuery>
</section>
