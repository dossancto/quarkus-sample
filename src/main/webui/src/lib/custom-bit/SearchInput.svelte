<script lang="ts">
	import MinimalisticMagniferOutline from '@iconify-svelte/solar/minimalistic-magnifer-outline';
	import type { HTMLInputAttributes } from 'svelte/elements';
	import Input from './Input.svelte';

	interface Props extends HTMLInputAttributes {
		class?: string;
	}

	let { class: className = '', value = $bindable(), ...rest }: Props = $props();
</script>

<div class="relative w-full">
	<MinimalisticMagniferOutline
		height="1.1rem"
		aria-hidden="true"
		class="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted-foreground"
	/>
	<Input type="search" bind:value class={`pl-11 ${className}`} {...rest} />
</div>
