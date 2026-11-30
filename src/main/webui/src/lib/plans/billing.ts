// Subscription lengths and their discount on the monthly price. Mirrors the backend's
// `PlanBillingPeriod`, which applies the same rule to the amount sent to the payment gateway, so the
// price shown here is the price charged.

export type PlanMonths = 1 | 3 | 6 | 12;

export type BillingPeriod = {
	months: PlanMonths;
	discountPercent: number;
	key: 'monthly' | 'quarterly' | 'semiannual' | 'annual';
};

export const BILLING_PERIODS: readonly BillingPeriod[] = [
	{ months: 1, discountPercent: 0, key: 'monthly' },
	{ months: 3, discountPercent: 5, key: 'quarterly' },
	{ months: 6, discountPercent: 10, key: 'semiannual' },
	{ months: 12, discountPercent: 20, key: 'annual' }
];

export const DEFAULT_PLAN_MONTHS: PlanMonths = 12;

export function discountPercent(months: PlanMonths) {
	return BILLING_PERIODS.find((period) => period.months === months)?.discountPercent ?? 0;
}

/**
 * The price charged each month: the monthly price minus the discount, rounded to the cent with
 * half-cents going up (the backend uses MidpointRounding.AwayFromZero). Done in cents so float noise
 * like 18.904999… never rounds the other way.
 */
export function discountedMonthlyPrice(monthlyPrice: number, months: PlanMonths) {
	const cents = Number((monthlyPrice * (100 - discountPercent(months))).toFixed(6));
	return Math.round(cents) / 100;
}

/** What one subscription of this length costs in total, with the discount applied. */
export function discountedTotal(monthlyPrice: number, months: PlanMonths) {
	return Math.round(discountedMonthlyPrice(monthlyPrice, months) * months * 100) / 100;
}
