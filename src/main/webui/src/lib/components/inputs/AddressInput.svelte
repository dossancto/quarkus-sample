<script lang="ts">
	import { CepInput, Field, Input } from '$lib/custom-bit';
	import { m } from '$lib/paraglide/messages.js';
	import { addressValidator } from '$lib/validators/address.validator';
	import * as v from 'valibot';

	export interface Address {
		street?: string;
		number?: string;
		district?: string;
		zipCode?: string;
		city?: string;
		state?: string;
	}

	let { value = $bindable<Address>({}), name = 'address' }: { value?: Address; name?: string } =
		$props();

	let errors = $state<Record<string, string>>({});

	function validate() {
		const result = v.safeParse(addressValidator, value);
		errors = {};

		if (!result.success) {
			for (const issue of result.issues) {
				const field = issue.path?.[0]?.key;
				if (typeof field === 'string' && !errors[field]) {
					errors[field] = issue.message;
				}
			}
		}
	}

	async function handleCepBlur() {
		const zipCode = value.zipCode?.replace(/\D/g, '') ?? '';
		if (zipCode.length !== 8) return;

		try {
			const response = await fetch(`https://viacep.com.br/ws/${zipCode}/json/`);
			if (!response.ok) return;

			const address = await response.json();
			if (address.erro) return;

			value = {
				...value,
				street: address.logradouro ?? value.street,
				district: address.bairro ?? value.district,
				city: address.localidade ?? value.city,
				state: address.uf ?? value.state
			};
			validate();
		} catch {
			return;
		}
	}
</script>

<section class="grid gap-4 pt-4" onfocusout={validate}>
	<h2 class="text-sm font-semibold tracking-[0.2em] uppercase">{m['address_input.title']()}</h2>

	<div class="grid gap-4 sm:grid-cols-[160px_1fr]">
		<Field label={m['address_input.postal_code']()}>
			<CepInput
				bind:value={value.zipCode}
				name={`${name}.zipCode`}
				onblur={handleCepBlur}
				required
			/>
			{#if errors.zipCode}<p class="text-sm text-destructive">{errors.zipCode}</p>{/if}
		</Field>
		<Field label={m['address_input.street']()}>
			<Input bind:value={value.street} name={`${name}.street`} required />
			{#if errors.street}<p class="text-sm text-destructive">{errors.street}</p>{/if}
		</Field>
	</div>
	<div class="grid gap-4 sm:grid-cols-[140px_1fr]">
		<Field label={m['address_input.number']()}>
			<Input bind:value={value.number} name={`${name}.number`} required />
			{#if errors.number}<p class="text-sm text-destructive">{errors.number}</p>{/if}
		</Field>
		<div></div>
	</div>
	<div class="grid gap-4 sm:grid-cols-[1fr_1fr_80px]">
		<Field label={m['address_input.district']()}>
			<Input bind:value={value.district} name={`${name}.district`} required />
			{#if errors.district}<p class="text-sm text-destructive">{errors.district}</p>{/if}
		</Field>
		<Field label={m['address_input.city']()}>
			<Input bind:value={value.city} name={`${name}.city`} required />
			{#if errors.city}<p class="text-sm text-destructive">{errors.city}</p>{/if}
		</Field>
		<Field label={m['address_input.state']()}>
			<Input bind:value={value.state} name={`${name}.state`} required />
			{#if errors.state}<p class="text-sm text-destructive">{errors.state}</p>{/if}
		</Field>
	</div>
</section>
