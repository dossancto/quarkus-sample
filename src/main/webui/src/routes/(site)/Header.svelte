<script lang="ts">
	import { m } from '$lib/paraglide/messages.js';
	import { Navbar } from '$lib/custom-bit';

	let { isLoggedIn = false }: { isLoggedIn?: boolean } = $props();
</script>

<Navbar>
	<!-- <Navbar.Section> -->
	<!-- 	<a class="brand" href="/">Next</a> -->
	<!-- 	<Navbar.NavLink href="/">{m['site.header.home']()}</Navbar.NavLink> -->
	<!-- 	<Navbar.NavLink href="/about">{m['site.header.about']()}</Navbar.NavLink> -->
	<!-- </Navbar.Section> -->

	<Navbar.Section type="end">
		{#if isLoggedIn}
			<Navbar.NavLink href="/settings/preferences">{m['settings.sidebar.title']()}</Navbar.NavLink>
		{:else}
			<Navbar.NavLink href="/account/login">{m['site.header.login']()}</Navbar.NavLink>
			<Navbar.NavLink href="/account/register">{m['site.header.register']()}</Navbar.NavLink>
		{/if}
	</Navbar.Section>
</Navbar>

<style>
	.brand {
		display: inline-flex;
		align-items: center;
		padding: 0.625rem 0.875rem;
		font-weight: 700;
		text-decoration: none;
		color: var(--foreground);
	}
</style>
