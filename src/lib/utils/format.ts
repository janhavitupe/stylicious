import type { Rupees } from '../domain/types';

/*
 * Formatters are created once and reused: building an Intl formatter is slow
 * compared with calling one.
 *
 * Dates use the Asia/Kolkata time zone on purpose. This is an Indian store, so
 * a receipt should show Indian time on every device and in every test run.
 */
const TIME_ZONE = 'Asia/Kolkata';

const inr = new Intl.NumberFormat('en-IN', {
	style: 'currency',
	currency: 'INR',
	maximumFractionDigits: 0
});

const dateTime = new Intl.DateTimeFormat('en-IN', {
	day: 'numeric',
	month: 'short',
	year: 'numeric',
	hour: 'numeric',
	minute: '2-digit',
	hour12: true,
	timeZone: TIME_ZONE
});

const dayMonth = new Intl.DateTimeFormat('en-IN', {
	day: 'numeric',
	month: 'short',
	timeZone: TIME_ZONE
});

const weekdayDayMonth = new Intl.DateTimeFormat('en-IN', {
	weekday: 'short',
	day: 'numeric',
	month: 'short',
	timeZone: TIME_ZONE
});

/** 1299 → "₹1,299", 1249900 → "₹12,49,900" (Indian lakh grouping). */
export function formatINR(amount: Rupees): string {
	return inr.format(amount);
}

/** "20 Dec 2026, 12:41 am" */
export function formatDateTime(date: Date): string {
	return dateTime.format(date);
}

/** "12 Dec": coupon expiry. */
export function formatDayMonth(date: Date): string {
	return dayMonth.format(date);
}

/** "Thu, 24 Dec": estimated delivery. */
export function formatDeliveryDate(date: Date): string {
	return weekdayDayMonth.format(date);
}
