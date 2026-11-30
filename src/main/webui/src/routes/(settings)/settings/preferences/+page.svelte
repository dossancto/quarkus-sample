<script lang="ts">
	import { browser } from '$app/environment';
	import { m } from '$lib/paraglide/messages.js';
	import { getLocale, locales, setLocale } from '$lib/paraglide/runtime';
	import { Switch } from '$lib/custom-bit';

	type ThemeMode = 'light' | 'dark';

	let { data } = $props();

	// svelte-ignore state_referenced_locally: Its fine
	let themeMode = $state<ThemeMode>((data.themeMode as ThemeMode) ?? 'light');

	let darkThemeSelected = $derived(themeMode === 'dark');

	function toogleTheme(_checked: boolean) {
		if (darkThemeSelected) {
			setTheme('light');
		} else {
			setTheme('dark');
		}
	}

	function setTheme(mode: ThemeMode) {
		themeMode = mode;
		if (browser) {
			document.cookie = `theme_mode=${mode}; path=/; max-age=31536000; samesite=lax`;
			document.documentElement.classList.toggle('dark', mode === 'dark');
		}
	}
</script>

<svelte:head>
	<title>{m['preferences.title']()}</title>
</svelte:head>

<div class="mx-auto w-full space-y-8 p-4 lg:p-6">
	<div class="flex items-start justify-between gap-6">
		<div class="space-y-2">
			<h1 class="text-3xl font-semibold tracking-tight">{m['preferences.title']()}</h1>
			<p class="max-w-2xl text-sm text-muted-foreground">{m['preferences.subtitle']()}</p>
		</div>
	</div>

	<div class="space-y-8">
		<section class="space-y-3">
			<div class="space-y-1">
				<h2 class="text-base font-semibold">{m['preferences.theme.title']()}</h2>
				<p class="text-sm text-muted-foreground">{m['preferences.theme.description']()}</p>
			</div>
			<div class="flex items-center gap-4 rounded-xs px-0 py-2">
				<span class="text-sm text-foreground">{m['preferences.theme.dark_mode']()}</span>
				<Switch checked={darkThemeSelected} ontoggle={toogleTheme} />
			</div>
		</section>

		<section class="space-y-3">
			<div class="space-y-1">
				<h2 class="text-base font-semibold">{m['preferences.language.title']()}</h2>
				<p class="text-sm text-muted-foreground">{m['preferences.language.description']()}</p>
			</div>
			<div class="max-w-sm">
				<select
					class="h-10 w-full rounded-xs border border-border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
					value={getLocale()}
					onchange={(event) => {
						const locale = event.currentTarget.value;
						setLocale(locale as 'en' | 'pt-br');
					}}
				>
					{#each locales as locale}
						<option value={locale}>{locale}</option>
					{/each}
				</select>
			</div>
		</section>
	</div>
</div>
