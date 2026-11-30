<script lang="ts">
	import { Accordion as BitsAccordion } from 'bits-ui';
	import type { Snippet } from 'svelte';

	let { children }: { children?: Snippet } = $props();
</script>

<BitsAccordion.Header>
	{@render children?.()}
</BitsAccordion.Header>
