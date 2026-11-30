import { superValidate } from 'sveltekit-superforms/server';
import { valibot } from 'sveltekit-superforms/adapters';
import { FleetCostType, FuelType } from '$lib/orval/generated/retV1.schemas';
import { createFleetCostSchema } from '../../_schemes/create-fleet-cost.scheme';

export const load = async () => ({
	form: await superValidate(valibot(createFleetCostSchema), {
		defaults: {
			fleetId: '',
			fleetCosts: [
				{
					type: FleetCostType.Fuel,
					total: { amount: null, currency: 'BRL' },
					paidAt: '',
					description: '',
					metadata: {
						fuel: {
							liters: null,
							fuelType: FuelType.Gasoline,
							vendor: ''
						},
						repair: { vendor: '' },
						toll: { vendor: '' }
					}
				}
			]
		}
	})
});
