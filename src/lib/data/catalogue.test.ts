import { describe, expect, it } from 'vitest';
import { checkCoupon } from '../domain/coupons';
import { COUPONS, PRODUCTS } from './catalogue';

// Guards the brief's data requirements, so an edit to the JSON cannot quietly break them.
const NOW = new Date('2026-12-20T12:00:00+05:30');

describe('products.json', () => {
	it('has at least 12 products with unique ids', () => {
		expect(PRODUCTS.length).toBeGreaterThanOrEqual(12);
		expect(new Set(PRODUCTS.map((p) => p.id)).size).toBe(PRODUCTS.length);
	});

	it('never sells above MRP', () => {
		for (const p of PRODUCTS) {
			expect(p.price, p.id).toBeLessThanOrEqual(p.mrp);
		}
	});

	it('has at least one size in stock for every product', () => {
		for (const p of PRODUCTS) {
			expect(
				p.sizes.some((s) => s.stock > 0),
				p.id
			).toBe(true);
		}
	});

	it('covers every category and has bestsellers for the shelf', () => {
		const categories = new Set(PRODUCTS.map((p) => p.category));
		expect(categories.size).toBe(5);
		expect(PRODUCTS.filter((p) => p.bestseller).length).toBeGreaterThanOrEqual(4);
	});
});

describe('body types', () => {
	it('gives every shape at least 3 clothing items, not just accessories', () => {
		const shapes = ['hourglass', 'pear', 'apple', 'rectangle', 'inverted-triangle'] as const;
		for (const shape of shapes) {
			const clothes = PRODUCTS.filter(
				(p) => p.category !== 'accessories' && p.bodyTypes.includes(shape)
			);
			expect(clothes.length, shape).toBeGreaterThanOrEqual(3);
		}
	});
});

describe('coupons.json', () => {
	it('has at least 5 coupons with unique codes', () => {
		expect(COUPONS.length).toBeGreaterThanOrEqual(5);
		expect(new Set(COUPONS.map((c) => c.code)).size).toBe(COUPONS.length);
	});

	it('includes a flat, a capped percent, an expired and a high-minimum coupon', () => {
		expect(COUPONS.some((c) => c.type === 'flat')).toBe(true);
		expect(COUPONS.some((c) => c.type === 'percent' && c.maxDiscount !== undefined)).toBe(true);
		expect(COUPONS.some((c) => checkCoupon(c, 100_000, NOW).ok === false)).toBe(true);
		expect(COUPONS.some((c) => c.minOrder >= 3000)).toBe(true);
	});

	it('uses upper-case codes, so normalised input can match them', () => {
		for (const c of COUPONS) {
			expect(c.code).toBe(c.code.toUpperCase());
		}
	});
});
