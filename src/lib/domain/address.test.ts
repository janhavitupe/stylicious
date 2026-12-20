import { describe, expect, it } from 'vitest';
import {
	EMPTY_ADDRESS,
	addressFieldError,
	cleanAddress,
	isAddressValid,
	normaliseMobile,
	validateAddress
} from './address';
import type { AddressDraft } from './types';

const VALID: AddressDraft = {
	label: 'home',
	name: 'Riya Sharma',
	mobile: '9876543210',
	pin: '411001',
	line1: 'Flat 12B, Lotus Court',
	line2: 'Koregaon Park',
	city: 'Pune',
	state: 'Maharashtra'
};

describe('normaliseMobile', () => {
	it('keeps 10 digits as they are', () => {
		expect(normaliseMobile('9876543210')).toBe('9876543210');
	});
	it('drops spaces, dashes and a +91 or 0 prefix', () => {
		expect(normaliseMobile('+91 98765 43210')).toBe('9876543210');
		expect(normaliseMobile('098765-43210')).toBe('9876543210');
	});
	it('leaves other lengths for the validator to reject', () => {
		expect(normaliseMobile('98765')).toBe('98765');
	});
});

describe('addressFieldError', () => {
	it('requires every field', () => {
		expect(addressFieldError('line2', '   ')).toBe('REQUIRED');
	});
	it('accepts Indian mobiles starting 6 to 9, in any common format', () => {
		expect(addressFieldError('mobile', '6123456789')).toBeNull();
		expect(addressFieldError('mobile', '+91 98765 43210')).toBeNull();
	});
	it('rejects mobiles of the wrong length or starting 0 to 5', () => {
		expect(addressFieldError('mobile', '987654321')).toBe('MOBILE');
		expect(addressFieldError('mobile', '5876543210')).toBe('MOBILE');
	});
	it('checks the PIN is 6 digits not starting with 0', () => {
		expect(addressFieldError('pin', '411001')).toBeNull();
		expect(addressFieldError('pin', '41100')).toBe('PIN');
		expect(addressFieldError('pin', '011001')).toBe('PIN');
		expect(addressFieldError('pin', '41100a')).toBe('PIN');
	});
	it('allows letters, spaces, dots, apostrophes and hyphens in names and cities', () => {
		expect(addressFieldError('name', "D'Souza-Rao Jr.")).toBeNull();
		expect(addressFieldError('name', 'Riya 2')).toBe('LETTERS');
		expect(addressFieldError('city', 'Navi Mumbai')).toBeNull();
	});
	it('only accepts a state from the list', () => {
		expect(addressFieldError('state', 'Kerala')).toBeNull();
		expect(addressFieldError('state', 'Atlantis')).toBe('STATE');
	});
	it('accepts any non-empty house and street lines', () => {
		expect(addressFieldError('line1', '#4/2, 1st Cross')).toBeNull();
	});
});

describe('validateAddress / isAddressValid', () => {
	it('passes a complete address', () => {
		expect(isAddressValid(VALID)).toBe(true);
		expect(Object.values(validateAddress(VALID)).every((e) => e === null)).toBe(true);
	});
	it('reports every empty field on a blank form', () => {
		const errors = validateAddress(EMPTY_ADDRESS);
		expect(Object.values(errors)).toEqual(Array(7).fill('REQUIRED'));
		expect(isAddressValid(EMPTY_ADDRESS)).toBe(false);
	});
});

describe('cleanAddress', () => {
	it('trims fields and stores the mobile as bare digits', () => {
		const cleaned = cleanAddress({ ...VALID, name: '  Riya Sharma ', mobile: '+91 98765 43210' });
		expect(cleaned.name).toBe('Riya Sharma');
		expect(cleaned.mobile).toBe('9876543210');
	});
});
