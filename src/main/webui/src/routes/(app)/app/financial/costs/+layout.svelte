<script lang="ts">
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { m } from '$lib/paraglide/messages';

	let { children } = $props();

	const pathname = $derived(page.url.pathname);
	const isFleet = $derived(pathname.includes('/costs/fleet'));
	const isTrip = $derived(pathname.includes('/costs/trip'));
	const isOperational = $derived(pathname.includes('/costs/operational'));
</script>

<svelte:head>
	<title>{m['financial.costs.title']()}</title>
</svelte:head>

<main class="space-y-6 text-foreground">
	<header class="space-y-2">
		<h1 class="text-4xl font-semibold tracking-tight sm:text-5xl">
			{m['financial.costs.title']()}
		</h1>
		<p class="max-w-2xl text-sm text-muted-foreground">
			{m['financial.costs.description']()}
		</p>
	</header>

	<nav
		class="flex gap-1 overflow-x-auto border-b border-border"
		aria-label={m['financial.costs.navigation']()}
	>
		<a
			href={resolve('/app/financial/costs/fleet')}
			class={`shrink-0 border-b-2 px-4 py-2 text-sm font-medium transition-colors ${isFleet ? 'border-primary text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
		>
			{m['financial.costs.tabs_fleet']()}
		</a>
		<a
			href={resolve('/app/financial/costs/trip')}
			class={`shrink-0 border-b-2 px-4 py-2 text-sm font-medium transition-colors ${isTrip ? 'border-primary text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
		>
			{m['financial.costs.tabs_trip']()}
		</a>
		<a
			href={resolve('/app/financial/costs/operational')}
			class={`shrink-0 border-b-2 px-4 py-2 text-sm font-medium transition-colors ${isOperational ? 'border-primary text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
		>
			{m['financial.costs.tabs_operational']()}
		</a>
	</nav>

	{@render children()}
</main>
