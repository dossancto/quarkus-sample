<script lang="ts">
	import { m } from '$lib/paraglide/messages.js';
	import type { Snippet } from 'svelte';

	interface Props {
		open?: boolean;
		title?: string;
		mobileDirection?: 'bottom' | 'top';
		children: Snippet;
		onClose?: () => void;
	}

	let {
		open = $bindable(false),
		title = m['custom_bits.dialog.title'](),
		mobileDirection = 'bottom',
		children,
		onClose
	}: Props = $props();
	let mobile = $state(false);

	$effect(() => {
		const media = window.matchMedia('(max-width: 767px)');
		const update = () => (mobile = media.matches);
		update();
		media.addEventListener('change', update);
		return () => media.removeEventListener('change', update);
	});
	function close() {
		open = false;
		onClose?.();
	}
</script>

{#if open}
	<div class="fixed inset-0 z-50 flex items-center justify-center p-4">
		<button
			type="button"
			aria-label={m['custom_bits.dialog.close']()}
			class="absolute inset-0 bg-black/50"
			onclick={close}
		></button>
		<div
			class={`relative z-10 w-full max-w-md rounded-lg border border-border bg-card p-5 shadow-xl ${mobile ? `fixed inset-x-0 ${mobileDirection === 'bottom' ? 'bottom-0 rounded-b-none' : 'top-0 rounded-t-none'}` : ''}`}
			role="dialog"
			aria-modal="true"
			aria-label={title}
		>
			{@render children()}
		</div>
	</div>
{/if}
