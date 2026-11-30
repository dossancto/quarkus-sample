import * as v from 'valibot';
import { FuelType } from '$lib/orval/generated/retV1.schemas';
import { m } from '$lib/paraglide/messages.js';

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

export const editFleetCostSchema = v.object({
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
	paidAt: v.pipe(
		v.string(),
		v.minLength(1, () => m['financial.costs.validation_paid_at']())
	),
	description: v.string(),
	metadata: v.object({
		fuel: v.nullable(
			v.object({
				liters: optionalPositiveNumber(),
				fuelType: v.picklist([
					FuelType.Gasoline,
					FuelType.Diesel,
					FuelType.Ethanol,
					FuelType.Electric
				]),
				vendor: v.string()
			})
		),
		repair: v.nullable(
			v.object({
				vendor: v.string()
			})
		),
		toll: v.nullable(
			v.object({
				vendor: v.string()
			})
		)
	})
});

export type EditFleetCostForm = v.InferInput<typeof editFleetCostSchema>;
