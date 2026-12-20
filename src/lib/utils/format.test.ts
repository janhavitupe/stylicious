import { describe, expect, it } from 'vitest';
import { formatDateTime, formatDayMonth, formatDeliveryDate, formatINR } from './format';

describe('formatINR', () => {
	it('uses the rupee sign and Indian grouping', () => {
		expect(formatINR(1299)).toBe('₹1,299');
		expect(formatINR(12499)).toBe('₹12,499');
		expect(formatINR(1249900)).toBe('₹12,49,900');
	});

	it('shows no decimals', () => {
		expect(formatINR(0)).toBe('₹0');
		expect(formatINR(49)).toBe('₹49');
	});
});

describe('date formatting (always India time)', () => {
	// 19 Dec 2026, 19:11 UTC = 20 Dec 2026, 12:41 am in India.
	const ORDER_TIME = new Date('2026-12-19T19:11:00Z');

	it('formats a receipt date and time', () => {
		expect(formatDateTime(ORDER_TIME)).toBe('20 Dec 2026, 12:41 am');
	});

	it('formats a coupon expiry as day and month', () => {
		expect(formatDayMonth(new Date('2026-12-12T23:59:59+05:30'))).toBe('12 Dec');
	});

	it('formats a delivery date with the weekday', () => {
		expect(formatDeliveryDate(new Date('2026-12-24T12:00:00+05:30'))).toBe('Thu, 24 Dec');
	});
});
