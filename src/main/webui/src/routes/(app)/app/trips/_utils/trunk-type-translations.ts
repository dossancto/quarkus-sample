import { FleetTrunkType } from '$lib/orval/generated/retV1.schemas';
import { m } from '$lib/paraglide/messages';

export function translateTrunkType(trunkType?: FleetTrunkType) {
	return trunkType === FleetTrunkType.Refrigerated
		? m['carriers.fleet.trunk.refrigerated']()
		: m['carriers.fleet.trunk.dry']();
}
