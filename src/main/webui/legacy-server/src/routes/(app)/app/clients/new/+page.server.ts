import { superValidate } from 'sveltekit-superforms/server';
import { valibot } from 'sveltekit-superforms/adapters';
import { createClientSchema } from './_schemes/create-client.scheme';

export const load = async () => ({
	form: await superValidate(valibot(createClientSchema), {
		defaults: {
			name: '',
			document: '',
			email: '',
			phoneNumber: '',
			contactName: '',
			address: { street: '', number: '', district: '', zipCode: '', city: '', state: '' }
		}
	})
});
