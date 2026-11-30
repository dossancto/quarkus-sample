import * as v from 'valibot';

import { FleetTrunkType } from '$lib/orval/generated/retV1.schemas';
import { m } from '$lib/paraglide/messages.js';

const required = () =>
	v.pipe(
		v.string(),
		v.trim(),
		v.minLength(1, () => m['deliveries.new.validation_required']())
	);

const nonNegativeNumber = () =>
	v.pipe(
		v.number(),
		v.check(
			(value) => Number.isFinite(value) && value >= 0,
			() => m['deliveries.new.validation_number']()
		)
	);

export const createDeliverySchema = v.object({
	clientId: required(),
	collectPoint: required(),
	deliveryPoint: required(),
	distance: v.pipe(
		v.number(),
		v.check(
			(value) => Number.isFinite(value) && value > 0,
			() => m['deliveries.new.validation_distance']()
		)
	),
	grossWeight: nonNegativeNumber(),
	totalVolume: nonNegativeNumber(),
	unitCount: v.pipe(
		v.number(),
		v.check(
			(value) => Number.isInteger(value) && value >= 0,
			() => m['deliveries.new.validation_units']()
		)
	),
	price: v.pipe(
		v.nullable(v.number()),
		v.check(
			(value) => value !== null && value > 0,
			() => m['deliveries.new.validation_price']()
		)
	),
	invoice: v.string(),
	description: required(),
	additionalInformation: v.string(),
	trunkType: v.picklist([FleetTrunkType.Dry, FleetTrunkType.Refrigerated])
});

export type CreateDeliveryForm = v.InferInput<typeof createDeliverySchema>;
