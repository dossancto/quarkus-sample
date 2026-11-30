<script lang="ts">
	import { m } from '$lib/paraglide/messages.js';
	import TrashBinTrashOutline from '@iconify-svelte/solar/trash-bin-trash-outline';
	import { CircleCheck, CircleX } from '@lucide/svelte';
	import ConfirmDialog from './ConfirmDialog.svelte';
	import { toast } from './toast.svelte';

	interface Props {
		/** Name of the item shown in the confirmation message. */
		name: string;
		/** Performs the deletion; resolves to true when it succeeded. */
		ondelete: () => Promise<boolean>;
		label?: string;
		class?: string;
	}

	let {
		name,
		ondelete,
		label = m['custom_bits.delete_button.label'](),
		class: className = ''
	}: Props = $props();

	let open = $state(false);
	let deleting = $state(false);

	function openDialog(event: MouseEvent) {
		event.preventDefault();
		event.stopPropagation();
		open = true;
	}

	async function confirmDelete() {
		deleting = true;
		const deleted = await ondelete()
			.catch(() => false)
			.finally(() => (deleting = false));

		if (deleted) {
			toast.success(m['custom_bits.delete_button.success_title'](), {
				body: m['custom_bits.delete_button.success_body']({ name }),
				icon: CircleCheck
			});
			return;
		}

		toast.error(m['custom_bits.delete_button.error_title'](), {
			body: m['custom_bits.delete_button.error_body'](),
			icon: CircleX
		});
	}
</script>

<button
	type="button"
	class={`inline-flex shrink-0 items-center justify-center rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive disabled:pointer-events-none disabled:opacity-50 ${className}`}
	aria-label={label}
	title={label}
	disabled={deleting}
	onclick={openDialog}
>
	<TrashBinTrashOutline height="1.1rem" />
</button>

<ConfirmDialog
	bind:open
	title={m['custom_bits.delete_button.confirm_title']()}
	message={m['custom_bits.delete_button.confirm_message']({ name })}
	confirmLabel={m['custom_bits.delete_button.confirm']()}
	onconfirm={confirmDelete}
/>
