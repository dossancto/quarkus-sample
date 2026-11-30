import { postResetPassword } from '$lib/orval/generated/identity/identity';
import { fail } from '@sveltejs/kit';
import { message, superValidate } from 'sveltekit-superforms/server';
import { valibot } from 'sveltekit-superforms/adapters';
import type { Actions, PageServerLoad } from './$types';
import { resetPasswordSchema } from './_schemes/reset-password.scheme';
import { m } from '$lib/paraglide/messages.js';

type ResetPasswordError = {
	status?: number;
	data?: { detail?: string; errors?: Record<string, string[]> };
};

function hasErrorCode(error: ResetPasswordError, prefix: string) {
	return Object.keys(error.data?.errors ?? {}).some((code) => code.startsWith(prefix));
}

export const load: PageServerLoad = async ({ url }) => {
	const email = url.searchParams.get('email')?.trim() ?? '';
	const resetCode = url.searchParams.get('code') ?? '';

	return {
		validLink: email.length > 0 && resetCode.length > 0,
		form: await superValidate(valibot(resetPasswordSchema), {
			defaults: { email, resetCode, password: '', confirmPassword: '' }
		})
	};
};

export const actions = {
	resetPassword: async ({ request }) => {
		const form = await superValidate(request, valibot(resetPasswordSchema));

		if (!form.valid) {
			return fail(400, { form });
		}

		try {
			await postResetPassword({
				email: form.data.email,
				resetCode: form.data.resetCode,
				newPassword: form.data.password
			});
		} catch (error) {
			const resetError = error as ResetPasswordError;

			if (hasErrorCode(resetError, 'Password')) {
				form.errors.password = [m['auth.register.validation.password_weak']()];
				return fail(400, { form });
			}

			const invalidToken = hasErrorCode(resetError, 'InvalidToken');
			return message(
				form,
				invalidToken
					? m['auth.reset_password.errors.invalid_token']()
					: m['auth.reset_password.errors.generic'](),
				{ status: invalidToken ? 400 : ((resetError.status ?? 500) as 400 | 500) }
			);
		}

		return message(form, 'success');
	}
} satisfies Actions;
