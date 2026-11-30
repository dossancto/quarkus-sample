export type SortDirection = 'asc' | 'desc';

export type TableSort<TField extends string> = { by: TField; dir: SortDirection };

/**
 * Clicking the active column flips its direction; a new column starts at its natural order:
 * text ascending (A→Z), and the fields in `descendingFirst` (dates, amounts) newest/largest first.
 */
export function toggleSort<TField extends string>(
	current: TableSort<TField>,
	field: TField,
	descendingFirst: readonly TField[] = []
): TableSort<TField> {
	if (current.by === field) {
		return { by: field, dir: current.dir === 'asc' ? 'desc' : 'asc' };
	}

	return { by: field, dir: descendingFirst.includes(field) ? 'desc' : 'asc' };
}

export function ariaSort<TField extends string>(current: TableSort<TField>, field: TField) {
	if (current.by !== field) return 'none';
	return current.dir === 'asc' ? 'ascending' : 'descending';
}
