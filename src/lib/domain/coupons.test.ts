import { describe, expect, it } from 'vitest';
import {
	bestOffer,
	checkCoupon,
	couponDiscount,
	discountFor,
	findCoupon,
	isExpired,
	normaliseCode,
	splitCoupons
} from './coupons';
import type { Coupon } from './types';

const NOW = new Date('2026-12-20T12:00:00+05:30');

const FLAT200: Coupon = {
	code: 'FLAT200',
	title: '₹200 off',
	description: 'Flat ₹200 off',
	type: 'flat',
	value: 200,
	minOrder: 999,
	expiresAt: '2027-12-31T23:59:59+05:30'
};

const STYLE15: Coupon = {
	code: 'STYLE15',
	title: '15% off, up to ₹300',
	description: '15% off with a cap',
	type: 'percent',
	value: 15,
	maxDiscount: 300,
	minOrder: 999,
	expiresAt: '2027-12-31T23:59:59+05:30'
};

const FEST50: Coupon = {
	code: 'FEST50',
	title: '50% off',
	description: 'Festive sale, now over',
	type: 'percent',
	value: 50,
	minOrder: 0,
	expiresAt: '2026-12-12T23:59:59+05:30'
};

const BIG500: Coupon = {
	code: 'BIG500',
	title: '₹500 off',
	description: 'For big orders',
	type: 'flat',
	value: 500,
	minOrder: 3000,
	expiresAt: '2027-12-31T23:59:59+05:30'
};

const ALL = [FLAT200, STYLE15, FEST50, BIG500];

describe('normaliseCode and findCoupon', () => {
	it('trims and uppercases', () => {
		expect(normaliseCode('  style15 ')).toBe('STYLE15');
	});

	it('finds a coupon whatever the case', () => {
		expect(findCoupon(ALL, ' flat200')).toBe(FLAT200);
	});

	it('returns undefined for an unknown or empty code', () => {
		expect(findCoupon(ALL, 'SUMMR')).toBeUndefined();
		expect(findCoupon(ALL, '   ')).toBeUndefined();
	});
});

describe('isExpired', () => {
	it('is false up to and including the expiry moment, true after', () => {
		const expiry = new Date(FEST50.expiresAt);
		expect(isExpired(FEST50, expiry)).toBe(false);
		expect(isExpired(FEST50, new Date(expiry.getTime() + 1000))).toBe(true);
	});
});

describe('checkCoupon', () => {
	it('is NOT_FOUND for a missing coupon', () => {
		expect(checkCoupon(undefined, 2000, NOW)).toEqual({ ok: false, reason: 'NOT_FOUND' });
	});

	it('is EXPIRED for an expired coupon', () => {
		expect(checkCoupon(FEST50, 2000, NOW)).toEqual({ ok: false, reason: 'EXPIRED' });
	});

	it('reports expiry before the minimum order', () => {
		const expiredAndBig = { ...BIG500, expiresAt: FEST50.expiresAt };
		expect(checkCoupon(expiredAndBig, 100, NOW)).toEqual({ ok: false, reason: 'EXPIRED' });
	});

	it('is MIN_ORDER with the exact shortfall when ₹1 short', () => {
		expect(checkCoupon(BIG500, 2999, NOW)).toEqual({
			ok: false,
			reason: 'MIN_ORDER',
			shortBy: 1
		});
	});

	it('is ok at exactly the minimum order', () => {
		expect(checkCoupon(BIG500, 3000, NOW)).toEqual({ ok: true });
	});
});

describe('couponDiscount', () => {
	it('takes a flat amount off', () => {
		expect(couponDiscount(FLAT200, 1500)).toBe(200);
	});

	it('takes a percentage off, rounded to the rupee', () => {
		// 15% of 1,299 = 194.85 → 195
		expect(couponDiscount(STYLE15, 1299)).toBe(195);
	});

	it('stops a percent discount at its cap', () => {
		// 15% of 2,000 = 300, exactly the cap
		expect(couponDiscount(STYLE15, 2000)).toBe(300);
		// 15% of 4,000 = 600, capped to 300
		expect(couponDiscount(STYLE15, 4000)).toBe(300);
	});

	it('never exceeds the subtotal', () => {
		expect(couponDiscount(FLAT200, 150)).toBe(150);
	});
});

describe('discountFor', () => {
	it('is 0 when there is no coupon or it is not eligible', () => {
		expect(discountFor(undefined, 2000, NOW)).toBe(0);
		expect(discountFor(FEST50, 2000, NOW)).toBe(0);
		expect(discountFor(BIG500, 2999, NOW)).toBe(0);
	});

	it('is the coupon discount when eligible', () => {
		expect(discountFor(BIG500, 3000, NOW)).toBe(500);
	});
});

describe('splitCoupons', () => {
	it('puts usable coupons in available, best first, with reasons for the rest', () => {
		const { available, unavailable } = splitCoupons(ALL, 1500, NOW);

		// STYLE15 on 1,500 = 225, FLAT200 = 200
		expect(available.map((a) => [a.coupon.code, a.discount])).toEqual([
			['STYLE15', 225],
			['FLAT200', 200]
		]);
		expect(unavailable).toEqual([
			{ coupon: FEST50, check: { ok: false, reason: 'EXPIRED' } },
			{ coupon: BIG500, check: { ok: false, reason: 'MIN_ORDER', shortBy: 1500 } }
		]);
	});

	it('puts everything in unavailable for an empty bag', () => {
		const { available, unavailable } = splitCoupons(ALL, 0, NOW);
		expect(available).toEqual([]);
		expect(unavailable).toHaveLength(4);
	});
});

describe('bestOffer', () => {
	it('picks the eligible coupon with the biggest discount', () => {
		expect(bestOffer(ALL, 1100, NOW)).toBe(FLAT200); // 200 beats 15% = 165
		expect(bestOffer(ALL, 2000, NOW)).toBe(STYLE15); // 300 beats 200
		expect(bestOffer(ALL, 3000, NOW)).toBe(BIG500); // 500 beats 300
	});

	it('is null when nothing is eligible', () => {
		expect(bestOffer(ALL, 500, NOW)).toBeNull();
		expect(bestOffer([], 5000, NOW)).toBeNull();
	});
});
