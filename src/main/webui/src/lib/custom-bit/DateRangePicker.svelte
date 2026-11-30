<script lang="ts">
	import CalendarDateBold from '@iconify-svelte/solar/calendar-date-bold';
	import AltArrowLeftBold from '@iconify-svelte/solar/alt-arrow-left-bold';
	import AltArrowRightBold from '@iconify-svelte/solar/alt-arrow-right-bold';
	import { getLocale } from '$lib/paraglide/runtime';
	import { m } from '$lib/paraglide/messages.js';
	import Button from './Button.svelte';
	import Drawer from './Drawer.svelte';
	import Popover from './Popover.svelte';

	interface Props {
		start?: string;
		finish?: string;
		class?: string;
	}

	let { start = $bindable(''), finish = $bindable(''), class: className = '' }: Props = $props();
	let desktopOpen = $state(false);
	let mobileOpen = $state(false);
	let stagedFrom = $state(start);
	let stagedTo = $state(finish);
	let viewMonth = $state(startOfMonth(parseDate(start) ?? new Date()));
	let secondMonth = $derived(addMonths(viewMonth, 1));
	let locale = $derived(getLocale());

	type Day = { value: string; day: number; inMonth: boolean };

	function dateString(date: Date) {
		const year = date.getFullYear();
		const month = String(date.getMonth() + 1).padStart(2, '0');
		return `${year}-${month}-${String(date.getDate()).padStart(2, '0')}`;
	}

	function parseDate(value: string) {
		if (!value) return undefined;
		const [year, month, day] = value.split('-').map(Number);
		return new Date(year, month - 1, day);
	}

	function startOfMonth(date: Date) {
		return new Date(date.getFullYear(), date.getMonth(), 1);
	}

	function addMonths(date: Date, amount: number) {
		return new Date(date.getFullYear(), date.getMonth() + amount, 1);
	}

	function monthDays(month: Date): Day[] {
		const firstDay = new Date(month.getFullYear(), month.getMonth(), 1);
		const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
		const previousDays = (firstDay.getDay() + 6) % 7;
		const days: Day[] = [];
		for (let index = previousDays; index > 0; index--) {
			const date = new Date(month.getFullYear(), month.getMonth(), 1 - index);
			days.push({ value: dateString(date), day: date.getDate(), inMonth: false });
		}
		for (let day = 1; day <= daysInMonth; day++) {
			const date = new Date(month.getFullYear(), month.getMonth(), day);
			days.push({ value: dateString(date), day, inMonth: true });
		}
		while (days.length % 7 !== 0) {
			const date = new Date(month.getFullYear(), month.getMonth(), days.length - previousDays + 1);
			days.push({ value: dateString(date), day: date.getDate(), inMonth: false });
		}
		return days;
	}

	function monthLabel(date: Date) {
		return new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(date);
	}

	function displayRange() {
		if (!start || !finish) return m['custom_bits.date_range.select']();
		const formatter = new Intl.DateTimeFormat(locale, {
			day: '2-digit',
			month: 'short',
			year: 'numeric'
		});
		return `${formatter.format(parseDate(start))} – ${formatter.format(parseDate(finish))}`;
	}

	function openPicker() {
		stagedFrom = start;
		stagedTo = finish;
		viewMonth = startOfMonth(parseDate(start) ?? new Date());
	}

	function selectDate(value: string) {
		if (!stagedFrom || stagedTo) {
			stagedFrom = value;
			stagedTo = '';
			return;
		}
		if (value < stagedFrom) [stagedFrom, stagedTo] = [value, stagedFrom];
		else stagedTo = value;
	}

	function setQuickRange(
		range: 'today' | 'yesterday' | 'last7' | 'last30' | 'thisMonth' | 'lastMonth'
	) {
		const today = new Date();
		const end = new Date(today);
		let start = new Date(today);
		if (range === 'yesterday')
			start = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1);
		if (range === 'last7') start.setDate(today.getDate() - 6);
		if (range === 'last30') start.setDate(today.getDate() - 29);
		if (range === 'thisMonth') start = new Date(today.getFullYear(), today.getMonth(), 1);
		if (range === 'lastMonth') {
			start = new Date(today.getFullYear(), today.getMonth() - 1, 1);
			end.setTime(new Date(today.getFullYear(), today.getMonth(), 0).getTime());
		}
		stagedFrom = dateString(start);
		stagedTo = dateString(end);
		viewMonth = startOfMonth(start);
	}

	function apply() {
		if (!stagedFrom || !stagedTo) return;
		start = stagedFrom;
		finish = stagedTo;
		desktopOpen = false;
		mobileOpen = false;
	}

	function clear() {
		stagedFrom = '';
		stagedTo = '';
	}

	const weekdays = $derived(
		Array.from({ length: 7 }, (_, index) =>
			new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(new Date(2024, 0, index + 1))
		)
	);
	const quickRanges = [
		['today', 'today'],
		['yesterday', 'yesterday'],
		['last7', 'last_7_days'],
		['last30', 'last_30_days'],
		['thisMonth', 'this_month'],
		['lastMonth', 'last_month']
	] as const;
</script>

{#snippet pickerContent()}
	<div class="flex flex-col gap-5 p-4 sm:p-5">
		<div class="grid gap-1 sm:grid-cols-2 sm:gap-2">
			{#each quickRanges as [value, label]}
				<button
					type="button"
					class="rounded-xl px-3 py-2 text-left text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
					onclick={() => setQuickRange(value)}>{m[`custom_bits.date_range.${label}`]()}</button
				>
			{/each}
		</div>
		<div class="grid gap-6 sm:grid-cols-2">
			{#each [viewMonth, secondMonth] as month}
				<div>
					<div class="mb-3 flex items-center justify-between gap-2">
						{#if month === viewMonth}<button
								type="button"
								class="grid size-8 place-items-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
								aria-label={m['custom_bits.date_range.previous_month']()}
								onclick={() => (viewMonth = addMonths(viewMonth, -1))}
								><AltArrowLeftBold width="1rem" /></button
							>{:else}<span class="size-8"></span>{/if}
						<strong class="text-sm capitalize">{monthLabel(month)}</strong>
						{#if month === secondMonth}<button
								type="button"
								class="grid size-8 place-items-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
								aria-label={m['custom_bits.date_range.next_month']()}
								onclick={() => (viewMonth = addMonths(viewMonth, 1))}
								><AltArrowRightBold width="1rem" /></button
							>{:else}<span class="size-8"></span>{/if}
					</div>
					<div
						class="grid grid-cols-7 gap-1 text-center text-[0.65rem] font-medium text-muted-foreground capitalize"
					>
						{#each weekdays as weekday}<span>{weekday}</span>{/each}
					</div>
					<div class="mt-2 grid grid-cols-7 gap-1">
						{#each monthDays(month) as day}
							{@const selected = day.value === stagedFrom || day.value === stagedTo}
							{@const inRange = Boolean(
								stagedFrom && stagedTo && day.value > stagedFrom && day.value < stagedTo
							)}
							<button
								type="button"
								aria-label={day.value}
								disabled={!day.inMonth}
								class={`grid aspect-square place-items-center rounded-lg text-sm transition-colors ${day.inMonth ? 'hover:bg-primary/15' : 'text-transparent'} ${selected ? 'bg-primary font-semibold text-primary-foreground' : ''} ${inRange ? 'bg-primary/10 text-foreground' : ''}`}
								onclick={() => selectDate(day.value)}>{day.day}</button
							>
						{/each}
					</div>
				</div>
			{/each}
		</div>
		<div class="flex items-center justify-between gap-3 border-t border-border pt-4">
			<span class="text-sm text-muted-foreground"
				>{#if stagedFrom && stagedTo}{stagedFrom} – {stagedTo}{:else}{m[
						'custom_bits.date_range.choose_period'
					]()}{/if}</span
			>
			<div class="flex gap-2">
				<Button variant="ghost" size="sm" type="button" onclick={clear}
					>{m['custom_bits.common.cancel']()}</Button
				><Button size="sm" type="button" disabled={!stagedFrom || !stagedTo} onclick={apply}
					>{m['custom_bits.date_range.apply']()}</Button
				>
			</div>
		</div>
	</div>
{/snippet}

<div class={className}>
	<div class="hidden md:block">
		<Popover
			bind:open={desktopOpen}
			triggerLabel={m['custom_bits.date_range.open']()}
			triggerClass="w-full"
			class="w-[min(48rem,calc(100vw-2rem))]"
			onOpenChange={(open) => {
				if (open) openPicker();
			}}
		>
			{#snippet trigger()}<span
					class="flex h-11 w-full items-center gap-2 rounded-2xl border border-input/40 bg-muted px-4 text-left text-sm text-foreground"
					><CalendarDateBold class="text-primary" width="1.1rem" /><span class="truncate"
						>{displayRange()}</span
					></span
				>{/snippet}
			{#snippet children()}{@render pickerContent()}{/snippet}
		</Popover>
	</div>
	<div class="md:hidden">
		<button
			type="button"
			class="flex h-11 w-full items-center gap-2 rounded-2xl border border-input/40 bg-muted px-4 text-left text-sm text-foreground"
			onclick={() => {
				openPicker();
				mobileOpen = true;
			}}
			><CalendarDateBold class="text-primary" width="1.1rem" /><span class="truncate"
				>{displayRange()}</span
			></button
		>
		<Drawer
			bind:open={mobileOpen}
			direction="bottom"
			mobileDirection="bottom"
			title={m['custom_bits.date_range.title']()}
			class="p-0"><div class="p-1">{@render pickerContent()}</div></Drawer
		>
	</div>
</div>
