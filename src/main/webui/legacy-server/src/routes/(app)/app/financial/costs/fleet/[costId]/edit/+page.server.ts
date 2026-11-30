import { error } from '@sveltejs/kit';
import { superValidate } from 'sveltekit-superforms/server';
import { valibot } from 'sveltekit-superforms/adapters';
import { getFleetCostDetails } from '$lib/orval/generated/fleet-costs/fleet-costs';
import { FuelType } from '$lib/orval/generated/retV1.schemas';
import type { PageServerLoad } from './$types';
import { editFleetCostSchema } from './_schemes/edit-fleet-cost.scheme';

function dateInputValue(value: string) {
	const date = new Date(value);
	if (Number.isNaN(date.getTime())) return '';
	return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export const load: PageServerLoad = async ({ params, fetch }) => {
	const response = await getFleetCostDetails(params.costId, { customFetch: fetch });

	if (response.status !== 200) throw error(404);

	const cost = response.data;

	return {
		cost,
		form: await superValidate(valibot(editFleetCostSchema), {
			defaults: {
				total: {
					amount: Number(cost.total.amount),
					currency: cost.total.currency || 'BRL'
				},
				paidAt: dateInputValue(cost.paidAt),
				description: cost.description || '',
				metadata: {
					fuel: cost.metadata?.fuel
						? {
								liters: Number(cost.metadata.fuel.liters),
								fuelType: cost.metadata.fuel.fuelType || FuelType.Gasoline,
								vendor: cost.metadata.fuel.vendor || ''
							}
						: null,
					repair: cost.metadata?.repair ? { vendor: cost.metadata.repair.vendor || '' } : null,
					toll: cost.metadata?.toll ? { vendor: cost.metadata.toll.vendor || '' } : null
				}
			}
		})
	};
};
