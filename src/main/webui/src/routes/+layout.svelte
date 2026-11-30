<script lang="ts">
	import './layout.css';
	import { QueryClient, QueryClientProvider } from '@tanstack/svelte-query';
	import { Toaster } from '$lib/custom-bit';
	import { onMount } from 'svelte';
	import { browser } from '$app/env';
	import { PUBLIC_CLARITY_TOKEN } from '$env/static/public';
	const queryClient = new QueryClient();

	let { children } = $props();

	onMount(() => {
		if (browser && PUBLIC_CLARITY_TOKEN) {
			import('@microsoft/clarity').then((Clarity) => {
				Clarity.default.init(PUBLIC_CLARITY_TOKEN);
			});
		}
	});
</script>

<QueryClientProvider client={queryClient}>
	{@render children()}
</QueryClientProvider>

<Toaster />
