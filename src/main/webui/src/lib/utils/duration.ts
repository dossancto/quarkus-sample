import { getLocale } from '$lib/paraglide/runtime';

const DAY_SECONDS = 24 * 60 * 60;
const WEEK_DAYS = 7;
const MONTH_DAYS = 30;

/** Parses a C# TimeSpan JSON string (for example `84.00:00:00`) into total days. */
function timeSpanToDays(timeSpan: string) {
	const match = timeSpan.match(/^(?:(-?\d+)\.)?(\d+):(\d{2}):(\d{2})(?:\.(\d{1,7}))?$/);
	if (!match) return undefined;

	const days = Number(match[1] ?? 0);
	const seconds =
		Number(match[2]) * 60 * 60 +
		Number(match[3]) * 60 +
		Number(match[4]) +
		Number(`0.${match[5] ?? 0}`);

	return days + seconds / DAY_SECONDS;
}

/**
 * Formats a C# TimeSpan as weeks or months, whichever reads best: exact multiples of a month
 * (30 days) or week win, otherwise anything from two months up is shown in months.
 */
export function formatDuration(timeSpan: string | null | undefined) {
	if (!timeSpan) return '—';

	const days = timeSpanToDays(timeSpan);
	if (days === undefined) return timeSpan;

	const isWholeMonths = days >= MONTH_DAYS && days % MONTH_DAYS === 0;
	const isWholeWeeks = days % WEEK_DAYS === 0;
	const unit = isWholeMonths || (!isWholeWeeks && days >= 2 * MONTH_DAYS) ? 'month' : 'week';
	const amount = days / (unit === 'month' ? MONTH_DAYS : WEEK_DAYS);

	return new Intl.NumberFormat(getLocale(), {
		style: 'unit',
		unit,
		unitDisplay: 'long',
		maximumFractionDigits: 1
	}).format(amount);
}

const ELAPSED_UNITS = [
	{ unit: 'day', seconds: DAY_SECONDS },
	{ unit: 'hour', seconds: 60 * 60 },
	{ unit: 'minute', seconds: 60 }
] as const;

export function formatElapsed(since: string, now: number = Date.now()) {
	const elapsedSeconds = Math.max(0, (now - new Date(since).getTime()) / 1000);
	const { unit, seconds } =
		ELAPSED_UNITS.find((item) => elapsedSeconds >= item.seconds) ?? ELAPSED_UNITS.at(-1)!;

	return new Intl.NumberFormat(getLocale(), {
		style: 'unit',
		unit,
		unitDisplay: 'long'
	}).format(Math.floor(elapsedSeconds / seconds));
}
