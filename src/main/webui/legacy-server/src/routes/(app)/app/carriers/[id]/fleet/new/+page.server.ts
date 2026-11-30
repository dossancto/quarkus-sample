import { superValidate } from 'sveltekit-superforms/server';
import { valibot } from 'sveltekit-superforms/adapters';
import type { PageServerLoad } from './$types';
import { createFleetSchema } from './_schemes/create-fleet.scheme';

export const load: PageServerLoad = async () => ({
	form: await superValidate(valibot(createFleetSchema), {
		defaults: {
			carNumber: '',
			carModel: '',
			description: '',
			vehicleType: 'Truck',
			trunkType: 'Dry'
		}
	})
});
