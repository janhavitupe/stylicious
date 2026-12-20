import type { AddressDraft } from './types';

/*
 * Rules for the delivery address form. Each check returns an error code (or
 * null); src/lib/utils/checkout-copy.ts turns codes into words.
 */

/** Indian mobile numbers are 10 digits and start with 6, 7, 8 or 9. */
export const MOBILE_PATTERN = /^[6-9]\d{9}$/;

/** PIN codes are 6 digits and never start with 0. */
export const PIN_PATTERN = /^[1-9]\d{5}$/;

/** The 28 states and 8 union territories, for the State select. */
export const INDIAN_STATES = [
	'Andaman and Nicobar Islands',
	'Andhra Pradesh',
	'Arunachal Pradesh',
	'Assam',
	'Bihar',
	'Chandigarh',
	'Chhattisgarh',
	'Dadra and Nagar Haveli and Daman and Diu',
	'Delhi',
	'Goa',
	'Gujarat',
	'Haryana',
	'Himachal Pradesh',
	'Jammu and Kashmir',
	'Jharkhand',
	'Karnataka',
	'Kerala',
	'Ladakh',
	'Lakshadweep',
	'Madhya Pradesh',
	'Maharashtra',
	'Manipur',
	'Meghalaya',
	'Mizoram',
	'Nagaland',
	'Odisha',
	'Puducherry',
	'Punjab',
	'Rajasthan',
	'Sikkim',
	'Tamil Nadu',
	'Telangana',
	'Tripura',
	'Uttar Pradesh',
	'Uttarakhand',
	'West Bengal'
] as const;

export type AddressField = Exclude<keyof AddressDraft, 'label'>;

export type AddressError = 'REQUIRED' | 'LETTERS' | 'MOBILE' | 'PIN' | 'STATE';

export type AddressErrors = Record<AddressField, AddressError | null>;

export const ADDRESS_FIELDS: readonly AddressField[] = [
	'name',
	'mobile',
	'pin',
	'line1',
	'line2',
	'city',
	'state'
];

export const EMPTY_ADDRESS: AddressDraft = {
	label: 'home',
	name: '',
	mobile: '',
	pin: '',
	line1: '',
	line2: '',
	city: '',
	state: ''
};

/**
 * What people paste into a phone field: "+91 98765 43210", "098765-43210".
 * Keep the digits and drop a leading 91 or 0 country/trunk prefix.
 */
export function normaliseMobile(raw: string): string {
	const digits = raw.replace(/\D/g, '');
	if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
	if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
	return digits;
}

export function addressFieldError(field: AddressField, value: string): AddressError | null {
	const trimmed = value.trim();
	if (trimmed === '') return 'REQUIRED';
	switch (field) {
		case 'name':
		case 'city':
			return /^[A-Za-z .'-]+$/.test(trimmed) ? null : 'LETTERS';
		case 'mobile':
			return MOBILE_PATTERN.test(normaliseMobile(trimmed)) ? null : 'MOBILE';
		case 'pin':
			return PIN_PATTERN.test(trimmed) ? null : 'PIN';
		case 'state':
			return (INDIAN_STATES as readonly string[]).includes(trimmed) ? null : 'STATE';
		default:
			return null;
	}
}

export function validateAddress(draft: AddressDraft): AddressErrors {
	const errors = {} as AddressErrors;
	for (const field of ADDRESS_FIELDS) errors[field] = addressFieldError(field, draft[field]);
	return errors;
}

export function isAddressValid(draft: AddressDraft): boolean {
	return ADDRESS_FIELDS.every((field) => addressFieldError(field, draft[field]) === null);
}

/** Trims every field and stores the mobile as bare digits, ready to save. */
export function cleanAddress(draft: AddressDraft): AddressDraft {
	return {
		label: draft.label,
		name: draft.name.trim(),
		mobile: normaliseMobile(draft.mobile),
		pin: draft.pin.trim(),
		line1: draft.line1.trim(),
		line2: draft.line2.trim(),
		city: draft.city.trim(),
		state: draft.state.trim()
	};
}
