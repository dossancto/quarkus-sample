<script lang="ts">
	import MaskedInput from './MaskedInput.svelte';
	import type { HTMLInputAttributes } from 'svelte/elements';

	interface Props extends HTMLInputAttributes {
		class?: string;
	}

	let { class: className = '', value = $bindable(''), ...rest }: Props = $props();

	function maskDocument(raw: string) {
		const digits = raw.replace(/\D/g, '').slice(0, 14);
		if (digits.length <= 11) {
			return digits
				.replace(/(\d{3})(\d)/, '$1.$2')
				.replace(/(\d{3})(\d)/, '$1.$2')
				.replace(/(\d{3})(\d{1,2})$/, '$1-$2');
		}

		return digits
			.replace(/^(\d{2})(\d)/, '$1.$2')
			.replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
			.replace(/\.(\d{3})(\d)/, '.$1/$2')
			.replace(/(\d{4})(\d)/, '$1-$2');
	}
</script>

<MaskedInput
	bind:value
	class={className}
	mask={maskDocument}
	inputmode="numeric"
	autocomplete="off"
	{...rest}
/>
