import { error } from '@sveltejs/kit';
import { superValidate } from 'sveltekit-superforms/server';
import { valibot } from 'sveltekit-superforms/adapters';
import { getApiCarriersCarrierIdFleetsFleetId } from '$lib/orval/generated/fleets/fleets';
import { FleetTrunkType, FleetVehicleType } from '$lib/orval/generated/retV1.schemas';
import { createFleetSchema } from '../../new/_schemes/create-fleet.scheme';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, fetch }) => {
	const response = await getApiCarriersCarrierIdFleetsFleetId(params.id, params.fleetId, {
		customFetch: fetch
	});
	if (response.status !== 200) throw error(404);

	return {
		params,
		fleet: response.data,
		form: await superValidate(valibot(createFleetSchema), {
			defaults: {
				carNumber: response.data.carNumber ?? '',
				carModel: response.data.carModel ?? '',
				description: response.data.description ?? '',
				vehicleType: response.data.vehicleType ?? FleetVehicleType.Truck,
				trunkType: response.data.trunkType ?? FleetTrunkType.Dry
			}
		})
	};
};
