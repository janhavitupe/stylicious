import { describe, expect, it } from 'vitest';
import type { PaymentSelection } from '../domain/types';
import { addressErrorText, cardErrorText, payHint, paymentLabel } from './checkout-copy';

const NOW = new Date('2026-12-20T06:30:00Z');
const EMPTY_CARD = { number: '', expiry: '', cvv: '', name: '' };
const GOOD_CARD = {
	number: '4242 4242 4242 4242',
	expiry: '08/29',
	cvv: '123',
	name: 'Riya Sharma'
};

describe('addressErrorText', () => {
	it('says what to add for each empty field', () => {
		expect(addressErrorText('line1', 'REQUIRED')).toBe('Add your flat or house number.');
		expect(addressErrorText('state', 'REQUIRED')).toBe('Pick your state.');
	});
	it('explains the format for mobile and PIN', () => {
		expect(addressErrorText('mobile', 'MOBILE')).toMatch(/10 digits/);
		expect(addressErrorText('pin', 'PIN')).toMatch(/6 digits/);
	});
});

describe('cardErrorText', () => {
	it('is all null for a valid card', () => {
		expect(cardErrorText({ number: null, expiry: null, cvv: null, name: null })).toEqual({
			number: null,
			expiry: null,
			cvv: null,
			name: null
		});
	});
	it('uses the design copy for a bad number and an expired card', () => {
		const text = cardErrorText({ number: 'INVALID', expiry: 'PAST', cvv: null, name: null });
		expect(text.number).toBe('That card number doesn’t look right. Check the digits?');
		expect(text.expiry).toBe('This card expired. Try another one.');
	});
});

describe('payHint', () => {
	const upi = (upiId: string, app: 'gpay' | null = null): PaymentSelection => ({
		method: 'upi',
		app,
		upiId
	});

	it('asks for an address first', () => {
		expect(payHint(upi('', 'gpay'), false, 1000, NOW)).toBe('Add a delivery address to continue.');
	});
	it('asks for a UPI app or ID, then for a valid one', () => {
		expect(payHint(upi(''), true, 1000, NOW)).toBe(
			'Pick a UPI app or enter your UPI ID to continue.'
		);
		expect(payHint(upi('riya@'), true, 1000, NOW)).toBe('Enter a valid UPI ID to continue.');
		expect(payHint(upi('riya@okaxis'), true, 1000, NOW)).toBeNull();
		expect(payHint(upi('', 'gpay'), true, 1000, NOW)).toBeNull();
	});
	it('names the first card field still missing', () => {
		const card = (c: typeof EMPTY_CARD): PaymentSelection => ({ method: 'card', card: c });
		expect(payHint(card(EMPTY_CARD), true, 1000, NOW)).toBe(
			'Enter a valid card number to continue.'
		);
		expect(payHint(card({ ...GOOD_CARD, cvv: '' }), true, 1000, NOW)).toBe(
			'Enter the CVV to continue.'
		);
		expect(payHint(card(GOOD_CARD), true, 1000, NOW)).toBeNull();
	});
	it('asks for a bank', () => {
		expect(payHint({ method: 'netbanking', bankId: null }, true, 1000, NOW)).toBe(
			'Pick your bank to continue.'
		);
	});
	it('explains why COD is off at ₹5,000 and above', () => {
		expect(payHint({ method: 'cod' }, true, 4999, NOW)).toBeNull();
		expect(payHint({ method: 'cod' }, true, 5000, NOW)).toBe(
			'Cash on delivery is available on orders under ₹5,000.'
		);
	});
});

describe('paymentLabel', () => {
	it('shows the UPI app or ID', () => {
		expect(paymentLabel({ method: 'upi', app: 'phonepe', upiId: '' })).toBe('UPI · PhonePe');
		expect(paymentLabel({ method: 'upi', app: null, upiId: ' riya@okaxis ' })).toBe(
			'UPI · riya@okaxis'
		);
	});
	it('masks cards to the last four digits with the brand', () => {
		expect(paymentLabel({ method: 'card', card: GOOD_CARD })).toBe('Visa •••• 4242');
	});
	it('names the bank, or cash on delivery', () => {
		expect(paymentLabel({ method: 'netbanking', bankId: 'hdfc' })).toBe('Net banking · HDFC Bank');
		expect(paymentLabel({ method: 'cod' })).toBe('Cash on delivery');
	});
});
