<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLButtonAttributes } from 'svelte/elements';

	interface Props extends HTMLButtonAttributes {
		variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive' | 'warning';
		size?: 'sm' | 'md' | 'lg';
		disabled?: boolean;
		class?: string;
		children: Snippet;
	}

	let {
		variant = 'primary',
		size = 'md',
		children,
		disabled,
		class: className,
		...rest
	}: Props = $props();

	const variants = {
		primary: 'bg-primary text-primary-foreground hover:bg-primary/90',
		secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/90',
		outline: 'border border-primary text-primary hover:bg-primary/10',
		ghost: 'text-foreground hover:bg-muted',
		destructive: 'bg-destructive text-destructive-foreground hover:bg-destructive/90',
		warning: 'bg-warning text-warning-foreground hover:bg-warning/90'
	};

	const sizes = {
		sm: 'px-4 py-2 text-sm',
		md: 'px-5 py-2 text-base',
		lg: 'px-6 py-4 text-lg'
	};
</script>

<button
	class={`inline-flex items-center justify-center rounded-full font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50 ${className} ${variants[variant]} ${sizes[size]}`}
	{disabled}
	{...rest}
>
	{@render children()}
</button>
