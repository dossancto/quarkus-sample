<script lang="ts">
	import { Switch as BitsSwitch } from 'bits-ui';

	interface Props {
		checked?: boolean;
		disabled?: boolean;
		class?: string;
		ontoggle?: (checked: boolean) => void;
	}

	let {
		checked = $bindable(false),
		disabled = false,
		class: className = '',
		ontoggle
	}: Props = $props();

	function setChecked(value: boolean) {
		ontoggle?.(value);
	}

	function getChecked() {
		return checked;
	}
</script>

<BitsSwitch.Root
	bind:checked={getChecked, setChecked}
	{disabled}
	class={`inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent p-0.5 transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-primary data-[state=unchecked]:bg-muted-foreground/30 ${className}`}
>
	<BitsSwitch.Thumb
		class="pointer-events-none h-4 w-4 rounded-full bg-background shadow-md ring-0 transition-transform data-[state=checked]:translate-x-5 data-[state=unchecked]:translate-x-0"
	/>
</BitsSwitch.Root>
