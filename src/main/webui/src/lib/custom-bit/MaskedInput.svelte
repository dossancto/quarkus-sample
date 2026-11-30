<script lang="ts">
	import Input from './Input.svelte';
	import type { HTMLInputAttributes } from 'svelte/elements';

	interface Props extends HTMLInputAttributes {
		class?: string;
		mask: (value: string) => string;
	}

	let { class: className = '', mask, value = $bindable(''), oninput, ...rest }: Props = $props();

	function handleInput(event: Event & { currentTarget: EventTarget & HTMLInputElement }) {
		const target = event.currentTarget;
		value = mask(target.value);
		target.value = value;
		oninput?.(event);
	}
</script>

<Input bind:value class={className} oninput={handleInput} {...rest} />
