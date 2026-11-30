<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	interface Props extends HTMLAttributes<HTMLDivElement> {
		label: string;
		name?: string;
		description?: string;
		children: Snippet;
	}

	let { label, name, description, children, class: className = '', ...rest }: Props = $props();
</script>

<div class={`grid gap-2 ${className}`} {...rest}>
	<div>
		<label class="text-sm font-semibold text-foreground" for={name}>{label}</label>
		{#if description}
			<p class="text-[0.8125rem] text-muted-foreground">{description}</p>
		{:else}
			<p class="text-[0.8125rem] text-muted-foreground">&#8203;</p>
		{/if}
	</div>

	<div class="min-w-0">
		{@render children()}
	</div>
</div>
