import { resolve } from '$app/paths';
import { m } from '$lib/paraglide/messages.js';

/** Error codes the backend sends in `code` when assigning a proposal fails (`ProposalAssignmentError`). */
export const ProposalAssignmentErrorCode = {
	BankAccountNotConfigured: 'BankAccountNotConfigured',
	LeadNotReady: 'LeadNotReady',
	AlreadyExists: 'AlreadyExists'
} as const;

export type ProposalAssignmentProblem = {
	code?: string;
	/** Why the proposal was not sent, in the user's terms. */
	reason: string;
	/** What to do about it, when there is something to do. */
	hint?: string;
	/** A page that fixes it, when there is one. */
	action?: { href: string; label: string };
};

function codeOf(data: unknown) {
	if (!data || typeof data !== 'object' || !('code' in data)) return undefined;
	const code = (data as { code: unknown }).code;
	return typeof code === 'string' ? code : undefined;
}

/**
 * Explains a failed assignment. Pass the response when the API answered, or nothing when the request
 * itself failed. Unknown errors still get a readable reason, never the raw API text.
 */
export function proposalAssignmentProblemOf(response?: {
	status: number;
	data?: unknown;
}): ProposalAssignmentProblem {
	const code = codeOf(response?.data);

	switch (code) {
		case ProposalAssignmentErrorCode.BankAccountNotConfigured:
			return {
				code,
				reason: m['proposals.assignment_errors.bank_account_not_configured'](),
				hint: m['proposals.assignment_errors.bank_account_not_configured_hint'](),
				action: {
					href: resolve('/settings/organization/bank-account'),
					label: m['proposals.assignment_errors.configure_bank_account']()
				}
			};
		case ProposalAssignmentErrorCode.LeadNotReady:
			return {
				code,
				reason: m['proposals.assignment_errors.lead_not_ready'](),
				hint: m['proposals.assignment_errors.lead_not_ready_hint']()
			};
		case ProposalAssignmentErrorCode.AlreadyExists:
			return {
				code,
				reason: m['proposals.assignment_errors.already_exists'](),
				hint: m['proposals.assignment_errors.already_exists_hint']()
			};
	}

	if (response?.status === 404) {
		return {
			code,
			reason: m['proposals.assignment_errors.not_found'](),
			hint: m['proposals.assignment_errors.not_found_hint']()
		};
	}

	if (response?.status === 401 || response?.status === 403) {
		return { code, reason: m['proposals.assignment_errors.forbidden']() };
	}

	// Anything else (including no answer at all) gets a plain-language message, never technical details.
	return {
		code,
		reason: m['proposals.assignment_errors.unexpected'](),
		hint: m['proposals.assignment_errors.try_again']()
	};
}
