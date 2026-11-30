import * as v from 'valibot';
import { firstNameValidator, lastNameValidator, strongPasswordValidator } from '$lib/validators';

export const registerSchema = v.pipe(
	v.object({
		firstName: firstNameValidator,
		lastName: lastNameValidator,
		email: v.pipe(
			v.string(),
			v.trim(),
			v.minLength(1, 'required'),
			v.maxLength(256, 'maxLength'),
			v.email('email')
		),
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

export type RegisterForm = v.InferInput<typeof registerSchema>;
