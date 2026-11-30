<script lang="ts">
	import { m } from '$lib/paraglide/messages.js';
	import { Button } from 'bits-ui';
	import { X } from '@lucide/svelte';
	import { onDestroy, untrack } from 'svelte';
	import { toast, type ToastItem } from './toast.svelte';

	interface Props {
		item: ToastItem;
	}

	let { item }: Props = $props();

	const levels = {
		success:
			'border-emerald-500/40 bg-emerald-50 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-100',
		error: 'border-destructive/50 bg-red-50 text-red-900 dark:bg-red-950 dark:text-red-100',
		info: 'border-sky-500/40 bg-sky-50 text-sky-900 dark:bg-sky-950 dark:text-sky-100',
		warning: 'border-amber-500/50 bg-amber-50 text-amber-900 dark:bg-amber-950 dark:text-amber-100'
	};

	let timer: ReturnType<typeof setTimeout> | undefined;
	let remaining = untrack(() => item.duration);
	let startedAt = 0;

	function start() {
		if (!Number.isFinite(remaining)) return;
		startedAt = Date.now();
		timer = setTimeout(() => toast.dismiss(item.id), remaining);
	}

	function pause() {
		if (timer === undefined) return;
		clearTimeout(timer);
		timer = undefined;
		remaining -= Date.now() - startedAt;
	}

	start();
	onDestroy(pause);

	const Icon = $derived(item.icon);
</script>

<div
	role={item.level === 'error' ? 'alert' : 'status'}
	aria-live={item.level === 'error' ? 'assertive' : 'polite'}
	class={`pointer-events-auto flex w-full items-start gap-3 rounded-md border p-4 shadow-lg ${levels[item.level]}`}
	onmouseenter={pause}
	onmouseleave={start}
>
	{#if Icon}
		<div class="shrink-0 pt-0.5">
			<Icon class="h-5 w-5" />
		</div>
	{/if}

	<div class="min-w-0 flex-1">
		<p class="text-sm font-semibold">{item.title}</p>
		{#if item.body}
			<p class="mt-1 text-sm opacity-80">{item.body}</p>
		{/if}
	</div>

	<Button.Root
		type="button"
		aria-label={m['custom_bits.toaster.close']()}
		class="shrink-0 rounded-xs p-0.5 opacity-60 transition-opacity hover:opacity-100 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
		onclick={() => toast.dismiss(item.id)}
	>
		<X class="h-4 w-4" />
	</Button.Root>
</div>
