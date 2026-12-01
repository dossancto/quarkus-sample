import type { PageLoad } from './$types';

export const load: PageLoad = () => ({
	logoUrl: null,
	form: {
		id: '',
		valid: true,
		posted: false,
		errors: {},
		data: {
			name: '',
			document: '',
			description: '',
			contactEmail: '',
			contactPhoneNumber: '',
			address: {
				street: '',
				number: '',
				district: '',
				zipCode: '',
				city: '',
				state: ''
			}
		}
	}
});
