<script lang="ts">
	import { m } from '$lib/paraglide/messages.js';
</script>

<svelte:head>
	<title>{m['site.about.title']()}</title>
	<meta name="description" content={m['site.about.description']()} />
</svelte:head>

<div class="text-column">
	<h1>{m['site.about.heading']()}</h1>

	<p>{m['site.about.organizations']()}</p>
</div>
