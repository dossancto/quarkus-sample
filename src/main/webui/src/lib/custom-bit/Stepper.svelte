<script lang="ts">
	import { m } from '$lib/paraglide/messages.js';
	import type { Snippet } from 'svelte';

	export interface StepperStep {
		id: string;
		title: string;
		description?: string;
		skippable?: boolean;
	}

	interface Props {
		steps: readonly StepperStep[];
		currentStep: string;
		allowStepClick?: boolean;
		onStepChange?: (step: string) => void;
		children?: Snippet;
	}

	let { steps, currentStep, allowStepClick = true, onStepChange, children }: Props = $props();
	let currentIndex = $derived(
		Math.max(
			0,
			steps.findIndex((step) => step.id === currentStep)
		)
	);

	function selectStep(step: StepperStep) {
		onStepChange?.(step.id);
	}
</script>

<nav class="stepper" aria-label={m['custom_bits.stepper.progress']()}>
	<div class="stepper-mobile">
		<div class="mobile-header">
			<span class="mobile-count"
				>{m['custom_bits.stepper.count']({ current: currentIndex + 1, total: steps.length })}</span
			>
			<span class="mobile-title">{steps[currentIndex]?.title}</span>
		</div>
		<div class="mobile-track" aria-hidden="true">
			<span style={`width: ${((currentIndex + 1) / steps.length) * 100}%`}></span>
		</div>
	</div>

	<div class="stepper-desktop">
		<ol>
			{#each steps as step, index}
				{@const isCurrent = step.id === currentStep}
				{@const isComplete = index < currentIndex}
				<li class:current={isCurrent} class:complete={isComplete}>
					<button
						type="button"
						class="step-button"
						disabled={!allowStepClick}
						onclick={() => selectStep(step)}
						aria-current={isCurrent ? 'step' : undefined}
					>
						<span class="step-marker" aria-hidden="true">
							{#if isComplete}✓{:else}{index + 1}{/if}
						</span>
						<span class="step-copy">
							<strong>{step.title}</strong>
							{#if step.description}<small>{step.description}</small>{/if}
						</span>
					</button>
				</li>
			{/each}
		</ol>
	</div>

	{#if children}
		<div class="stepper-content">{@render children()}</div>
	{/if}
</nav>

<style>
	.stepper {
		width: 100%;
	}

	.stepper-mobile {
		display: none;
	}

	.stepper-desktop {
		width: 100%;
	}

	ol {
		position: relative;
		display: grid;
		gap: 1.5rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	ol::before {
		content: '';
		position: absolute;
		top: 1.25rem;
		bottom: 1.25rem;
		left: 0.6875rem;
		width: 1px;
		background: var(--border);
	}

	li {
		position: relative;
	}

	.step-button {
		display: flex;
		width: 100%;
		gap: 0.875rem;
		padding: 0;
		border: 0;
		background: transparent;
		color: var(--muted-foreground);
		text-align: left;
		cursor: pointer;
	}

	.step-button:disabled {
		cursor: default;
	}

	.step-marker {
		z-index: 1;
		display: grid;
		width: 1.5rem;
		height: 1.5rem;
		flex: 0 0 1.5rem;
		place-items: center;
		border: 2px solid var(--border);
		border-radius: 9999px;
		background: var(--background);
		font-size: 0.7rem;
		font-weight: 700;
	}

	.step-copy {
		display: grid;
		gap: 0.25rem;
		padding-top: 0.1rem;
	}

	.step-copy strong {
		font-size: 0.875rem;
		font-weight: 600;
	}

	.step-copy small {
		font-size: 0.75rem;
		color: var(--muted-foreground);
	}

	li.current .step-button,
	li.complete .step-button {
		color: var(--primary);
	}

	li.current .step-marker {
		border-color: var(--primary);
		box-shadow: 0 0 0 4px color-mix(in srgb, var(--primary) 12%, transparent);
	}

	li.complete .step-marker {
		border-color: var(--primary);
		background: var(--primary);
		color: var(--primary-foreground);
	}

	li.current .step-copy strong {
		color: var(--primary);
	}

	@media (max-width: 767px) {
		.stepper-desktop {
			display: none;
		}

		.stepper-mobile {
			display: grid;
			gap: 0.75rem;
		}

		.mobile-header {
			display: flex;
			align-items: baseline;
			justify-content: space-between;
			gap: 1rem;
		}

		.mobile-count {
			font-size: 0.875rem;
			font-weight: 700;
			color: var(--foreground);
		}

		.mobile-title {
			font-size: 0.875rem;
			color: var(--muted-foreground);
		}

		.mobile-track {
			height: 0.3rem;
			overflow: hidden;
			border-radius: 9999px;
			background: var(--muted);
		}

		.mobile-track span {
			display: block;
			height: 100%;
			border-radius: inherit;
			background: var(--primary);
			transition: width 0.2s ease;
		}
	}
</style>
