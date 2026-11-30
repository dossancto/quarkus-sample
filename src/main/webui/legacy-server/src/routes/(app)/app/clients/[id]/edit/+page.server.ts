import { error } from '@sveltejs/kit';
import { getClientDetails } from '$lib/orval/generated/clients/clients';
import { superValidate } from 'sveltekit-superforms/server';
import { valibot } from 'sveltekit-superforms/adapters';
import { createClientSchema } from '../../new/_schemes/create-client.scheme';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, fetch }) => {
	const response = await getClientDetails(params.id, { customFetch: fetch });
	if (response.status !== 200) throw error(404);
	const client = response.data;
	return {
		id: params.id,
		form: await superValidate(valibot(createClientSchema), {
			defaults: {
				name: client.name ?? '',
				document: client.document ?? '',
				email: client.email ?? '',
				phoneNumber: client.phoneNumber ?? '',
				contactName: client.contactName ?? '',
				address: {
					street: client.address?.street ?? '',
					number: client.address?.number ?? '',
					district: client.address?.district ?? '',
					zipCode: client.address?.zipCode ?? '',
					city: client.address?.city ?? '',
					state: client.address?.state ?? ''
				}
			}
		})
	};
};
