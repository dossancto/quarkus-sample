<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';

	interface Option {
		value: string;
		label: string;
		description?: string;
	}

	interface Props extends HTMLAttributes<HTMLDivElement> {
		name: string;
		options: Option[];
		value?: string;
		orientation?: 'horizontal' | 'vertical';
	}

	let {
		name,
		options,
		value = $bindable(),
		orientation = 'horizontal',
		class: className = '',
		...rest
	}: Props = $props();
</script>

<div class={`radio-group radio-group-${orientation} ${className}`} {...rest}>
	{#each options as option}
		<label class={`radio-option ${value === option.value ? 'radio-option-active' : ''}`}>
			<input bind:group={value} type="radio" {name} value={option.value} />
			<span class="space-y-0.5 text-left">
				<strong class="block text-sm">
					{option.label}
				</strong>
				{#if option.description}
					<small class="block text-xs text-muted-foreground">{option.description} </small>
				{/if}
			</span>
		</label>
	{/each}
</div>

<style>
	.radio-group {
		display: flex;
		gap: 0.5rem;
		flex-wrap: wrap;
	}

	.radio-group-vertical {
		flex-direction: column;
		align-items: stretch;
	}

	.radio-option {
		flex: 1 1 8rem;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-height: 2.75rem;
		padding: 0.625rem 0.75rem;
		border: 1px solid var(--border);
		border-radius: var(--radius);
		background: var(--background);
		color: var(--foreground);
		cursor: pointer;
	}

	.radio-group-vertical .radio-option {
		justify-content: flex-start;
		flex: none;
	}

	.radio-option-active {
		border-color: var(--primary);
		background: color-mix(in srgb, var(--primary) 8%, var(--background));
	}

	.radio-option input {
		opacity: 0;
		display: none;
		pointer-events: none;
	}
</style>
