import * as v from 'valibot';
import { FleetCostType, FuelType } from '$lib/orval/generated/retV1.schemas';
import { m } from '$lib/paraglide/messages.js';

const requiredString = () =>
	v.pipe(
		v.string(),
		v.trim(),
		v.minLength(1, () => m['financial.costs.validation_fleet']())
	);

const optionalPositiveNumber = () =>
	v.nullable(
		v.pipe(
			v.number(),
			v.check(
				(value) => value > 0,
				() => m['financial.costs.validation_amount']()
			)
		)
	);

const fuelMetadataSchema = v.object({
	liters: optionalPositiveNumber(),
	fuelType: v.picklist([FuelType.Gasoline, FuelType.Diesel, FuelType.Ethanol, FuelType.Electric]),
	vendor: v.string()
});

const repairMetadataSchema = v.object({
	vendor: v.string()
});

const tollMetadataSchema = v.object({
	vendor: v.string()
});

const fleetCostMetadataSchema = v.object({
	fuel: v.nullable(fuelMetadataSchema),
	repair: v.nullable(repairMetadataSchema),
	toll: v.nullable(tollMetadataSchema)
});

const fleetCostItemSchema = v.pipe(
	v.object({
		type: v.picklist([FleetCostType.Fuel, FleetCostType.Toll, FleetCostType.Repair]),
		total: v.object({
			amount: v.pipe(
				v.nullable(v.number()),
				v.check(
					(value) => value !== null && Number.isFinite(value) && value > 0,
					() => m['financial.costs.validation_amount']()
				)
			),
			currency: v.string()
		}),
		paidAt: v.string(),
		description: v.string(),
		metadata: fleetCostMetadataSchema
	}),
	v.check(
		(cost) =>
			cost.type !== FleetCostType.Fuel ||
			(cost.metadata.fuel?.liters !== null && cost.metadata.fuel?.liters !== undefined),
		() => m['financial.costs.validation_liters']()
	),
	v.check(
		(cost) => cost.type !== FleetCostType.Fuel || Boolean(cost.metadata.fuel?.vendor.trim()),
		() => m['financial.costs.validation_vendor']()
	),
	v.check(
		(cost) => cost.type !== FleetCostType.Repair || Boolean(cost.metadata.repair?.vendor.trim()),
		() => m['financial.costs.validation_repair_vendor']()
	),
	v.check(
		(cost) => cost.type !== FleetCostType.Toll || Boolean(cost.metadata.toll?.vendor.trim()),
		() => m['financial.costs.validation_toll_vendor']()
	)
);

export const createFleetCostSchema = v.object({
	fleetId: requiredString(),
	fleetCosts: v.pipe(
		v.array(fleetCostItemSchema),
		v.minLength(1, () => m['financial.costs.validation_posts']())
	)
});

export type CreateFleetCostForm = v.InferInput<typeof createFleetCostSchema>;
