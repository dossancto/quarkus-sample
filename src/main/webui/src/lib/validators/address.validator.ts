import * as v from 'valibot';
import { m } from '$lib/paraglide/messages.js';

const addressField = (maxLength: number) =>
	v.pipe(
		v.optional(v.string(), ''),
		v.trim(),
		v.minLength(1, () => m['address_input.validation.required']()),
		v.maxLength(maxLength, () => m['address_input.validation.max_length']())
	);

export const addressValidator = v.object({
	street: addressField(200),
	number: addressField(30),
	district: addressField(100),
	city: addressField(100),
	state: addressField(100),
	zipCode: addressField(20)
});
