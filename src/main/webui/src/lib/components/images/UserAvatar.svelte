<script lang="ts">
	import { initialsOf } from './image-files';

	interface Props {
		name: string;
		src?: string | null;
		class?: string;
	}

	let { name, src, class: className = 'h-10 w-10 text-sm' }: Props = $props();
</script>

{#if src}
	<img
		{src}
		alt={name}
		class={`shrink-0 rounded-full border border-border object-cover ${className}`}
	/>
{:else}
	<span
		class={`inline-flex shrink-0 items-center justify-center rounded-full bg-primary/15 font-semibold text-primary ${className}`}
		aria-hidden="true"
	>
		{initialsOf(name)}
	</span>
{/if}
