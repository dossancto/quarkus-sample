<script lang="ts">
	import * as v from 'valibot';
	import { Button, Dialog, Field, Textarea } from '$lib/custom-bit';
	import type { CancellationReason } from '$lib/orval/generated/retV1.schemas';
	import { m } from '$lib/paraglide/messages';
	import CancellationReasonPicker from './CancellationReasonPicker.svelte';
	import {
		cancellationReasonSchema,
		type CancellationReasonForm
	} from './cancellation-reason.scheme';

	interface Props {
		open?: boolean;
		title: string;
		pending?: boolean;
		onconfirm: (payload: CancellationReasonForm) => void;
	}

	let { open = $bindable(false), title, pending = false, onconfirm }: Props = $props();

	let reason = $state<CancellationReason | null>(null);
	let note = $state('');
	let errors = $state<{ reason?: string; note?: string }>({});

	function confirm() {
		const result = v.safeParse(cancellationReasonSchema, { reason, note });

		if (!result.success) {
			errors = {
				reason: result.issues.find((issue) => issue.path?.[0]?.key === 'reason')?.message,
				note: result.issues.find((issue) => issue.path?.[0]?.key === 'note')?.message
			};
			return;
		}

		errors = {};
		onconfirm(result.output);
	}
</script>

<Dialog bind:open {title}>
	<div class="max-h-[85dvh] space-y-6 overflow-y-auto">
		<div>
			<h2 class="text-start text-lg font-semibold">{title}</h2>
			<p class="mt-1 text-start text-sm text-muted-foreground">{m['cancellation.description']()}</p>
		</div>

		<CancellationReasonPicker bind:value={reason} error={errors.reason} />

		<Field label={m['cancellation.note_label']()} name="cancellation-note">
			<Textarea
				bind:value={note}
				id="cancellation-note"
				placeholder={m['cancellation.note_placeholder']()}
				aria-invalid={errors.note ? 'true' : undefined}
				rows={4}
			/>
		</Field>
		{#if errors.note}
			<p class="text-sm text-destructive" role="alert">{errors.note}</p>
		{/if}

		<div class="flex flex-col gap-2 sm:flex-row sm:justify-end">
			<Button variant="outline" onclick={() => (open = false)}>{m['cancellation.keep']()}</Button>
			<Button variant="destructive" disabled={pending} onclick={confirm}>
				{m['cancellation.confirm']()}
			</Button>
		</div>
	</div>
</Dialog>
