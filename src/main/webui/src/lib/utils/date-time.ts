export function formatLocalDateTime(value: unknown) {
	if (!value) return '—';
	const date = new Date(String(value));
	if (Number.isNaN(date.getTime())) return '—';
	return new Intl.DateTimeFormat(undefined, { dateStyle: 'short', timeStyle: 'short' }).format(
		date
	);
}
