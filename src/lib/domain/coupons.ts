import type { Coupon, CouponCheck, Rupees } from './types';

/** Shoppers type codes in any case and with stray spaces: " style15 " → "STYLE15". */
export function normaliseCode(raw: string): string {
	return raw.trim().toUpperCase();
}

export function findCoupon(coupons: Coupon[], rawCode: string): Coupon | undefined {
	const code = normaliseCode(rawCode);
	return coupons.find((coupon) => coupon.code === code);
}

export function isExpired(coupon: Coupon, now: Date): boolean {
	return now.getTime() > new Date(coupon.expiresAt).getTime();
}

/**
 * Can this coupon be used on a bag with this subtotal?
 * Checks run in a fixed order: unknown code, then expiry, then minimum order,
 * so an expired coupon says "expired" even when the bag is also too small.
 */
export function checkCoupon(coupon: Coupon | undefined, subtotal: Rupees, now: Date): CouponCheck {
	if (!coupon) return { ok: false, reason: 'NOT_FOUND' };
	if (isExpired(coupon, now)) return { ok: false, reason: 'EXPIRED' };
	if (subtotal < coupon.minOrder) {
		return { ok: false, reason: 'MIN_ORDER', shortBy: coupon.minOrder - subtotal };
	}
	return { ok: true };
}

/**
 * Rupees off for this coupon, ignoring eligibility (see discountFor).
 * Percent discounts are rounded to the nearest rupee with Math.round,
 * then capped by maxDiscount. Nothing ever exceeds the subtotal.
 */
export function couponDiscount(coupon: Coupon, subtotal: Rupees): Rupees {
	let discount: number;
	if (coupon.type === 'flat') {
		discount = coupon.value;
	} else {
		discount = Math.round((subtotal * coupon.value) / 100);
		if (coupon.maxDiscount !== undefined) {
			discount = Math.min(discount, coupon.maxDiscount);
		}
	}
	return Math.min(discount, subtotal);
}

/** The discount the shopper actually gets: 0 if the coupon cannot be used. */
export function discountFor(coupon: Coupon | undefined, subtotal: Rupees, now: Date): Rupees {
	if (!coupon) return 0;
	const check = checkCoupon(coupon, subtotal, now);
	return check.ok ? couponDiscount(coupon, subtotal) : 0;
}

export interface AvailableCoupon {
	coupon: Coupon;
	discount: Rupees;
}

export interface UnavailableCoupon {
	coupon: Coupon;
	check: Exclude<CouponCheck, { ok: true }>;
}

/** Splits coupons for the Coupons screen. Available ones are sorted by
 *  biggest discount first, so the best offer leads the hand. */
export function splitCoupons(
	coupons: Coupon[],
	subtotal: Rupees,
	now: Date
): { available: AvailableCoupon[]; unavailable: UnavailableCoupon[] } {
	const available: AvailableCoupon[] = [];
	const unavailable: UnavailableCoupon[] = [];

	for (const coupon of coupons) {
		const check = checkCoupon(coupon, subtotal, now);
		if (check.ok) {
			available.push({ coupon, discount: couponDiscount(coupon, subtotal) });
		} else {
			unavailable.push({ coupon, check });
		}
	}

	available.sort((a, b) => b.discount - a.discount);
	return { available, unavailable };
}

/** The usable coupon that saves the most, or null if none saves anything. */
export function bestOffer(coupons: Coupon[], subtotal: Rupees, now: Date): Coupon | null {
	const { available } = splitCoupons(coupons, subtotal, now);
	const best = available[0];
	return best && best.discount > 0 ? best.coupon : null;
}
