import * as v from 'valibot';
import { PixType } from '$lib/orval/generated/retv1.schemas';
import { m } from '$lib/paraglide/messages.js';

const accountTypes = ['CACC', 'SVGS', 'TRAN'] as const;
const documentKeyType = 'Document' as const;
const pixKeyTypes = [PixType.Email, PixType.Phone, documentKeyType, PixType.UUID] as const;

export const createBankAccountSchema = v.pipe(
	v.object({
		bankId: v.pipe(
			v.string(),
			v.trim(),
			v.minLength(1, () => m['components.bank_account_form.errors.bank_required']())
		),
		accountType: v.picklist(accountTypes, () =>
			m['components.bank_account_form.errors.account_type_required']()
		),
		name: v.pipe(
			v.string(),
			v.trim(),
			v.minLength(1, () => m['components.bank_account_form.errors.name_required']())
		),
		document: v.pipe(
			v.string(),
			v.trim(),
			v.minLength(1, () => m['components.bank_account_form.errors.document_required']())
		),
		accountNumber: v.pipe(
			v.string(),
			v.trim(),
			v.minLength(1, () => m['components.bank_account_form.errors.account_number_required']())
		),
		agency: v.pipe(
			v.string(),
			v.trim(),
			v.minLength(1, () => m['components.bank_account_form.errors.agency_required']())
		),
		keyType: v.picklist(pixKeyTypes, () =>
			m['components.bank_account_form.errors.key_type_required']()
		),
		pixKey: v.nullable(v.string())
	}),
	v.forward(
		v.check(
			(input) => {
				if (input.keyType === documentKeyType) return true;
				if (!input.pixKey?.trim()) return false;

				switch (input.keyType) {
					case PixType.Email:
						return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.pixKey);
					case PixType.Phone:
						return /^\+?\d{10,15}$/.test(input.pixKey.replace(/\D/g, ''));
					case PixType.UUID:
						return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
							input.pixKey
						);
					default:
						return false;
				}
			},
			() => m['components.bank_account_form.errors.invalid_pix_key']()
		),
		['pixKey']
	)
);

export type CreateBankAccountForm = v.InferInput<typeof createBankAccountSchema>;
