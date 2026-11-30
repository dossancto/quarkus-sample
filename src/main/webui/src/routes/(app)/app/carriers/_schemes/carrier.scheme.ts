import * as v from 'valibot';
import { m } from '$lib/paraglide/messages.js';
import { CarrierType } from '$lib/orval/generated/retV1.schemas';

const required = () =>
	v.pipe(
		v.string(),
		v.trim(),
		v.minLength(1, () => m['carriers.new.validation.required']())
	);

export const carrierSchema = v.object({
	type: v.enum(CarrierType),
	name: required(),
	document: required(),
	email: v.pipe(
		required(),
		v.email(() => m['carriers.new.validation.email']())
	),
	phoneNumber: required(),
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
