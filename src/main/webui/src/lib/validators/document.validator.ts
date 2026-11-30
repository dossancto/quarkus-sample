import * as v from 'valibot';

function onlyDigits(value: string) {
	return value.replace(/\D/g, '');
}

export function isValidCpf(value: string) {
	const digits = onlyDigits(value);
	if (digits.length !== 11 || /^(\d)\1+$/.test(digits)) return false;

	const calculate = (length: number) => {
		const sum = Array.from(
			{ length },
			(_, index) => Number(digits[index]) * (length + 1 - index)
		).reduce((total, digit) => total + digit, 0);
		const remainder = sum % 11;
		return remainder < 2 ? 0 : 11 - remainder;
	};

	return calculate(9) === Number(digits[9]) && calculate(10) === Number(digits[10]);
}

export function isValidCnpj(value: string) {
	const cnpj = value.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
	if (cnpj.length !== 14 || /^(.)\1+$/.test(cnpj)) return false;

	const calculate = (weights: number[]) => {
		const sum = weights.reduce((total, weight, index) => {
			const code = cnpj.charCodeAt(index) - 48;
			return total + code * weight;
		}, 0);
		const remainder = sum % 11;
		return remainder < 2 ? 0 : 11 - remainder;
	};

	return (
		calculate([5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]) === Number(cnpj[12]) &&
		calculate([6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]) === Number(cnpj[13])
	);
}

const cpfDocumentValidator = v.object({
	value: v.pipe(
		v.string(),
		v.trim(),
		v.minLength(1, 'required'),
		v.check(isValidCpf, 'invalidDocument')
	),
	type: v.literal('Cpf')
});

const cnpjDocumentValidator = v.object({
	value: v.pipe(
		v.string(),
		v.trim(),
		v.minLength(1, 'required'),
		v.check(isValidCnpj, 'invalidDocument')
	),
	type: v.literal('Cnpj')
});

export const documentValidator = v.union([cpfDocumentValidator, cnpjDocumentValidator]);
