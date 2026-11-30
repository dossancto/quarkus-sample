<script lang="ts">
	import { m } from '$lib/paraglide/messages.js';
	interface Option {
		value: string;
		label: string;
	}

	interface Props {
		options: readonly Option[];
		value?: string[];
		placeholder?: string;
		class?: string;
	}

	let {
		options,
		value = $bindable<string[]>([]),
		placeholder = m['custom_bits.multi_select.placeholder'](),
		class: className = ''
	}: Props = $props();

	let open = $state(false);
	const selectedLabels = $derived(
		options.filter((option) => value.includes(option.value)).map((option) => option.label)
	);

	function toggle(option: string) {
		value = value.includes(option) ? value.filter((item) => item !== option) : [...value, option];
	}
</script>

<div class={`relative ${className}`}>
	<button
		type="button"
		class="flex h-10 w-full items-center justify-between rounded-xs border border-border bg-background px-3 py-2 text-left text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
		aria-haspopup="listbox"
		aria-expanded={open}
		onclick={() => (open = !open)}
	>
		<span class={selectedLabels.length ? '' : 'text-muted-foreground'}>
			{selectedLabels.length ? selectedLabels.join(', ') : placeholder}
		</span>
		<span class="text-muted-foreground" aria-hidden="true">⌄</span>
	</button>

	{#if open}
		<div
			class="absolute z-20 mt-1 w-full rounded-xs border border-border bg-card p-1 shadow-lg"
			role="listbox"
			aria-multiselectable="true"
		>
			{#each options as option (option.value)}
				<label
					class="flex cursor-pointer items-center gap-2 rounded-xs px-2 py-2 text-sm hover:bg-muted"
				>
					<input
						type="checkbox"
						checked={value.includes(option.value)}
						onchange={() => toggle(option.value)}
					/>
					{option.label}
				</label>
			{/each}
		</div>
	{/if}
</div>
