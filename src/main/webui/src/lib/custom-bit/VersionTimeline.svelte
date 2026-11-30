<script lang="ts" generics="T extends { version: string | number }">
	import { m } from '$lib/paraglide/messages.js';
	interface Props {
		items: T[];
		selectedVersion?: number;
		onselect: (item: T) => void;
		label?: string;
		versionLabel?: (item: T) => string;
		details?: (item: T) => string;
		date?: (item: T) => string;
	}

	let {
		items,
		selectedVersion,
		onselect,
		label = m['custom_bits.version_timeline.label'](),
		versionLabel = (item) => m['custom_bits.version_timeline.version']({ version: item.version }),
		details,
		date
	}: Props = $props();
</script>

<section class="space-y-4" aria-label={label}>
	<h3 class="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">{label}</h3>
	<div class="relative pl-4">
		<div class="absolute top-2 bottom-2 left-[3px] w-px bg-border" aria-hidden="true"></div>
		<div class="space-y-5">
			{#each items as item (item.version)}
				{@const isSelected = Number(item.version) === selectedVersion}
				<button
					type="button"
					onclick={() => onselect(item)}
					class="group relative block w-full pl-4 text-left transition-colors focus-visible:outline-none"
					aria-current={isSelected ? 'page' : undefined}
				>
					<span
						class={`absolute top-1.5 left-[-3px] h-1.5 w-1.5 rounded-full ${isSelected ? 'bg-primary' : 'bg-muted-foreground/35 group-hover:bg-primary/60'}`}
					></span>
					<div class="flex items-baseline justify-between gap-2">
						<span
							class={`text-sm font-semibold ${isSelected ? 'text-foreground' : 'text-muted-foreground'}`}
						>
							{versionLabel(item)}
						</span>
						{#if date}<span class="text-[11px] text-muted-foreground">{date(item)}</span>{/if}
					</div>
					{#if details}<p class="mt-1 text-xs leading-4 text-muted-foreground">
							{details(item)}
						</p>{/if}
				</button>
			{/each}
		</div>
	</div>
</section>
