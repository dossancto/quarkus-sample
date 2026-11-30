<script lang="ts">
	import { Check, X } from '@lucide/svelte';
	import { m } from '$lib/paraglide/messages.js';
	import { passwordRules, type PasswordRuleCode } from '$lib/validators';

	interface Props {
		password: string;
	}

	let { password }: Props = $props();

	const labels: Record<PasswordRuleCode, () => string> = {
		passwordMinLength: () => m['custom_bits.password_rules.min_length']({}),
		passwordUppercase: () => m['custom_bits.password_rules.uppercase']({}),
		passwordLowercase: () => m['custom_bits.password_rules.lowercase']({}),
		passwordDigit: () => m['custom_bits.password_rules.digit']({}),
		passwordSpecial: () => m['custom_bits.password_rules.special']({})
	};
</script>

<ul class="mt-2 space-y-1 text-sm">
	{#each passwordRules as rule (rule.code)}
		{@const valid = rule.test(password)}
		<li
			class={[
				'flex items-center gap-2',
				valid ? 'text-emerald-600 dark:text-emerald-400' : 'text-destructive'
			]}
		>
			{#if valid}
				<Check class="size-4 shrink-0" aria-hidden="true" />
			{:else}
				<X class="size-4 shrink-0" aria-hidden="true" />
			{/if}
			{labels[rule.code]()}
		</li>
	{/each}
</ul>
