<script lang="ts">
	import { AlertCircle } from '@lucide/svelte';
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	interface Props extends HTMLAttributes<HTMLDivElement> {
		variant?: 'default' | 'error' | 'success' | 'warning';
		children: Snippet;
	}

	let { variant = 'default', children, ...props }: Props = $props();

	const variants = {
		default: 'bg-muted/50 border-muted text-muted-foreground',
		error: 'bg-error-bg border-destructive text-destructive',
		success: 'bg-success-bg border-success text-success',
		warning: 'bg-yellow-100 border-yellow-300 text-warning'
	};
</script>

<div class={`flex gap-3 rounded-xs border p-4 ${variants[variant]}`} {...props}>
	<div class="shrink-0">
		<AlertCircle class="h-5 w-5" />
	</div>
	<div class="flex-1">
		{@render children()}
	</div>
</div>
