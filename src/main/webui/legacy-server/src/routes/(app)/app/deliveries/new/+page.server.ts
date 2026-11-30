import { valibot } from 'sveltekit-superforms/adapters';
import { superValidate } from 'sveltekit-superforms/server';
import { FleetTrunkType } from '$lib/orval/generated/retV1.schemas';

import { createDeliverySchema } from './_schemes/create-delivery.scheme';

export const load = async () => ({
	form: await superValidate(valibot(createDeliverySchema), {
		defaults: {
			clientId: '',
			collectPoint: '',
			deliveryPoint: '',
			distance: 0,
			grossWeight: 0,
			totalVolume: 0,
			unitCount: 0,
			price: null,
			invoice: '',
			description: '',
			additionalInformation: '',
			trunkType: FleetTrunkType.Dry
		}
	})
});
