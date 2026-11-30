import * as v from 'valibot';

import { TripRouteType } from '$lib/orval/generated/retV1.schemas';
import { m } from '$lib/paraglide/messages.js';

const required = () =>
	v.pipe(
		v.string(),
		v.trim(),
		v.minLength(1, () => m['trips.new.validation_required']())
	);

export const createTripSchema = v.object({
	deliveryIds: v.pipe(
		v.array(v.string()),
		v.minLength(1, () => m['trips.new.validation_deliveries']())
	),
	carrierId: required(),
	fleetId: v.nullable(v.string()),
	repass: v.pipe(
		v.number(),
		v.minValue(0, () => m['trips.new.validation_repass']())
	),
	routeType: v.picklist([TripRouteType.Fastest, TripRouteType.Cheapest])
});

export type CreateTripForm = v.InferInput<typeof createTripSchema>;
