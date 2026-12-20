import type { Coupon, CouponCheck } from '../domain/types';
import { formatDayMonth, formatINR } from './format';

/*
 * Human copy for coupon states. The rules (coupons.ts) return typed reasons;
 * this turns them into the words on screen, so the wording lives in one place
 * and is unit-tested.
 */

type FailedCheck = Exclude<CouponCheck, { ok: true }>;

/** "15% off" / "₹200": the big corner index on a coupon card. */
export function couponIndex(coupon: Coupon): string {
	return coupon.type === 'percent' ? `${coupon.value}%` : formatINR(coupon.value);
}

/** Short reason printed on a locked card: "Add ₹240 more to unlock", "Expired on 12 Dec". */
export function lockedReason(coupon: Coupon, check: FailedCheck): string {
	switch (check.reason) {
		case 'MIN_ORDER':
			return `Add ${formatINR(check.shortBy)} more to unlock`;
		case 'EXPIRED':
			return `Expired on ${formatDayMonth(new Date(coupon.expiresAt))}`;
		case 'NOT_FOUND':
			return 'Not available';
	}
}

/**
 * Error for a typed code, saying what went wrong and how to fix it.
 * `typed` is already normalised (trimmed, upper case).
 */
export function codeError(
	typed: string,
	coupon: Coupon | undefined,
	check: CouponCheck
): string | null {
	if (typed === '') return 'Type a code first.';
	if (check.ok) return null;
	switch (check.reason) {
		case 'NOT_FOUND':
			return `We don’t have a coupon called ${typed}. Check the spelling?`;
		case 'EXPIRED':
			return coupon
				? `${typed} expired on ${formatDayMonth(new Date(coupon.expiresAt))}.`
				: `${typed} has expired.`;
		case 'MIN_ORDER':
			return coupon
				? `${typed} needs an order of ${formatINR(coupon.minOrder)}. Add ${formatINR(check.shortBy)} more.`
				: `Add ${formatINR(check.shortBy)} more to use ${typed}.`;
	}
}

/** Toast after applying: "STYLE15 applied · You saved ₹300", or "Replaced STYLE15 with FLAT200". */
export function appliedMessage(code: string, saved: number, previous: string | null): string {
	if (previous && previous !== code)
		return `Replaced ${previous} with ${code} · You saved ${formatINR(saved)}`;
	return `${code} applied · You saved ${formatINR(saved)}`;
}

/** Full label for a coupon card button, so screen readers hear everything on its face. */
export function couponLabel(coupon: Coupon, check: CouponCheck): string {
	let status = 'available';
	if (!check.ok) {
		const reason = lockedReason(coupon, check);
		// Lower-case only the first letter: "Expired on 12 Dec" → "expired on 12 Dec".
		status = `locked, ${reason.charAt(0).toLowerCase()}${reason.slice(1)}`;
	}
	return `${coupon.code}, ${coupon.title}, minimum order ${formatINR(coupon.minOrder)}, expires ${formatDayMonth(new Date(coupon.expiresAt))}, ${status}`;
}
