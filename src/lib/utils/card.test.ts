import { describe, expect, it } from 'vitest';
import {
	detectBrand,
	digitsOnly,
	formatCardNumber,
	formatExpiry,
	maskCard,
	parseExpiry,
	passesLuhn
} from './card';

describe('formatCardNumber', () => {
	it('groups digits in fours as they are typed', () => {
		expect(formatCardNumber('4')).toBe('4');
		expect(formatCardNumber('42424')).toBe('4242 4');
		expect(formatCardNumber('4242424242424242')).toBe('4242 4242 4242 4242');
	});

	it('drops non-digits and stops at 16 digits', () => {
		expect(formatCardNumber('4242-4242 abc 4242424242429999')).toBe('4242 4242 4242 4242');
	});

	it('is empty for empty input', () => {
		expect(formatCardNumber('')).toBe('');
	});
});

describe('detectBrand', () => {
	it('detects Visa from a leading 4', () => {
		expect(detectBrand('4')).toBe('visa');
		expect(detectBrand('4242 4242')).toBe('visa');
	});

	it('detects Mastercard 51–55', () => {
		expect(detectBrand('51')).toBe('mastercard');
		expect(detectBrand('5555 5555')).toBe('mastercard');
		expect(detectBrand('56')).toBeNull();
	});

	it('detects Mastercard 2221–2720 at the edges', () => {
		expect(detectBrand('2221')).toBe('mastercard');
		expect(detectBrand('2720')).toBe('mastercard');
		expect(detectBrand('2220')).toBeNull();
		expect(detectBrand('2721')).toBeNull();
	});

	it('detects RuPay 60, 65, 81, 82 and 508', () => {
		expect(detectBrand('60')).toBe('rupay');
		expect(detectBrand('65')).toBe('rupay');
		expect(detectBrand('81')).toBe('rupay');
		expect(detectBrand('82')).toBe('rupay');
		expect(detectBrand('508')).toBe('rupay');
	});

	it('waits for enough digits before guessing', () => {
		expect(detectBrand('')).toBeNull();
		expect(detectBrand('5')).toBeNull();
		expect(detectBrand('6')).toBeNull();
		expect(detectBrand('222')).toBeNull();
	});
});

describe('passesLuhn', () => {
	it('accepts valid test numbers', () => {
		expect(passesLuhn('4242 4242 4242 4242')).toBe(true);
		expect(passesLuhn('5555555555554444')).toBe(true);
		// Our mock "declined" card must pass Luhn so the failure path is reachable.
		expect(passesLuhn('4000000000000002')).toBe(true);
	});

	it('rejects a one-digit typo', () => {
		expect(passesLuhn('4242424242424241')).toBe(false);
	});

	it('rejects empty input', () => {
		expect(passesLuhn('')).toBe(false);
	});
});

describe('expiry helpers', () => {
	it('adds the slash after the month', () => {
		expect(formatExpiry('1')).toBe('1');
		expect(formatExpiry('12')).toBe('12');
		expect(formatExpiry('122')).toBe('12/2');
		expect(formatExpiry('12/28')).toBe('12/28');
		expect(formatExpiry('122899')).toBe('12/28');
	});

	it('parses MM/YY into a full year', () => {
		expect(parseExpiry('12/28')).toEqual({ month: 12, year: 2028 });
		expect(parseExpiry('1228')).toBeNull();
		expect(parseExpiry('1/28')).toBeNull();
	});
});

describe('digitsOnly and maskCard', () => {
	it('strips everything but digits', () => {
		expect(digitsOnly('4242 4242-42')).toBe('4242424242');
	});

	it('masks all but the last four', () => {
		expect(maskCard('4242 4242 4242 4242')).toBe('•••• 4242');
	});
});
