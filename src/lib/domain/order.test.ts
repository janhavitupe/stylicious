import { describe, expect, it } from 'vitest';
import { PRODUCTS } from '../data/catalogue';
import { joinLines } from './bag';
import { buildOrder, makeOrderId } from './order';
import { priceBreakdown } from './pricing';
import type { Address } from './types';

const ADDRESS: Address = {
	id: 'a1',
	label: 'home',
	name: 'Riya Sharma',
	mobile: '9876543210',
	pin: '411001',
	line1: 'Flat 12B',
	line2: 'Koregaon Park',
	city: 'Pune',
	state: 'Maharashtra'
};

describe('makeOrderId', () => {
	it('is QK- and 6 upper-case hex characters', () => {
		expect(makeOrderId()).toMatch(/^QK-[0-9A-F]{6}$/);
	});
	it('uses the random source it is given', () => {
		expect(makeOrderId(() => 0)).toBe('QK-000000');
		expect(makeOrderId(() => 0.999)).toBe('QK-FFFFFF');
	});
});

describe('buildOrder', () => {
	const product = PRODUCTS[0];
	const lines = joinLines(
		[
			{
				lineId: 'x',
				productId: product.id,
				colourId: product.colours[0].id,
				size: product.sizes[0].size,
				qty: 2
			}
		],
		PRODUCTS
	);
	const breakdown = priceBreakdown(lines, 0);
	// Saturday 19 Dec 2026, noon in India.
	const now = new Date('2026-12-19T06:30:00Z');
	const order = buildOrder({
		lines,
		breakdown,
		couponCode: null,
		paymentLabel: 'Visa •••• 4242',
		address: ADDRESS,
		now,
		random: () => 0.5
	});

	it('copies the lines with names and prices, not references to the catalogue', () => {
		expect(order.lines).toEqual([
			expect.objectContaining({ name: product.name, qty: 2, price: product.price })
		]);
	});
	it('keeps an independent copy of the breakdown and address', () => {
		expect(order.breakdown).toEqual(breakdown);
		expect(order.breakdown).not.toBe(breakdown);
		expect(order.address).not.toBe(ADDRESS);
	});
	it('records the time and an estimated delivery date after it', () => {
		expect(order.placedAt).toBe(now.toISOString());
		expect(new Date(order.deliveryBy).getTime()).toBeGreaterThan(now.getTime());
		expect(order.id).toBe('QK-888888');
	});
});
