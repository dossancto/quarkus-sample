import * as v from 'valibot';
import { strongPasswordValidator } from '$lib/validators';

export const resetPasswordSchema = v.pipe(
	v.object({
		email: v.pipe(v.string(), v.trim(), v.minLength(1, 'required'), v.email('email')),
		resetCode: v.pipe(v.string(), v.minLength(1, 'required')),
		password: strongPasswordValidator,
		confirmPassword: v.pipe(v.string(), v.minLength(1, 'required'))
	}),
	v.forward(
		v.partialCheck(
			[['password'], ['confirmPassword']],
			({ password, confirmPassword }) => password === confirmPassword,
			'passwordsMismatch'
		),
		['confirmPassword']
	)
);

export type ResetPasswordForm = v.InferInput<typeof resetPasswordSchema>;
