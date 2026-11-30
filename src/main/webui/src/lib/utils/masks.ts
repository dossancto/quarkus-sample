export function maskCnpj(raw: string) {
	const digits = raw.replace(/\D/g, '').slice(0, 14);
	return digits
		.replace(/^(\d{2})(\d)/, '$1.$2')
		.replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
		.replace(/\.(\d{3})(\d)/, '.$1/$2')
		.replace(/(\d{4})(\d)/, '$1-$2');
}

export function maskPhone(raw: string) {
	const digits = raw.replace(/\D/g, '').slice(0, 11);
	return digits
		.replace(/^(\d{2})(\d)/, '($1) $2')
		.replace(/(\d{5})(\d)/, '$1-$2')
		.replace(/(\d{4})-(\d)(\d{0,4})$/, '$1-$2$3');
}

export function maskCep(raw: string) {
	const digits = raw.replace(/\D/g, '').slice(0, 8);
	return digits.replace(/^(\d{5})(\d)/, '$1-$2');
}
