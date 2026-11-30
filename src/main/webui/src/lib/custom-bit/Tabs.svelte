<script lang="ts">
	import { Tabs as BitsTabs } from 'bits-ui';
	import type { Snippet } from 'svelte';

	interface Props extends Omit<BitsTabs.RootProps, 'children' | 'child' | 'value'> {
		value?: string;
		children?: Snippet;
		list?: Snippet;
	}

	let { value = $bindable(), children, list, ...props }: Props = $props();
</script>

<BitsTabs.Root bind:value class="w-full" {...props}>
	<BitsTabs.List class="border-b border-border">
		{@render list?.()}
	</BitsTabs.List>
	{@render children?.()}
</BitsTabs.Root>
