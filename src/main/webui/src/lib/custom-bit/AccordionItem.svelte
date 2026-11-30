<script lang="ts">
	import { Accordion as BitsAccordion } from 'bits-ui';
	import type { Snippet } from 'svelte';

	interface Props {
		value: string;
		children?: Snippet;
	}

	let { value, children }: Props = $props();
</script>

<BitsAccordion.Item {value}>
	{@render children?.()}
</BitsAccordion.Item>
