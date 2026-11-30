import * as v from 'valibot';

export const loginSchema = v.object({
	email: v.pipe(v.string(), v.trim(), v.minLength(1, 'required'), v.email('email')),
	password: v.pipe(v.string(), v.minLength(1, 'required'))
});

export type LoginForm = v.InferInput<typeof loginSchema>;
