import type { Coupon, CouponCheck, Rupees } from '#lib/domain/types.ts';

/** One coupon as the Coupons screen shows it: the coupon plus its state for this bag. */
export interface CouponEntry {
	coupon: Coupon;
	check: CouponCheck;
	/** What it would save on the current bag (0 when locked). */
	discount: Rupees;
	best: boolean;
	applied: boolean;
}
