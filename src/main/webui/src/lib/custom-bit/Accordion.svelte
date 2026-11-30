<script lang="ts">
	import { Accordion as BitsAccordion } from 'bits-ui';
	import type { Snippet } from 'svelte';

	interface Props {
		value?: string[];
		children?: Snippet;
	}

	let { value = $bindable(), children }: Props = $props();
</script>

<BitsAccordion.Root type="multiple" bind:value class="w-full">
	{@render children?.()}
</BitsAccordion.Root>
