<script lang="ts">
	import type { HTMLTextareaAttributes } from 'svelte/elements';

	interface Props extends HTMLTextareaAttributes {
		class?: string;
	}

	let { class: className = '', value = $bindable(''), ...rest }: Props = $props();
</script>

<textarea
	class={`min-h-24 w-full resize-y rounded-2xl border border-input/40 bg-muted/20 px-4 py-3 text-sm text-foreground transition-colors outline-none placeholder:text-muted-foreground/70 focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
	bind:value
	{...rest}></textarea>
