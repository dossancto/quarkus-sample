import * as v from 'valibot';
import { m } from '$lib/paraglide/messages.js';
import { addressValidator } from '$lib/validators/address.validator';
import { isValidCnpj } from '$lib/validators';

const required = () =>
	v.pipe(
		v.string(),
		v.trim(),
		v.minLength(1, () => m['settings.organization.validation.required']())
	);

export const updateOrganizationSchema = v.object({
	name: v.pipe(
		required(),
		v.maxLength(255, () => m['settings.organization.validation.max_length']())
	),
	document: v.pipe(
		required(),
		v.check(
			(document) => document.replace(/\D/g, '').length === 14 && isValidCnpj(document),
			() => m['settings.organization.validation.invalid_document']()
		)
	),
	description: v.pipe(
		required(),
		v.maxLength(2048, () => m['settings.organization.validation.max_length']())
	),
	contactEmail: v.pipe(
		required(),
		v.email(() => m['settings.organization.validation.invalid_email']()),
		v.maxLength(320, () => m['settings.organization.validation.max_length']())
	),
	contactPhoneNumber: v.pipe(
		required(),
		v.maxLength(20, () => m['settings.organization.validation.max_length']())
	),
	address: addressValidator
});

export type UpdateOrganizationForm = v.InferOutput<typeof updateOrganizationSchema>;
