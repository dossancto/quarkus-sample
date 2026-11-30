import { CarrierType } from '$lib/orval/generated/retV1.schemas';
import { m } from '$lib/paraglide/messages';

export function translateCarrierType(type?: CarrierType) {
	return type === CarrierType.Own ? m['carriers.type.own']() : m['carriers.type.aggregated']();
}
