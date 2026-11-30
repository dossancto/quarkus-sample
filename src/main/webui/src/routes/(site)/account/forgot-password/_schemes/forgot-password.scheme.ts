import * as v from 'valibot';

export const forgotPasswordSchema = v.object({
	email: v.pipe(
		v.string(),
		v.trim(),
		v.minLength(1, 'required'),
		v.maxLength(256, 'maxLength'),
		v.email('email')
	)
});

export type ForgotPasswordForm = v.InferInput<typeof forgotPasswordSchema>;
