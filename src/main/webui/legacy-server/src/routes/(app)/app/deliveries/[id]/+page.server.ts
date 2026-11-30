import { error } from '@sveltejs/kit';
import { superValidate } from 'sveltekit-superforms/server';
import { valibot } from 'sveltekit-superforms/adapters';
import { getApiDeliveriesDeliveryId } from '$lib/orval/generated/deliveries/deliveries';
import { FleetTrunkType } from '$lib/orval/generated/retV1.schemas';
import { createDeliverySchema } from './_schemes/edit-delivery.scheme';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, fetch }) => {
	const response = await getApiDeliveriesDeliveryId(params.id, { customFetch: fetch });

	if (response.status !== 200) {
		throw error(404);
	}

	const delivery = response.data;
	const editable =
		delivery.status === 'Quote' ||
		delivery.status === 'Pending' ||
		delivery.status === 'ClientApproved';
	const priceEditable = delivery.status === 'Quote';
	const canApprove = delivery.status === 'Quote' || delivery.status === 'ClientApproved';

	return {
		deliveryId: params.id,
		delivery,
		clientName: delivery.clientName,
		status: delivery.status,
		externalDeliveryLinkId: delivery.externalDeliveryLinkId,
		editable,
		priceEditable,
		canApprove,
		form: await superValidate(valibot(createDeliverySchema), {
			defaults: {
				clientId: delivery.clientId,
				collectPoint: delivery.collectPoint,
				deliveryPoint: delivery.deliveryPoint,
				distance: Number(delivery.distance),
				grossWeight: Number(delivery.units?.grossWeight ?? 0),
				totalVolume: Number(delivery.units?.totalVolume ?? 0),
				unitCount: Number(delivery.units?.unitCount ?? 0),
				price: Number(delivery.price),
				invoice: delivery.invoice ?? '',
				description: delivery.description,
				additionalInformation: delivery.additionalInformation ?? '',
				trunkType: delivery.trunkType ?? FleetTrunkType.Dry
			}
		})
	};
};
