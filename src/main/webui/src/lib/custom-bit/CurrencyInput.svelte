<script lang="ts">
	import type { HTMLInputAttributes } from 'svelte/elements';

	interface Props extends Omit<HTMLInputAttributes, 'value' | 'oninput' | 'type'> {
		value?: number | null;
		currencySymbol?: string;
		onValueChange?: (value: number | null) => void;
	}

	let {
		value = null,
		currencySymbol = '$',
		onValueChange,
		class: className = '',
		...rest
	}: Props = $props();

	function sanitizeCurrencyInput(rawValue: string) {
		const digits = rawValue.replace(/\D/g, '');
		const normalized = digits === '' ? '0' : digits;
		const cents = Number.parseInt(normalized, 10);
		return Number.isNaN(cents) ? 0 : cents;
	}

	function formatCurrency(valueInCents: number) {
		return (valueInCents / 100).toLocaleString(undefined, {
			minimumFractionDigits: 2,
			maximumFractionDigits: 2
		});
	}

	const displayValue = $derived(value === null ? '' : formatCurrency(Math.round(value * 100)));

	function handleInput(event: Event) {
		const target = event.currentTarget as HTMLInputElement;
		const cents = sanitizeCurrencyInput(target.value);
		value = cents / 100;
		onValueChange?.(value);
		target.value = formatCurrency(cents);
	}

	function handleBlur(event: Event) {
		const target = event.currentTarget as HTMLInputElement;
		target.value = value === null ? '' : formatCurrency(Math.round(value * 100));
	}
</script>

<div class="relative">
	<span
		class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm text-muted-foreground"
	>
		{currencySymbol}
	</span>
	<input
		type="text"
		inputmode="numeric"
		class={`flex h-10 w-full rounded-xs bg-background pr-3 pl-7 text-sm text-foreground ring-0  transition-colors outline-none! ${className}`}
		value={displayValue}
		oninput={handleInput}
		onblur={handleBlur}
		{...rest}
	/>
</div>
