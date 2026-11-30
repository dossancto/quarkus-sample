import { superValidate } from 'sveltekit-superforms/server';
import { valibot } from 'sveltekit-superforms/adapters';
import { onboardingSchema } from './_schemes/onboarding.scheme';

export const load = async () => ({
	form: await superValidate(valibot(onboardingSchema), {
		defaults: { name: '', description: '', document: '' }
	})
});
