<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import type { Snippet } from 'svelte';

	interface Props extends HTMLAttributes<HTMLSpanElement> {
		variant?: 'default' | 'success' | 'error' | 'warning' | 'none';
		size?: 'sm' | 'md';
		class?: string;
		children?: Snippet;
	}

	let { variant = 'default', size = 'md', children, class: className, ...props }: Props = $props();

	const variants = {
		default: 'bg-primary/10 text-primary',
		success: 'bg-emerald-300 text-success',
		error: 'bg-error-bg text-destructive',
		warning: 'bg-yellow-100 text-warning',
		none: ''
	};

	const sizes = {
		sm: 'px-2 py-1 text-xs',
		md: 'px-2.5 py-0.5 text-sm'
	};
</script>

<span
	class={`inline-flex items-center rounded-full font-medium ${variants[variant]} ${sizes[size]} ${className}`}
	{...props}
>
	{@render children?.()}
</span>
