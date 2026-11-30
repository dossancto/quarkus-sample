<script lang="ts">
	import { m } from '$lib/paraglide/messages.js';
	import Header from './Header.svelte';

	let { children, data } = $props();
</script>

<div class="app">
	<Header isLoggedIn={data.isLoggedIn} />
	<main>
		{@render children()}
	</main>

	<!-- <footer> -->
	<!-- 	<p>{m['site.footer.text']()}</p> -->
	<!-- </footer> -->
</div>

<style>
	.app {
		display: flex;
		flex-direction: column;
		min-height: 100vh;
		width: 100%;
		transition: left 0.3s ease-in-out;
	}

	main {
		flex: 1;
		display: flex;
		flex-direction: column;
		padding: 1rem;
		width: 100%;
		box-sizing: border-box;
	}

	footer {
		display: flex;
		flex-direction: column;
		justify-content: center;
		align-items: center;
		padding: 12px;
	}

	@media (min-width: 480px) {
		footer {
			padding: 12px 0;
		}
	}
</style>
