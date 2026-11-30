<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	interface Props extends HTMLAttributes<HTMLDivElement> {
		variant?: 'default' | 'secondary' | 'transparent';
		children: Snippet;
	}

	let { variant = 'transparent', children, ...props }: Props = $props();

	const variants = {
		default: 'bg-card border-border border shadow-xs',
		secondary: 'bg-card shadow-xs',
		transparent: 'bg-transparent'
	};
</script>

<div class={`rounded-xs  p-4 ${variants[variant]}`} {...props}>
	{@render children()}
</div>
