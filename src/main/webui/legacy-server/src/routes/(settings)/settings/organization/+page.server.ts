import { error } from '@sveltejs/kit';
import { getCurrentOrganization } from '$lib/orval/generated/organizations/organizations';
import { maskCep, maskCnpj, maskPhone } from '$lib/utils/masks';
import { superValidate } from 'sveltekit-superforms/server';
import { valibot } from 'sveltekit-superforms/adapters';
import { updateOrganizationSchema } from './_schemes/update-organization.scheme';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ fetch }) => {
	const response = await getCurrentOrganization({ customFetch: fetch });
	if (response.status !== 200) throw error(404);
	const organization = response.data;

	return {
		logoUrl: organization.logoUrl ?? null,
		form: await superValidate(valibot(updateOrganizationSchema), {
			defaults: {
				name: organization.name,
				document: maskCnpj(organization.document ?? ''),
				description: organization.description,
				contactEmail: organization.contactEmail,
				contactPhoneNumber: maskPhone(organization.contactPhoneNumber),
				address: {
					street: organization.address.street ?? '',
					number: organization.address.number ?? '',
					district: organization.address.district ?? '',
					zipCode: maskCep(organization.address.zipCode ?? ''),
					city: organization.address.city ?? '',
					state: organization.address.state ?? ''
				}
			}
		})
	};
};
