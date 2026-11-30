<script lang="ts">
	import { Tabs as BitsTabs } from 'bits-ui';

	interface Props {
		value: string;
		label: string;
		count?: number;
	}

	let { value, label, count }: Props = $props();
</script>

<BitsTabs.Trigger
	{value}
	class="border-b-2 border-transparent px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground data-[state=active]:border-primary data-[state=active]:text-foreground"
>
	{label}
	{#if count !== undefined}
		<span class="ml-1 text-xs text-muted-foreground">{count}</span>
	{/if}
</BitsTabs.Trigger>
