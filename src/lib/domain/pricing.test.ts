import { describe, expect, it } from 'vitest';
import { DELIVERY_FEE, discountPercent, priceBreakdown, subtotalOf } from './pricing';
import type { PricedLine } from './types';

const shirt: PricedLine = { price: 1299, mrp: 2499, qty: 1 };
const scarf: PricedLine = { price: 399, mrp: 599, qty: 2 };

describe('subtotalOf', () => {
	it('is 0 for an empty bag', () => {
		expect(subtotalOf([])).toBe(0);
	});

	it('sums price × qty', () => {
		expect(subtotalOf([shirt, scarf])).toBe(1299 + 399 * 2);
	});
});

describe('priceBreakdown', () => {
	it('is all zeros for an empty bag, with no delivery fee and no nudge', () => {
		expect(priceBreakdown([])).toEqual({
			totalMRP: 0,
			productDiscount: 0,
			subtotal: 0,
			couponDiscount: 0,
			afterCoupon: 0,
			deliveryFee: 0,
			amountPayable: 0,
			youSave: 0,
			freeDeliveryGap: 0
		});
	});

	it('works out every line for a normal bag', () => {
		const b = priceBreakdown([shirt, scarf], 200);
		expect(b.totalMRP).toBe(2499 + 599 * 2); // 3697
		expect(b.productDiscount).toBe(1200 + 200 * 2); // 1600
		expect(b.subtotal).toBe(2097);
		expect(b.subtotal).toBe(b.totalMRP - b.productDiscount);
		expect(b.couponDiscount).toBe(200);
		expect(b.afterCoupon).toBe(1897);
		expect(b.deliveryFee).toBe(0);
		expect(b.amountPayable).toBe(1897);
		expect(b.youSave).toBe(1800);
		expect(b.freeDeliveryGap).toBe(0);
	});

	it('charges delivery below ₹999 and reports the gap', () => {
		const b = priceBreakdown([{ price: 759, mrp: 999, qty: 1 }]);
		expect(b.deliveryFee).toBe(DELIVERY_FEE);
		expect(b.amountPayable).toBe(759 + 49);
		expect(b.freeDeliveryGap).toBe(240);
	});

	it('gives free delivery at exactly ₹999', () => {
		const b = priceBreakdown([{ price: 999, mrp: 1499, qty: 1 }]);
		expect(b.deliveryFee).toBe(0);
		expect(b.freeDeliveryGap).toBe(0);
		expect(b.amountPayable).toBe(999);
	});

	it('charges delivery at ₹998, ₹1 short', () => {
		const b = priceBreakdown([{ price: 998, mrp: 1499, qty: 1 }]);
		expect(b.deliveryFee).toBe(49);
		expect(b.freeDeliveryGap).toBe(1);
	});

	it('checks the free-delivery threshold after the coupon', () => {
		// ₹1,100 of items is free delivery on its own, but a ₹200 coupon takes it to ₹900.
		const b = priceBreakdown([{ price: 1100, mrp: 1500, qty: 1 }], 200);
		expect(b.afterCoupon).toBe(900);
		expect(b.deliveryFee).toBe(49);
		expect(b.amountPayable).toBe(949);
		expect(b.freeDeliveryGap).toBe(99);
	});

	it('never lets the coupon discount exceed the subtotal', () => {
		const b = priceBreakdown([{ price: 150, mrp: 300, qty: 1 }], 500);
		expect(b.couponDiscount).toBe(150);
		expect(b.afterCoupon).toBe(0);
		// The items are free, but delivery is still charged on a non-empty bag.
		expect(b.amountPayable).toBe(49);
	});

	it('treats a negative coupon discount as zero', () => {
		const b = priceBreakdown([shirt], -100);
		expect(b.couponDiscount).toBe(0);
		expect(b.afterCoupon).toBe(1299);
	});

	it('handles items sold at MRP (no product discount)', () => {
		const b = priceBreakdown([{ price: 1200, mrp: 1200, qty: 3 }]);
		expect(b.productDiscount).toBe(0);
		expect(b.subtotal).toBe(3600);
		expect(b.youSave).toBe(0);
	});

	it('only ever returns whole rupees', () => {
		const b = priceBreakdown([shirt, scarf, { price: 333, mrp: 777, qty: 7 }], 123);
		for (const value of Object.values(b)) {
			expect(Number.isInteger(value)).toBe(true);
		}
	});
});

describe('discountPercent', () => {
	it('rounds to a whole percent', () => {
		expect(discountPercent(2499, 1299)).toBe(48); // 48.02…
		expect(discountPercent(999, 749)).toBe(25); // 25.03…
	});

	it('is 0 when there is no discount or the MRP is invalid', () => {
		expect(discountPercent(1000, 1000)).toBe(0);
		expect(discountPercent(1000, 1200)).toBe(0);
		expect(discountPercent(0, 0)).toBe(0);
	});
});
