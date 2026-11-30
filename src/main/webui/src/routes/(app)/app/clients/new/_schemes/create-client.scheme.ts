import * as v from 'valibot';
import { m } from '$lib/paraglide/messages.js';
import { isValidCnpj } from '$lib/validators';

const required = () =>
	v.pipe(
		v.string(),
		v.trim(),
		v.minLength(1, () => m['clients.new.validation.required']())
	);

export const createClientSchema = v.object({
	name: required(),
	document: v.pipe(
		required(),
		v.check(isValidCnpj, () => m['clients.new.validation.document']())
	),
	email: v.pipe(
		required(),
		v.email(() => m['clients.new.validation.email']())
	),
	phoneNumber: v.pipe(
		required(),
		v.maxLength(20, () => m['clients.new.validation.max_length']())
	),
	contactName: required(),
	address: v.object({
		street: required(),
		number: required(),
		district: required(),
		zipCode: required(),
		city: required(),
		state: required()
	})
});

export type CreateClientForm = v.InferInput<typeof createClientSchema>;
