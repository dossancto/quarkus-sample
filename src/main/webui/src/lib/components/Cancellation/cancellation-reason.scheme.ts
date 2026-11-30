import * as v from 'valibot';
import { CancellationReason } from '$lib/orval/generated/retV1.schemas';
import { m } from '$lib/paraglide/messages.js';

export const cancellationReasonSchema = v.object({
	reason: v.picklist(Object.values(CancellationReason), () =>
		m['cancellation.validation_reason']()
	),
	note: v.pipe(
		v.string(),
		v.trim(),
		v.minLength(1, () => m['cancellation.validation_note']()),
		v.maxLength(1000, () => m['cancellation.validation_note_length']())
	)
});

export type CancellationReasonForm = v.InferOutput<typeof cancellationReasonSchema>;
