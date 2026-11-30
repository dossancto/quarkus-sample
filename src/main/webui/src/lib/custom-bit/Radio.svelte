<script lang="ts">
	import { RadioGroup as BitsRadioGroup, type RadioGroupItemProps } from 'bits-ui';

	interface Props extends RadioGroupItemProps {
		value: string;
		disabled?: boolean;
		class?: string;
	}

	let { value, disabled = false, class: className = '', ...rest }: Props = $props();
</script>

<BitsRadioGroup.Item
	{value}
	{disabled}
	class={`group inline-flex h-5 w-5 items-center justify-center rounded-full border border-border bg-background disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:border-primary ${className}`}
	{...rest}
>
	<span class="size-2.5 rounded-full bg-primary opacity-0 group-data-[state=checked]:opacity-100"
	></span>
</BitsRadioGroup.Item>
