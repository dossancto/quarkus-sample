import * as v from 'valibot';
import { m } from '$lib/paraglide/messages.js';
import { isValidCnpj, isValidCpf } from '$lib/validators';

export const onboardingSchema = v.object({
	name: v.pipe(
		v.string(),
		v.trim(),
		v.minLength(1, () =>
			m['validation.value_required']({ field_name: m['onboarding.organization_name']() })
		)
	),
	description: v.pipe(
		v.string(),
		v.trim(),
		v.minLength(1, () =>
			m['validation.value_required']({ field_name: m['onboarding.description_label']() })
		)
	),
	document: v.pipe(
		v.string(),
		v.trim(),
		v.minLength(1, () =>
			m['validation.value_required']({ field_name: m['onboarding.document']() })
		),
		v.check(
			(value) => {
				const digits = value.replace(/\D/g, '');
				return digits.length === 11
					? isValidCpf(value)
					: digits.length === 14 && isValidCnpj(value);
			},
			() => m['validation.invalid_document']()
		)
	)
});

export type OnboardingForm = v.InferInput<typeof onboardingSchema>;
