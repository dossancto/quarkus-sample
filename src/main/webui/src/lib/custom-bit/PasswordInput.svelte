<script lang="ts">
	import { m } from '$lib/paraglide/messages.js';
	import type { HTMLInputAttributes } from 'svelte/elements';
	import Input from './Input.svelte';

	interface Props extends HTMLInputAttributes {
		class?: string;
	}

	let { class: className = '', value = $bindable(), ...rest }: Props = $props();
	let visible = $state(false);
	let inputType = $derived(visible ? 'text' : 'password');

	function toggleVisibility() {
		visible = !visible;
	}

	function handleKeydown(event: KeyboardEvent) {
		if (event.key === 'Enter' || event.key === ' ') {
			event.preventDefault();
			toggleVisibility();
		}
	}
</script>

<div class="password-input">
	<Input type={inputType} bind:value class={`password-input-field ${className}`} {...rest} />

	<button
		type="button"
		class="password-input-toggle"
		onclick={toggleVisibility}
		onkeydown={handleKeydown}
		aria-label={visible
			? m['custom_bits.password_input.hide']()
			: m['custom_bits.password_input.show']()}
		aria-pressed={visible}
	>
		{#if visible}
			<svg
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="2"
				stroke-linecap="round"
				stroke-linejoin="round"
				aria-hidden="true"
			>
				<path
					d="M17.94 17.94A10.94 10.94 0 0 1 12 19c-5 0-9.27-3.11-11-7 0.64-1.43 1.56-2.7 2.69-3.77"
				/>
				<path d="M1 1l22 22" />
				<path d="M9.9 9.9A3 3 0 0 0 12 15a3 3 0 0 0 2.1-.9" />
				<path d="M14.12 14.12A3 3 0 0 0 9.88 9.88" />
			</svg>
		{:else}
			<svg
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="2"
				stroke-linecap="round"
				stroke-linejoin="round"
				aria-hidden="true"
			>
				<path
					d="M2.06 12C3.79 8.11 8.06 5 13 5s9.21 3.11 10.94 7c-1.73 3.89-6 7-10.94 7S3.79 15.89 2.06 12Z"
				/>
				<circle cx="13" cy="12" r="3" />
			</svg>
		{/if}
	</button>
</div>

<style>
	.password-input {
		position: relative;
	}

	.password-input-toggle {
		position: absolute;
		right: 0.5rem;
		top: 50%;
		transform: translateY(-50%);
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 2rem;
		height: 2rem;
		padding: 0;
		border: 0;
		border-radius: 0.125rem;
		background: transparent;
		color: var(--muted-foreground);
	}

	.password-input-toggle:hover {
		color: var(--foreground);
		background: color-mix(in srgb, var(--muted) 30%, transparent);
	}

	.password-input-toggle svg {
		width: 1rem;
		height: 1rem;
	}
</style>
