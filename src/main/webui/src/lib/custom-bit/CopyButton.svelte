<script lang="ts">
	import { m } from '$lib/paraglide/messages.js';
	import { browser } from '$app/environment';
	import { fly } from 'svelte/transition';
	import LinkRoundAngleBold from '@iconify-svelte/solar/link-round-angle-bold';
	import CheckCircleBold from '@iconify-svelte/solar/check-circle-bold';

	interface Props {
		value: string;
		label?: string;
		copiedLabel?: string;
		/** How long the "copied" bubble stays visible, in milliseconds. */
		feedbackDuration?: number;
	}

	let {
		value,
		label = m['custom_bits.copy_button.label'](),
		copiedLabel = m['custom_bits.copy_button.copied'](),
		feedbackDuration = 2000
	}: Props = $props();
	let copied = $state(false);
	let resetTimer: ReturnType<typeof setTimeout> | undefined;

	async function copy() {
		if (!browser || !value) return;
		await navigator.clipboard.writeText(new URL(value, window.location.origin).toString());

		copied = true;
		clearTimeout(resetTimer);
		resetTimer = setTimeout(() => (copied = false), feedbackDuration);
	}

	$effect(() => () => clearTimeout(resetTimer));
</script>

<span class="copy-wrapper">
	<button
		class="copy-button"
		type="button"
		onclick={copy}
		disabled={!value}
		aria-label={copied ? copiedLabel : label}
		title={copied ? copiedLabel : label}
	>
		{#if copied}
			<CheckCircleBold height="1.2rem" class="copy-icon-done" />
		{:else}
			<LinkRoundAngleBold height="1.2rem" />
		{/if}
	</button>

	<span class="sr-only" aria-live="polite">{copied ? copiedLabel : ''}</span>

	{#if copied}
		<span class="copy-bubble" aria-hidden="true" transition:fly={{ y: 4, duration: 150 }}>
			{copiedLabel}
		</span>
	{/if}
</span>

<style>
	.copy-wrapper {
		position: relative;
		display: inline-flex;
	}
	.copy-button {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		border: 0;
		border-radius: 0.35rem;
		background: transparent;
		padding: 0.25rem;
		color: var(--muted-foreground);
		cursor: pointer;
	}
	.copy-button:hover:not(:disabled) {
		background: var(--muted);
		color: var(--foreground);
	}
	.copy-button:disabled {
		cursor: not-allowed;
		opacity: 0.5;
	}
	.copy-button :global(.copy-icon-done) {
		color: var(--primary);
	}
	.copy-bubble {
		position: absolute;
		bottom: calc(100% + 0.4rem);
		left: 50%;
		z-index: 60;
		transform: translateX(-50%);
		border-radius: 0.35rem;
		background: var(--foreground);
		padding: 0.25rem 0.5rem;
		color: var(--background);
		font-size: 0.75rem;
		font-weight: 500;
		line-height: 1.2;
		white-space: nowrap;
		pointer-events: none;
		box-shadow: 0 4px 12px rgb(0 0 0 / 0.15);
	}
	.copy-bubble::after {
		content: '';
		position: absolute;
		top: 100%;
		left: 50%;
		transform: translateX(-50%);
		border: 0.3rem solid transparent;
		border-top-color: var(--foreground);
	}
</style>
