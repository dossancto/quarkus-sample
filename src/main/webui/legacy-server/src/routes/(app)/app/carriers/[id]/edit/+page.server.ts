import { error } from '@sveltejs/kit';
import { getCarrierDetails } from '$lib/orval/generated/carriers/carriers';
import { superValidate } from 'sveltekit-superforms/server';
import { valibot } from 'sveltekit-superforms/adapters';
import { carrierSchema } from '../../_schemes/carrier.scheme';
import type { PageServerLoad } from './$types';
import { CarrierType } from '$lib/orval/generated/retV1.schemas';
export const load: PageServerLoad = async ({ params, fetch }) => {
	const response = await getCarrierDetails(params.id, { customFetch: fetch });

	if (response.status !== 200) {
		throw error(404);
	}

	const carrier = response.data;

	return {
		id: params.id,
		form: await superValidate(valibot(carrierSchema), {
			defaults: {
				type: carrier.type ?? CarrierType.Aggregated,
				name: carrier.name ?? '',
				document: carrier.document ?? '',
				email: carrier.email ?? '',
				phoneNumber: carrier.phoneNumber ?? '',
				contactName: carrier.contactName ?? '',
				address: {
					street: carrier.address.street ?? '',
					number: carrier.address.number ?? '',
					district: carrier.address.district ?? '',
					zipCode: carrier.address.zipCode ?? '',
					city: carrier.address.city ?? '',
					state: carrier.address.state ?? ''
				}
			}
		})
	};
};
