<script lang="ts" generics="TValue extends string">
	import Checkbox from './Checkbox.svelte';

	interface Option {
		value: TValue;
		label: string;
	}

	interface Props {
		options: Option[];
		value?: TValue[];
		class?: string;
		onchange?: (value: TValue[]) => void;
	}

	let { options, value = [], class: className = '', onchange }: Props = $props();

	function toggle(optionValue: TValue, checked: boolean) {
		value = checked ? [...value, optionValue] : value.filter((item) => item !== optionValue);
		onchange?.(value);
	}
</script>

<div class={`flex flex-wrap gap-2 ${className}`} role="group">
	{#each options as option}
		<label
			class="flex cursor-pointer items-center gap-2 rounded-xs border border-border bg-background px-3 py-2 text-sm"
		>
			<Checkbox
				checked={value.includes(option.value)}
				onchecktoggle={(checked) => toggle(option.value, checked)}
			/>
			<span>{option.label}</span>
		</label>
	{/each}
</div>
