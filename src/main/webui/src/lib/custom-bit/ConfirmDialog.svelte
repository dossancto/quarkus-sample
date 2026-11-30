<script lang="ts">
	import { m } from '$lib/paraglide/messages.js';
	import Button from './Button.svelte';
	import Dialog from './Dialog.svelte';
	interface Props {
		open?: boolean;
		title?: string;
		message?: string;
		confirmLabel?: string;
		cancelLabel?: string;
		onconfirm: () => void;
	}
	let {
		open = $bindable(false),
		title = m['custom_bits.confirm_dialog.title'](),
		message = m['custom_bits.confirm_dialog.message'](),
		confirmLabel = m['custom_bits.common.confirm'](),
		cancelLabel = m['custom_bits.common.cancel'](),
		onconfirm
	}: Props = $props();
</script>

<Dialog bind:open {title}>
	<div class="space-y-4">
		<div>
			<h2 class="text-start text-lg font-semibold">{title}</h2>
			<p class="mt-1 text-start text-sm text-muted-foreground">{message}</p>
		</div>
		<div class="flex gap-2">
			<Button variant="outline" onclick={() => (open = false)}>{cancelLabel}</Button><Button
				variant="destructive"
				onclick={() => {
					open = false;
					onconfirm();
				}}>{confirmLabel}</Button
			>
		</div>
	</div>
</Dialog>
