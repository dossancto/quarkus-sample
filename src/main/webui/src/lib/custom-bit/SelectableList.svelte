<script lang="ts" module>
	import type { Component, ComponentType, SvelteComponent } from 'svelte';
	import type { ClassValue } from 'svelte/elements';

	type IconProps = { class?: ClassValue | null };

	export interface SelectableListCard {
		title: string;
		description?: string;
		icon?: Component<IconProps> | ComponentType<SvelteComponent<IconProps>>;
	}

	export interface SelectableListCardContext<T> {
		item: T;
		selected: boolean;
		readonly: boolean;
	}
</script>

<script lang="ts" generics="T">
	import { m } from '$lib/paraglide/messages.js';
	import type { Snippet } from 'svelte';
	import { untrack } from 'svelte';
	import { RadioGroup as BitsRadioGroup } from 'bits-ui';
	import Checkbox from './Checkbox.svelte';
	import Input from './Input.svelte';
	import Radio from './Radio.svelte';

	interface Props {
		/** Items already filled in the past. Captured once on render and never moved between sections. */
		existing?: readonly T[];
		/** Items the user can pick from. */
		suggestions: readonly T[];
		/** Keys of the selected items, from both sections. */
		value?: string[];
		getKey: (item: T) => string;
		/** Maps an item to the default card. Required unless `card` is provided. */
		toCard?: (item: T) => SelectableListCard;
		/** Custom card renderer. Replaces the default icon/title/description card. */
		card?: Snippet<[SelectableListCardContext<T>]>;
		/** Custom search matcher. Defaults to matching title and description from `toCard`. */
		filter?: (item: T, query: string) => boolean;
		search?: string;
		/** Maximum number of selected items. `1` turns the list into a radio group. */
		max?: number;
		/** Prevents unselecting the items in `existing`. */
		lockExisting?: boolean;
		searchable?: boolean;
		searchPlaceholder?: string;
		existingLabel?: string;
		suggestionsLabel?: string;
		emptyLabel?: string;
		class?: string;
		onchange?: (value: string[]) => void;
	}

	let {
		existing = [],
		suggestions,
		value = $bindable<string[]>([]),
		getKey,
		toCard,
		card,
		filter,
		search = $bindable(''),
		max = Infinity,
		lockExisting = false,
		searchable = true,
		searchPlaceholder = m['custom_bits.common.search'](),
		existingLabel = m['custom_bits.selectable_list.existing'](),
		suggestionsLabel = m['custom_bits.selectable_list.suggestions'](),
		emptyLabel = m['custom_bits.selectable_list.empty'](),
		class: className = '',
		onchange
	}: Props = $props();

	const initialExisting = untrack(() => [...existing]);
	const existingKeys = untrack(() => new Set(initialExisting.map(getKey)));

	const query = $derived(search.trim().toLowerCase());

	function matches(item: T) {
		if (!query) return true;
		if (filter) return filter(item, query);
		if (!toCard) return true;
		const { title, description } = toCard(item);
		return title.toLowerCase().includes(query) || !!description?.toLowerCase().includes(query);
	}

	const visibleExisting = $derived(initialExisting.filter(matches));
	const visibleSuggestions = $derived(
		suggestions.filter((item) => !existingKeys.has(getKey(item)) && matches(item))
	);

	const single = $derived(max === 1);
	const full = $derived(!single && value.length >= max);

	function update(next: string[]) {
		value = next;
		onchange?.(value);
	}

	function toggle(item: T) {
		const key = getKey(item);
		update(value.includes(key) ? value.filter((selected) => selected !== key) : [...value, key]);
	}
</script>

{#snippet defaultCard({ item }: SelectableListCardContext<T>)}
	{#if toCard}
		{@const { title, description, icon: Icon } = toCard(item)}
		<div class="flex min-w-0 flex-1 items-start gap-2">
			{#if Icon}
				<Icon class="mt-0.5 size-4 shrink-0 text-muted-foreground" />
			{/if}
			<div class="min-w-0">
				<p class="truncate text-sm font-medium text-foreground">{title}</p>
				{#if description}
					<p class="truncate text-xs text-muted-foreground">{description}</p>
				{/if}
			</div>
		</div>
	{/if}
{/snippet}

{#snippet row(item: T, selected: boolean, locked: boolean)}
	{@const render = card ?? defaultCard}
	{@const readonly = locked || (full && !selected)}
	<li>
		<label
			class={`flex items-start gap-3 rounded-xs px-2 py-2 ${readonly ? 'cursor-not-allowed opacity-60' : 'cursor-pointer hover:bg-muted'}`}
		>
			{#if single}
				<Radio value={getKey(item)} disabled={readonly} class="mt-0.5 shrink-0" />
			{:else}
				<Checkbox
					checked={selected}
					disabled={readonly}
					class="mt-0.5 shrink-0"
					onchecktoggle={() => toggle(item)}
				/>
			{/if}
			{@render render({ item, selected, readonly })}
		</label>
	</li>
{/snippet}

{#snippet sections()}
	{#if visibleExisting.length}
		<section class="flex flex-col gap-1">
			<h3 class="px-2 text-xs font-semibold text-muted-foreground uppercase">{existingLabel}</h3>
			<ul class="flex flex-col">
				{#each visibleExisting as item (getKey(item))}
					{@render row(item, lockExisting || value.includes(getKey(item)), lockExisting)}
				{/each}
			</ul>
		</section>
	{/if}

	{#if visibleExisting.length && visibleSuggestions.length}
		<hr class="border-border" />
	{/if}

	{#if visibleSuggestions.length}
		<section class="flex flex-col gap-1">
			<h3 class="px-2 text-xs font-semibold text-muted-foreground uppercase">
				{suggestionsLabel}
			</h3>
			<ul class="flex flex-col">
				{#each visibleSuggestions as item (getKey(item))}
					{@render row(item, value.includes(getKey(item)), false)}
				{/each}
			</ul>
		</section>
	{/if}

	{#if !visibleExisting.length && !visibleSuggestions.length}
		<p class="px-2 py-4 text-center text-sm text-muted-foreground">{emptyLabel}</p>
	{/if}
{/snippet}

<div class={`flex flex-col gap-2 rounded-xs border border-border bg-card p-2 ${className}`}>
	{#if searchable}
		<Input type="search" placeholder={searchPlaceholder} bind:value={search} />
	{/if}

	{#if single}
		<BitsRadioGroup.Root
			value={value[0] ?? ''}
			onValueChange={(key) => update([key])}
			class="flex flex-col gap-2"
		>
			{@render sections()}
		</BitsRadioGroup.Root>
	{:else}
		{@render sections()}
	{/if}
</div>
