import { describe, expect, it } from 'vitest';
import {
	cardNumberError,
	cvvError,
	expiryError,
	isCardValid,
	isCodAvailable,
	isPaymentValid,
	isValidUpiId,
	nameError,
	shouldMockFail,
	validateCard
} from './payment-rules';
import type { CardDetails } from './types';

// 20 Dec 2026, local time: tests about "this month" use December 2026.
const NOW = new Date(2026, 11, 20, 12, 0);

const GOOD_CARD: CardDetails = {
	number: '4242 4242 4242 4242',
	expiry: '12/28',
	cvv: '123',
	name: 'Janhavi Tupe'
};

describe('isCodAvailable', () => {
	it('allows COD below ₹5,000', () => {
		expect(isCodAvailable(4999)).toBe(true);
	});

	it('blocks COD at exactly ₹5,000 and above', () => {
		expect(isCodAvailable(5000)).toBe(false);
		expect(isCodAvailable(12499)).toBe(false);
	});
});

describe('isValidUpiId', () => {
	it('accepts name@bank shapes', () => {
		expect(isValidUpiId('janhavi@okaxis')).toBe(true);
		expect(isValidUpiId('j.tupe-2005_x@ybl')).toBe(true);
		expect(isValidUpiId('  janhavi@okaxis  ')).toBe(true);
	});

	it('rejects incomplete or malformed IDs', () => {
		expect(isValidUpiId('')).toBe(false);
		expect(isValidUpiId('janhavi')).toBe(false);
		expect(isValidUpiId('janhavi@')).toBe(false);
		expect(isValidUpiId('j@okaxis')).toBe(false); // name needs 2+ characters
		expect(isValidUpiId('janhavi@b')).toBe(false); // bank needs 2+ letters
		expect(isValidUpiId('janhavi@ok1axis')).toBe(false); // bank is letters only
		expect(isValidUpiId('jan havi@okaxis')).toBe(false);
	});
});

describe('card field rules', () => {
	it('number: incomplete, then Luhn', () => {
		expect(cardNumberError('4242 4242')).toBe('INCOMPLETE');
		expect(cardNumberError('4242 4242 4242 4241')).toBe('INVALID');
		expect(cardNumberError('4242 4242 4242 4242')).toBeNull();
	});

	it('expiry: shape and month', () => {
		expect(expiryError('', NOW)).toBe('FORMAT');
		expect(expiryError('1/28', NOW)).toBe('FORMAT');
		expect(expiryError('00/28', NOW)).toBe('MONTH');
		expect(expiryError('13/28', NOW)).toBe('MONTH');
	});

	it('expiry: valid through the end of the current month', () => {
		expect(expiryError('12/26', NOW)).toBeNull(); // this month still works
		expect(expiryError('11/26', NOW)).toBe('PAST'); // last month
		expect(expiryError('12/25', NOW)).toBe('PAST'); // last year
		expect(expiryError('01/27', NOW)).toBeNull();
	});

	it('cvv: exactly 3 digits', () => {
		expect(cvvError('123')).toBeNull();
		expect(cvvError('12')).toBe('FORMAT');
		expect(cvvError('1234')).toBe('FORMAT');
		expect(cvvError('12a')).toBe('FORMAT');
	});

	it('name: required, letters and spaces only', () => {
		expect(nameError('   ')).toBe('REQUIRED');
		expect(nameError('Janhavi 2')).toBe('LETTERS');
		expect(nameError('J. Tupe')).toBe('LETTERS');
		expect(nameError(' Janhavi Tupe ')).toBeNull();
	});

	it('validateCard reports every field at once', () => {
		expect(validateCard({ number: '4', expiry: '13/28', cvv: '', name: '' }, NOW)).toEqual({
			number: 'INCOMPLETE',
			expiry: 'MONTH',
			cvv: 'FORMAT',
			name: 'REQUIRED'
		});
		expect(isCardValid(GOOD_CARD, NOW)).toBe(true);
	});
});

describe('isPaymentValid', () => {
	it('UPI: valid with an app tile or a good ID', () => {
		expect(isPaymentValid({ method: 'upi', app: null, upiId: '' }, 2000, NOW)).toBe(false);
		expect(isPaymentValid({ method: 'upi', app: 'gpay', upiId: '' }, 2000, NOW)).toBe(true);
		expect(isPaymentValid({ method: 'upi', app: null, upiId: 'a@b' }, 2000, NOW)).toBe(false);
		expect(isPaymentValid({ method: 'upi', app: null, upiId: 'janhavi@okaxis' }, 2000, NOW)).toBe(
			true
		);
	});

	it('card: valid only when every field is', () => {
		expect(isPaymentValid({ method: 'card', card: GOOD_CARD }, 2000, NOW)).toBe(true);
		expect(isPaymentValid({ method: 'card', card: { ...GOOD_CARD, cvv: '1' } }, 2000, NOW)).toBe(
			false
		);
	});

	it('net banking: valid once a bank is chosen', () => {
		expect(isPaymentValid({ method: 'netbanking', bankId: null }, 2000, NOW)).toBe(false);
		expect(isPaymentValid({ method: 'netbanking', bankId: 'hdfc' }, 2000, NOW)).toBe(true);
	});

	it('COD: valid below ₹5,000 only', () => {
		expect(isPaymentValid({ method: 'cod' }, 4999, NOW)).toBe(true);
		expect(isPaymentValid({ method: 'cod' }, 5000, NOW)).toBe(false);
	});
});

describe('shouldMockFail', () => {
	it('fails a typed fail@upi in any case', () => {
		expect(shouldMockFail({ method: 'upi', app: null, upiId: ' FAIL@upi ' })).toBe(true);
	});

	it('does not fail when an app tile is picked', () => {
		expect(shouldMockFail({ method: 'upi', app: 'paytm', upiId: 'fail@upi' })).toBe(false);
	});

	it('fails a card ending 0002', () => {
		const card = { ...GOOD_CARD, number: '4000 0000 0000 0002' };
		expect(shouldMockFail({ method: 'card', card })).toBe(true);
		expect(shouldMockFail({ method: 'card', card: GOOD_CARD })).toBe(false);
	});

	it('never fails net banking or COD', () => {
		expect(shouldMockFail({ method: 'netbanking', bankId: 'sbi' })).toBe(false);
		expect(shouldMockFail({ method: 'cod' })).toBe(false);
	});
});
