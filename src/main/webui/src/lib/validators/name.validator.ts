import * as v from 'valibot';

export const firstNameValidator = v.pipe(
	v.string(),
	v.trim(),
	v.minLength(1, 'required'),
	v.maxLength(100, 'maxLength')
);

export const lastNameValidator = v.pipe(
	v.string(),
	v.trim(),
	v.minLength(1, 'required'),
	v.maxLength(100, 'maxLength')
);

export const nameValidator = v.object({
	firstName: firstNameValidator,
	lastName: lastNameValidator
});
