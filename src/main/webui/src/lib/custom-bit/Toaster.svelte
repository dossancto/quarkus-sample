<script lang="ts">
	import { m } from '$lib/paraglide/messages.js';
	import { Portal } from 'bits-ui';
	import { flip } from 'svelte/animate';
	import { fly } from 'svelte/transition';
	import Toast from './Toast.svelte';
	import { toasts, type ToastPosition } from './toast.svelte';

	interface Props {
		/** Position used by toasts that don't set their own. */
		position?: ToastPosition;
	}

	let { position = 'bottom-right' }: Props = $props();

	const positions: ToastPosition[] = [
		'top-left',
		'top-center',
		'top-right',
		'bottom-left',
		'bottom-center',
		'bottom-right'
	];

	const placement: Record<ToastPosition, string> = {
		'top-left': 'top-4 left-4 items-start',
		'top-center': 'top-4 left-1/2 -translate-x-1/2 items-center',
		'top-right': 'top-4 right-4 items-end',
		'bottom-left': 'bottom-4 left-4 items-start flex-col-reverse',
		'bottom-center': 'bottom-4 left-1/2 -translate-x-1/2 items-center flex-col-reverse',
		'bottom-right': 'bottom-4 right-4 items-end flex-col-reverse'
	};

	const grouped = $derived(
		positions
			.map((pos) => ({ pos, items: toasts.filter((item) => (item.position ?? position) === pos) }))
			.filter((group) => group.items.length > 0)
	);
</script>

<Portal>
	{#each grouped as group (group.pos)}
		<section
			aria-label={m['custom_bits.toaster.label']()}
			class={`pointer-events-none fixed z-100 flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2 ${placement[group.pos]}`}
		>
			{#each group.items as item (item.id)}
				<div
					class="w-full"
					animate:flip={{ duration: 200 }}
					transition:fly={{ y: group.pos.startsWith('top') ? -16 : 16, duration: 200 }}
				>
					<Toast {item} />
				</div>
			{/each}
		</section>
	{/each}
</Portal>
