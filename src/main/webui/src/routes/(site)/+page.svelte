<script lang="ts">
	import { m } from '$lib/paraglide/messages.js';
	import { Button } from '$lib/custom-bit';
	import { resolve } from '$app/paths';
</script>

<svelte:head>
	<title>{m['site.home.title']()}</title>
	<meta name="description" content={m['site.home.description']()} />
</svelte:head>

<section>
	<h1>{m['site.home.title']()}</h1>
	<p>{m['site.home.description']()}</p>
	<a href={resolve('/(site)/account/login')}><Button>{m['site.header.login']()}</Button></a>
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
