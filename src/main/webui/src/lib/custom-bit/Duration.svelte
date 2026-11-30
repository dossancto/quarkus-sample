<script lang="ts">
	import { m } from '$lib/paraglide/messages.js';
	import type { HTMLAttributes, HTMLInputAttributes, HTMLSelectAttributes } from 'svelte/elements';

	export type DurationUnit =
		'seconds' | 'minutes' | 'hours' | 'days' | 'weeks' | 'months' | 'years';

	/** C# TimeSpan's JSON string representation, for example `2.03:04:05`. */
	export type TimeSpan = string;

	interface Props extends Omit<HTMLAttributes<HTMLDivElement>, 'class'> {
		value?: TimeSpan;
		units?: DurationUnit[];
		class?: string;
		inputClass?: string;
		selectClass?: string;
		inputProps?: Omit<HTMLInputAttributes, 'type' | 'value'>;
		selectProps?: Omit<HTMLSelectAttributes, 'value'>;
	}

	const preferredUnits: DurationUnit[] = [
		'years',
		'months',
		'weeks',
		'days',
		'hours',
		'minutes',
		'seconds'
	];
	const allUnits = preferredUnits;

	const unitLabels: Record<DurationUnit, string> = {
		seconds: m['custom_bits.duration.units.seconds'](),
		minutes: m['custom_bits.duration.units.minutes'](),
		hours: m['custom_bits.duration.units.hours'](),
		days: m['custom_bits.duration.units.days'](),
		weeks: m['custom_bits.duration.units.weeks'](),
		months: m['custom_bits.duration.units.months'](),
		years: m['custom_bits.duration.units.years']()
	};

	const unitSeconds: Record<DurationUnit, number> = {
		seconds: 1,
		minutes: 60,
		hours: 60 * 60,
		days: 24 * 60 * 60,
		weeks: 7 * 24 * 60 * 60,
		months: 30 * 24 * 60 * 60,
		years: 365 * 24 * 60 * 60
	};

	let {
		value = $bindable<TimeSpan>('00:00:00'),
		units = allUnits,
		class: className = '',
		inputClass = '',
		selectClass = '',
		inputProps = {},
		selectProps = {},
		...rest
	}: Props = $props();

	let amount = $state<number | ''>('');
	let unit = $state<DurationUnit>('seconds');
	let lastValue = '';

	function parseTimeSpan(timeSpan: TimeSpan) {
		const match = timeSpan.match(/^(?:(-?\d+)\.)?(\d+):(\d{2}):(\d{2})(?:\.(\d{1,7}))?$/);
		if (!match) return { totalSeconds: 0, hasValue: false };

		const days = Number(match[1] ?? 0);
		const hours = Number(match[2]);
		const minutes = Number(match[3]);
		const seconds = Number(match[4]);
		const fraction = Number(`0.${match[5] ?? 0}`);
		return {
			totalSeconds:
				days * unitSeconds.days + hours * unitSeconds.hours + minutes * 60 + seconds + fraction,
			hasValue: true
		};
	}

	function formatTimeSpan(totalSeconds: number): TimeSpan {
		const sign = totalSeconds < 0 ? '-' : '';
		let remaining = Math.abs(totalSeconds);
		const days = Math.floor(remaining / unitSeconds.days);
		remaining -= days * unitSeconds.days;
		const hours = Math.floor(remaining / unitSeconds.hours);
		remaining -= hours * unitSeconds.hours;
		const minutes = Math.floor(remaining / 60);
		const seconds = remaining - minutes * 60;
		const wholeSeconds = Math.floor(seconds);
		const fraction = Math.round((seconds - wholeSeconds) * 10_000_000);
		const fractionText = fraction
			? `.${fraction.toString().padStart(7, '0').replace(/0+$/, '')}`
			: '';
		const clock = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${wholeSeconds.toString().padStart(2, '0')}${fractionText}`;
		return `${sign}${days ? `${days}.` : ''}${clock}`;
	}

	function syncFromValue(nextValue: TimeSpan) {
		const parsed = parseTimeSpan(nextValue);
		if (!parsed.hasValue) {
			amount = '';
			return;
		}

		const selectedUnit =
			preferredUnits.find((candidate) => {
				if (!units.includes(candidate)) return false;
				const unitValue = parsed.totalSeconds / unitSeconds[candidate];
				return Number.isInteger(unitValue);
			}) ?? units[units.length - 1];
		if (!selectedUnit) return;
		unit = selectedUnit;
		amount = parsed.totalSeconds / unitSeconds[selectedUnit];
	}

	function updateValue() {
		value = amount === '' ? '' : formatTimeSpan(amount * unitSeconds[unit]);
		lastValue = value;
	}

	function handleUnitChange(event: Event) {
		unit = (event.currentTarget as HTMLSelectElement).value as DurationUnit;
		updateValue();
	}

	$effect(() => {
		if (value !== lastValue) {
			lastValue = value;
			syncFromValue(value);
		}
	});

	$effect(() => {
		if (!units.includes(unit)) unit = units[0] ?? 'seconds';
	});
</script>

<div
	class={`flex h-10 w-full overflow-hidden rounded-xs border border-border bg-background ${className}`}
	{...rest}
>
	<input
		class={`min-w-0 flex-1 border-0 bg-transparent px-3 py-2 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring ${inputClass}`}
		type="number"
		step="any"
		bind:value={amount}
		oninput={updateValue}
		{...inputProps}
	/>
	<select
		class={`border-0 border-l border-border bg-transparent px-3 py-2 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring ${selectClass}`}
		value={unit}
		onchange={handleUnitChange}
		{...selectProps}
	>
		{#each units as option}
			<option value={option}>{unitLabels[option]}</option>
		{/each}
	</select>
</div>
