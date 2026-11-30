<script lang="ts">
	import { Button } from '$lib/custom-bit';
	import { m } from '$lib/paraglide/messages.js';

	interface Props {
		page: number;
		totalPages: number;
		hasPrevious: boolean;
		hasMore: boolean;
		loading?: boolean;
		onchange: (page: number) => void;
	}

	let { page, totalPages, hasPrevious, hasMore, loading = false, onchange }: Props = $props();
</script>

{#if totalPages > 1}
	<nav class="flex items-center justify-end gap-2" aria-label={m['data_table.pagination']()}>
		<Button
			variant="outline"
			size="sm"
			disabled={!hasPrevious || loading}
			onclick={() => onchange(page - 1)}
		>
			{m['data_table.previous']()}
		</Button>
		<span class="text-sm text-muted-foreground tabular-nums">
			{m['data_table.page_of']({ page, total: totalPages })}
		</span>
		<Button
			variant="outline"
			size="sm"
			disabled={!hasMore || loading}
			onclick={() => onchange(page + 1)}
		>
			{m['data_table.next']()}
		</Button>
	</nav>
{/if}
