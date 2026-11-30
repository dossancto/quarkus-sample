import * as v from 'valibot';
import { m } from '$lib/paraglide/messages.js';
import { isValidCnpj, isValidCpf } from '$lib/validators';

export const createOrganizationSchema = v.object({
	name: v.pipe(
		v.string(),
		v.trim(),
		v.minLength(1, () => m['onboarding.validation.name_required']())
	),
	description: v.pipe(
		v.string(),
		v.trim(),
		v.minLength(1, () => m['onboarding.validation.description_required']())
	),
	clinicEmail: v.pipe(
		v.string(),
		v.trim(),
		v.email(() => m['onboarding.validation.invalid_clinic_email']())
	),
	ownerPhoneNumber: v.pipe(
		v.string(),
		v.trim(),
		v.minLength(1, () => m['onboarding.validation.phone_required']())
	),
	document: v.pipe(
		v.string(),
		v.trim(),
		v.minLength(1, () => m['onboarding.validation.document_required']()),
		v.check(
			(document) =>
				(document.replace(/\D/g, '').length === 14 ? isValidCnpj : isValidCpf)(document),
			() => m['onboarding.validation.invalid_document']()
		)
	),
	address: v.object({
		postalCode: v.pipe(
			v.string(),
			v.trim(),
			v.minLength(1, () => m['onboarding.validation.postal_code_required']())
		),
		street: v.pipe(
			v.string(),
			v.trim(),
			v.minLength(1, () => m['onboarding.validation.street_required']())
		),
		number: v.pipe(
			v.string(),
			v.trim(),
			v.minLength(1, () => m['onboarding.validation.number_required']())
		),
		complement: v.string(),
		neighborhood: v.pipe(
			v.string(),
			v.trim(),
			v.minLength(1, () => m['onboarding.validation.district_required']())
		),
		city: v.pipe(
			v.string(),
			v.trim(),
			v.minLength(1, () => m['onboarding.validation.city_required']())
		),
		state: v.pipe(
			v.string(),
			v.trim(),
			v.minLength(2, () => m['onboarding.validation.state_required']())
		),
		country: v.literal('BR')
	})
});

export type CreateOrganizationForm = v.InferInput<typeof createOrganizationSchema>;
