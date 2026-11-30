<script lang="ts">
	import { Button } from '$lib/custom-bit';
	import { m } from '$lib/paraglide/messages';

	interface Props {
		page: number;
		totalPages: number;
		onchange: (page: number) => void;
	}
	let { page, totalPages, onchange }: Props = $props();
</script>

<div class="flex items-center justify-end gap-3 pt-1">
	<Button variant="secondary" size="sm" disabled={page <= 1} onclick={() => onchange(page - 1)}
		>{m['dashboard.reports.pagination.previous']()}</Button
	>
	<span class="min-w-12 text-center text-sm text-muted-foreground">{page} / {totalPages}</span>
	<Button
		variant="secondary"
		size="sm"
		disabled={page >= totalPages}
		onclick={() => onchange(page + 1)}>{m['dashboard.reports.pagination.next']()}</Button
	>
</div>
