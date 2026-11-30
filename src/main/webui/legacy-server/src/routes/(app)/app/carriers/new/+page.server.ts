import { superValidate } from 'sveltekit-superforms/server';
import { valibot } from 'sveltekit-superforms/adapters';
import { carrierSchema } from '../_schemes/carrier.scheme';
import { CarrierType } from '$lib/orval/generated/retV1.schemas';

export const load = async () => ({
	form: await superValidate(valibot(carrierSchema), {
		defaults: {
			type: CarrierType.Aggregated,
			name: '',
			document: '',
			email: '',
			phoneNumber: '',
			contactName: '',
			address: { street: '', number: '', district: '', zipCode: '', city: '', state: '' }
		}
	})
});
