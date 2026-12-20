import type { PriceBreakdown, PricedLine, Rupees } from './types';

export const FREE_DELIVERY_THRESHOLD: Rupees = 999;
export const DELIVERY_FEE: Rupees = 49;

/** Σ price × qty: what the items cost before any coupon. */
export function subtotalOf(lines: PricedLine[]): Rupees {
	let total = 0;
	for (const line of lines) {
		total += line.price * line.qty;
	}
	return total;
}

/**
 * The one price breakdown used on Bag, Coupons, Checkout and Success.
 *
 * `couponDiscount` is worked out by coupons.ts and passed in, so this file
 * does not need to know about coupon rules.
 *
 * Decision: the free-delivery threshold is checked on the amount AFTER the
 * coupon. A coupon that takes the order below ₹999 brings the fee back, so we
 * never give both a big discount and free shipping on a small order.
 */
export function priceBreakdown(lines: PricedLine[], couponDiscount: Rupees = 0): PriceBreakdown {
	let totalMRP = 0;
	let productDiscount = 0;
	for (const line of lines) {
		totalMRP += line.mrp * line.qty;
		productDiscount += (line.mrp - line.price) * line.qty;
	}

	const subtotal = totalMRP - productDiscount;

	// Safety net: a discount can never be negative or bigger than the subtotal.
	const safeCouponDiscount = Math.min(Math.max(couponDiscount, 0), subtotal);
	const afterCoupon = subtotal - safeCouponDiscount;

	// An empty bag has nothing to deliver, so no fee and no nudge.
	const isEmpty = lines.length === 0;
	const deliveryFee = isEmpty || afterCoupon >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
	const freeDeliveryGap = isEmpty ? 0 : Math.max(0, FREE_DELIVERY_THRESHOLD - afterCoupon);

	return {
		totalMRP,
		productDiscount,
		subtotal,
		couponDiscount: safeCouponDiscount,
		afterCoupon,
		deliveryFee,
		amountPayable: afterCoupon + deliveryFee,
		youSave: productDiscount + safeCouponDiscount,
		freeDeliveryGap
	};
}

/** Whole-number discount percentage for a product card, e.g. 2499 → 1299 is 48%. */
export function discountPercent(mrp: Rupees, price: Rupees): number {
	if (mrp <= 0 || price >= mrp) return 0;
	return Math.round(((mrp - price) / mrp) * 100);
}
