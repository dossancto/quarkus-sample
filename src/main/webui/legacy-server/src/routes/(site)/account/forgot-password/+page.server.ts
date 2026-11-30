import { postForgotPassword } from '$lib/orval/generated/identity/identity';
import { fail } from '@sveltejs/kit';
import { message, superValidate } from 'sveltekit-superforms/server';
import { valibot } from 'sveltekit-superforms/adapters';
import type { Actions, PageServerLoad } from './$types';
import { forgotPasswordSchema } from './_schemes/forgot-password.scheme';
import { m } from '$lib/paraglide/messages.js';

export const load: PageServerLoad = async ({ url }) => ({
	form: await superValidate(valibot(forgotPasswordSchema), {
		defaults: { email: url.searchParams.get('email')?.trim() ?? '' }
	})
});

export const actions = {
	forgotPassword: async ({ request }) => {
		const form = await superValidate(request, valibot(forgotPasswordSchema));

		if (!form.valid) {
			return fail(400, { form });
		}

		try {
			await postForgotPassword({ email: form.data.email });
		} catch {
			return message(form, m['auth.forgot_password.error'](), { status: 500 });
		}

		return message(form, 'success');
	}
} satisfies Actions;
