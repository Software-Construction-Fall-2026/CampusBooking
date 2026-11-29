import { redirect } from '@sveltejs/kit';
import faqs from '#lib/data/faq.json';

export function load({ locals }) {
	if (!locals.user) {
		redirect(303, '/auth/login');
	}

	return {
		faqs
	};
}
