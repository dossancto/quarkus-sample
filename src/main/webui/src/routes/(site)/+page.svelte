<script lang="ts">
	import { m } from '$lib/paraglide/messages.js';
	import Counter from './Counter.svelte';
</script>

<svelte:head>
	<title>{m['site.home.title']()}</title>
	<meta name="description" content={m['site.home.description']()} />
</svelte:head>

<section>
	<Counter />
</section>

<style>
	section {
		display: flex;
		flex-direction: column;
		justify-content: center;
		align-items: center;
		flex: 0.6;
	}
</style>
