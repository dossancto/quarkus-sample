<script lang="ts">
	import { getContext } from 'svelte';
	import ClipboardListBold from '@iconify-svelte/solar/clipboard-list-bold';
	import Widget2Bold from '@iconify-svelte/solar/widget-2-bold';
	import { m } from '$lib/paraglide/messages';
	import {
		operationsViewModeKey,
		setOperationsViewMode,
		type OperationsViewModeState
	} from '$lib/operations-view-mode.svelte';

	const viewMode = getContext<OperationsViewModeState>(operationsViewModeKey);
</script>

<div
	class="inline-flex shrink-0 items-center rounded-full bg-muted/40 p-1"
	role="group"
	aria-label={m['operations.view_mode']()}
>
	<button
		type="button"
		class={`grid size-9 place-items-center rounded-full transition-colors ${viewMode.mode === 'kanban' ? 'bg-card text-primary shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
		aria-label={m['operations.kanban']()}
		aria-pressed={viewMode.mode === 'kanban'}
		title={m['operations.kanban']()}
		onclick={() => setOperationsViewMode(viewMode, 'kanban')}
	>
		<Widget2Bold width="1.1rem" height="1.1rem" />
	</button>
	<button
		type="button"
		class={`grid size-9 place-items-center rounded-full transition-colors ${viewMode.mode === 'list' ? 'bg-card text-primary shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
		aria-label={m['operations.list']()}
		aria-pressed={viewMode.mode === 'list'}
		title={m['operations.list']()}
		onclick={() => setOperationsViewMode(viewMode, 'list')}
	>
		<ClipboardListBold width="1.1rem" height="1.1rem" />
	</button>
</div>
