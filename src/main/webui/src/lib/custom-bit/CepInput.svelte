<script lang="ts">
	import MaskedInput from './MaskedInput.svelte';
	import type { HTMLInputAttributes } from 'svelte/elements';
	import { maskCep } from '$lib/utils/masks';

	interface Props extends HTMLInputAttributes {
		class?: string;
	}

	let { class: className = '', value = $bindable(''), ...rest }: Props = $props();
</script>

<MaskedInput
	bind:value
	class={className}
	mask={maskCep}
	inputmode="numeric"
	autocomplete="off"
	{...rest}
/>
