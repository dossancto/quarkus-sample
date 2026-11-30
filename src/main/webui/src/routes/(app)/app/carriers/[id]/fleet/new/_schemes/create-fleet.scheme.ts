import * as v from 'valibot';
import { FleetTrunkType, FleetVehicleType } from '$lib/orval/generated/retV1.schemas';
import { m } from '$lib/paraglide/messages';

export const createFleetSchema = v.pipe(
	v.object({
		carNumber: v.pipe(
			v.string(),
			v.trim(),
			v.minLength(1, m['carriers.fleet.validation.required']()),
			v.maxLength(32, m['carriers.fleet.validation.max_length']())
		),
		carModel: v.pipe(
			v.string(),
			v.trim(),
			v.maxLength(128, m['carriers.fleet.validation.max_length']())
		),
		description: v.pipe(
			v.string(),
			v.trim(),
			v.minLength(1, m['carriers.fleet.validation.required']()),
			v.maxLength(1000, m['carriers.fleet.validation.max_length']())
		),
		vehicleType: v.picklist([
			FleetVehicleType.Car,
			FleetVehicleType.Truck,
			FleetVehicleType.Utility,
			FleetVehicleType.Motorcycle,
			FleetVehicleType.Other,
			FleetVehicleType.Iveco,
			FleetVehicleType.Vuc
		]),
		trunkType: v.picklist([FleetTrunkType.Dry, FleetTrunkType.Refrigerated])
	}),
	v.check(
		({ vehicleType, trunkType }) =>
			vehicleType === FleetVehicleType.Truck ||
			vehicleType === FleetVehicleType.Utility ||
			vehicleType === FleetVehicleType.Iveco ||
			vehicleType === FleetVehicleType.Vuc ||
			trunkType === FleetTrunkType.Dry,
		m['carriers.fleet.validation.trunk_locked']()
	)
);

export type CreateFleetForm = v.InferInput<typeof createFleetSchema>;
