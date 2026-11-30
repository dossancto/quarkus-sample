export interface Price {
	/** @pattern ^-?(?:0|[1-9]\d*)(?:\.\d+)?$ */
	amount: number | string;
	currency: string;
}

const brlFormatter = new Intl.NumberFormat('pt-BR', {
	style: 'currency',
	currency: 'BRL'
});

export function formatCurrency(value: number | string | null | undefined | Price): string {
	if (typeof value === 'object' && value && 'amount' in value && 'currency' in value) {
		return formatCurrency(value.amount);
	}

	const amount = Number(value);

	if (Number.isFinite(amount)) {
		return brlFormatter.format(amount);
	}

	return '—';
}
