import * as v from 'valibot';

export const passwordRules = [
	{ code: 'passwordMinLength', test: (password: string) => password.length >= 8 },
	{ code: 'passwordUppercase', test: (password: string) => /[A-Z]/.test(password) },
	{ code: 'passwordLowercase', test: (password: string) => /[a-z]/.test(password) },
	{ code: 'passwordDigit', test: (password: string) => /\d/.test(password) },
	{ code: 'passwordSpecial', test: (password: string) => /[^A-Za-z0-9]/.test(password) }
] as const;

export type PasswordRuleCode = (typeof passwordRules)[number]['code'];

export const strongPasswordValidator = v.pipe(
	v.string(),
	v.minLength(1, 'required'),
	v.minLength(8, 'passwordMinLength'),
	v.regex(/[A-Z]/, 'passwordUppercase'),
	v.regex(/[a-z]/, 'passwordLowercase'),
	v.regex(/\d/, 'passwordDigit'),
	v.regex(/[^A-Za-z0-9]/, 'passwordSpecial')
);
