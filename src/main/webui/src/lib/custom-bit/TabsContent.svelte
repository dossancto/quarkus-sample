<script lang="ts">
	import { Tabs as BitsTabs } from 'bits-ui';
	import type { Snippet } from 'svelte';

	interface Props {
		value: string;
		children?: Snippet;
	}

	let { value, children }: Props = $props();
</script>

<BitsTabs.Content {value} class="mt-4">
	{@render children?.()}
</BitsTabs.Content>
