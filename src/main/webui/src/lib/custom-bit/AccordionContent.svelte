<script lang="ts">
	import { Accordion as BitsAccordion } from 'bits-ui';
	import type { Snippet } from 'svelte';

	interface Props {
		class?: string;
		children?: Snippet;
	}

	let { class: className = '', children }: Props = $props();
</script>

<BitsAccordion.Content class={`overflow-hidden px-4 pb-4 ${className}`}>
	{@render children?.()}
</BitsAccordion.Content>
