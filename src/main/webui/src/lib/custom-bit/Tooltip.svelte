<script lang="ts">
	import { Tooltip as BitsTooltip } from 'bits-ui';
	import type { Snippet } from 'svelte';

	interface Props {
		/** Text shown in the tooltip bubble. */
		content: string;
		/** Content of the trigger. */
		children: Snippet;
		side?: 'top' | 'right' | 'bottom' | 'left';
		align?: 'start' | 'center' | 'end';
		sideOffset?: number;
		class?: string;
	}

	let {
		content,
		children,
		side = 'top',
		align = 'center',
		sideOffset = 6,
		class: className = ''
	}: Props = $props();
</script>

<BitsTooltip.Provider>
	<BitsTooltip.Root>
		<BitsTooltip.Trigger
			type="button"
			class={`rounded-xs outline-none focus-visible:ring-2 focus-visible:ring-ring ${className}`}
		>
			{@render children()}
		</BitsTooltip.Trigger>
		<BitsTooltip.Portal>
			<BitsTooltip.Content
				{side}
				{align}
				{sideOffset}
				class="z-50 rounded-xs bg-foreground px-2 py-1 text-xs text-background shadow-md"
			>
				{content}
			</BitsTooltip.Content>
		</BitsTooltip.Portal>
	</BitsTooltip.Root>
</BitsTooltip.Provider>
