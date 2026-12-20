import { describe, expect, it } from 'vitest';
import type { Coupon } from '../domain/types';
import { appliedMessage, codeError, couponIndex, couponLabel, lockedReason } from './coupon-copy';

const BIG500: Coupon = {
	code: 'BIG500',
	title: 'Flat ₹500 off',
	description: 'For big orders',
	type: 'flat',
	value: 500,
	minOrder: 3000,
	expiresAt: '2027-12-31T23:59:59+05:30'
};

const FEST50: Coupon = {
	code: 'FEST50',
	title: '50% off, up to ₹1,000',
	description: 'Festive sale',
	type: 'percent',
	value: 50,
	maxDiscount: 1000,
	minOrder: 0,
	expiresAt: '2026-12-12T23:59:59+05:30'
};

describe('couponIndex', () => {
	it('shows rupees for flat and percent for percent coupons', () => {
		expect(couponIndex(BIG500)).toBe('₹500');
		expect(couponIndex(FEST50)).toBe('50%');
	});
});

describe('lockedReason', () => {
	it('says how much more to add', () => {
		expect(lockedReason(BIG500, { ok: false, reason: 'MIN_ORDER', shortBy: 240 })).toBe(
			'Add ₹240 more to unlock'
		);
	});

	it('says when it expired', () => {
		expect(lockedReason(FEST50, { ok: false, reason: 'EXPIRED' })).toBe('Expired on 12 Dec');
	});
});

describe('codeError (the copy from the design doc)', () => {
	it('asks for a code when empty', () => {
		expect(codeError('', undefined, { ok: false, reason: 'NOT_FOUND' })).toBe('Type a code first.');
	});

	it('names the unknown code', () => {
		expect(codeError('SUMMR', undefined, { ok: false, reason: 'NOT_FOUND' })).toBe(
			'We don’t have a coupon called SUMMR. Check the spelling?'
		);
	});

	it('gives the expiry date', () => {
		expect(codeError('FEST50', FEST50, { ok: false, reason: 'EXPIRED' })).toBe(
			'FEST50 expired on 12 Dec.'
		);
	});

	it('gives the minimum and the shortfall', () => {
		expect(codeError('BIG500', BIG500, { ok: false, reason: 'MIN_ORDER', shortBy: 652 })).toBe(
			'BIG500 needs an order of ₹3,000. Add ₹652 more.'
		);
	});

	it('is null when the code works', () => {
		expect(codeError('BIG500', BIG500, { ok: true })).toBeNull();
	});
});

describe('appliedMessage', () => {
	it('announces a first coupon', () => {
		expect(appliedMessage('STYLE15', 300, null)).toBe('STYLE15 applied · You saved ₹300');
	});

	it('announces a replacement', () => {
		expect(appliedMessage('FLAT200', 200, 'STYLE15')).toBe(
			'Replaced STYLE15 with FLAT200 · You saved ₹200'
		);
	});

	it('does not call re-applying the same code a replacement', () => {
		expect(appliedMessage('STYLE15', 300, 'STYLE15')).toBe('STYLE15 applied · You saved ₹300');
	});
});

describe('couponLabel', () => {
	it('reads out everything on the card face', () => {
		expect(couponLabel(BIG500, { ok: true })).toBe(
			'BIG500, Flat ₹500 off, minimum order ₹3,000, expires 31 Dec, available'
		);
		expect(couponLabel(FEST50, { ok: false, reason: 'EXPIRED' })).toBe(
			'FEST50, 50% off, up to ₹1,000, minimum order ₹0, expires 12 Dec, locked, expired on 12 Dec'
		);
	});
});
