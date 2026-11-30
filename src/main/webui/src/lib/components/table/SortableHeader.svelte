<script lang="ts" generics="TField extends string">
	import { ArrowDown, ArrowUp, ArrowUpDown } from '@lucide/svelte';
	import type { TableSort } from './table-sort';

	interface Props {
		field: TField;
		label: string;
		sort: TableSort<TField>;
		onsort: (field: TField) => void;
	}

	let { field, label, sort, onsort }: Props = $props();
</script>

<button
	type="button"
	class={`inline-flex items-center gap-1 uppercase transition-colors hover:text-foreground ${sort.by === field ? 'text-foreground' : ''}`}
	onclick={() => onsort(field)}
>
	{label}
	{#if sort.by !== field}
		<ArrowUpDown size={14} class="opacity-50" />
	{:else if sort.dir === 'asc'}
		<ArrowUp size={14} />
	{:else}
		<ArrowDown size={14} />
	{/if}
</button>
