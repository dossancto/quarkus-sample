<script lang="ts">
	import { Popover as BitsPopover } from 'bits-ui';
	import type { Snippet } from 'svelte';

	interface Props {
		open?: boolean;
		/** Content of the trigger button. */
		trigger: Snippet;
		triggerLabel?: string;
		triggerClass?: string;
		side?: 'top' | 'right' | 'bottom' | 'left';
		align?: 'start' | 'center' | 'end';
		sideOffset?: number;
		class?: string;
		children: Snippet;
		onOpenChange?: (open: boolean) => void;
		disabled?: boolean;
	}

	let {
		open = $bindable(false),
		trigger,
		triggerLabel,
		triggerClass = '',
		side = 'bottom',
		align = 'end',
		sideOffset = 6,
		class: className = '',
		children,
		onOpenChange,
		disabled = false
	}: Props = $props();
</script>

<BitsPopover.Root bind:open {onOpenChange}>
	<BitsPopover.Trigger
		type="button"
		aria-label={triggerLabel}
		title={triggerLabel}
		{disabled}
		class={`inline-flex items-center justify-center rounded-xs text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring ${triggerClass}`}
	>
		{@render trigger()}
	</BitsPopover.Trigger>
	<BitsPopover.Portal>
		<BitsPopover.Content
			{side}
			{align}
			{sideOffset}
			class={`z-50 w-80 max-w-[calc(100vw-2rem)] rounded-xs border border-border bg-card shadow-lg outline-none ${className}`}
		>
			{@render children()}
		</BitsPopover.Content>
	</BitsPopover.Portal>
</BitsPopover.Root>
