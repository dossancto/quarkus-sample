import { DeliveryStatus, TripRouteType, TripStatus } from '$lib/orval/generated/retV1.schemas';
import { m } from '$lib/paraglide/messages';

export const tripStatusTranslations: Record<TripStatus, () => string> = {
	[TripStatus.Pending]: () => m['enums.trip_status.pending'](),
	[TripStatus.InProgress]: () => m['enums.trip_status.in_progress'](),
	[TripStatus.Completed]: () => m['enums.trip_status.completed'](),
	[TripStatus.Cancelled]: () => m['enums.trip_status.cancelled']()
};

export const deliveryStatusTranslations: Record<DeliveryStatus, () => string> = {
	[DeliveryStatus.Pending]: () => m['enums.delivery_status.pending'](),
	[DeliveryStatus.InProgress]: () => m['enums.delivery_status.in_progress'](),
	[DeliveryStatus.Completed]: () => m['enums.delivery_status.completed'](),
	[DeliveryStatus.Cancelled]: () => m['enums.delivery_status.cancelled'](),
	[DeliveryStatus.Assigned]: () => m['enums.delivery_status.assigned'](),
	[DeliveryStatus.Quote]: () => m['enums.delivery_status.quote'](),
	[DeliveryStatus.ClientApproved]: () => m['enums.delivery_status.client_approved']()
};

export const tripRouteTypeTranslations: Record<TripRouteType, () => string> = {
	[TripRouteType.Fastest]: () => m['enums.trip_route_type.fastest'](),
	[TripRouteType.Cheapest]: () => m['enums.trip_route_type.cheapest']()
};

export function translateTripStatus(status?: TripStatus) {
	return status ? tripStatusTranslations[status]() : tripStatusTranslations[TripStatus.Pending]();
}

export function translateDeliveryStatus(status?: DeliveryStatus) {
	return status
		? deliveryStatusTranslations[status]()
		: deliveryStatusTranslations[DeliveryStatus.Pending]();
}

export function translateTripRouteType(routeType?: TripRouteType) {
	return routeType
		? tripRouteTypeTranslations[routeType]()
		: tripRouteTypeTranslations[TripRouteType.Fastest]();
}
