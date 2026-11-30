<script lang="ts">
	import { Checkbox as BitsCheckbox, type CheckboxRootProps } from 'bits-ui';

	interface Props extends CheckboxRootProps {
		checked?: boolean;
		disabled?: boolean;
		class?: string;
		onclick?: () => void;
		onchecktoggle?: (checked: boolean) => void;
	}

	let {
		checked = $bindable(false),
		disabled = false,
		class: className = '',
		onclick,
		onchecktoggle,
		...rest
	}: Props = $props();

	function setChecked(value: boolean) {
		onchecktoggle?.(value);
	}

	function getChecked() {
		return checked;
	}
</script>

<BitsCheckbox.Root
	bind:checked={getChecked, setChecked}
	{onclick}
	{disabled}
	class={`inline-flex h-5 w-5 items-center justify-center rounded-xs border border-border bg-background  data-[state=checked]:border-primary data-[state=checked]:bg-primary ${className}`}
	{...rest}
>
	<span class="text-[0.7rem] leading-none text-primary-foreground">✓</span>
</BitsCheckbox.Root>
