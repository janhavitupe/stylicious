import { describe, expect, it } from 'vitest';
import {
	addToBag,
	changeVariant,
	itemCount,
	joinLines,
	lineIdOf,
	MAX_QTY_PER_LINE,
	maxQtyFor,
	removeLine,
	restoreLine,
	updateQty
} from './bag';
import type { BagItem, Product } from './types';

const SHIRT: Product = {
	id: 'shirt',
	brand: 'Loom & Lark',
	name: 'Linen Shirt',
	category: 'tops',
	price: 1299,
	mrp: 2499,
	images: ['/a.jpg'],
	imageAlt: 'Model wearing a linen shirt',
	colours: [
		{ id: 'sage', name: 'Sage', hex: '#9CAF88' },
		{ id: 'ecru', name: 'Ecru', hex: '#E8DFCC' }
	],
	sizes: [
		{ size: 'S', stock: 20 },
		{ size: 'M', stock: 3 },
		{ size: 'XL', stock: 0 }
	],
	bodyTypes: ['rectangle'],
	bestseller: false
};

const item = (colourId: string, size: 'S' | 'M' | 'XL', qty: number): BagItem => ({
	lineId: lineIdOf('shirt', colourId, size),
	productId: 'shirt',
	colourId,
	size,
	qty
});

describe('maxQtyFor', () => {
	it('is the per-line limit when stock is plentiful', () => {
		expect(maxQtyFor(SHIRT, 'S')).toBe(MAX_QTY_PER_LINE);
	});

	it('is the stock when stock is lower', () => {
		expect(maxQtyFor(SHIRT, 'M')).toBe(3);
	});

	it('is 0 for an out-of-stock or unknown size', () => {
		expect(maxQtyFor(SHIRT, 'XL')).toBe(0);
		expect(maxQtyFor(SHIRT, 'XXL')).toBe(0);
	});
});

describe('addToBag', () => {
	it('adds a new line', () => {
		const { items, capped } = addToBag([], SHIRT, 'sage', 'S', 1);
		expect(items).toEqual([item('sage', 'S', 1)]);
		expect(capped).toBe(false);
	});

	it('merges the same variant into one line', () => {
		const { items } = addToBag([item('sage', 'S', 2)], SHIRT, 'sage', 'S', 3);
		expect(items).toEqual([item('sage', 'S', 5)]);
	});

	it('keeps different colours or sizes as separate lines', () => {
		const { items } = addToBag([item('sage', 'S', 1)], SHIRT, 'ecru', 'S', 1);
		expect(items).toHaveLength(2);
	});

	it('caps at the stock and says so', () => {
		const { items, capped } = addToBag([item('sage', 'M', 2)], SHIRT, 'sage', 'M', 5);
		expect(items).toEqual([item('sage', 'M', 3)]);
		expect(capped).toBe(true);
	});

	it('refuses an out-of-stock size', () => {
		const before = [item('sage', 'S', 1)];
		const { items, capped } = addToBag(before, SHIRT, 'sage', 'XL', 1);
		expect(items).toBe(before);
		expect(capped).toBe(true);
	});

	it('does not change the array passed in', () => {
		const before = [item('sage', 'S', 1)];
		addToBag(before, SHIRT, 'sage', 'S', 1);
		expect(before).toEqual([item('sage', 'S', 1)]);
	});
});

describe('updateQty', () => {
	const items = [item('sage', 'S', 2)];
	const id = items[0].lineId;

	it('sets the quantity', () => {
		expect(updateQty(items, id, 4, 10)[0].qty).toBe(4);
	});

	it('never goes below 1 or above the max', () => {
		expect(updateQty(items, id, 0, 10)[0].qty).toBe(1);
		expect(updateQty(items, id, 11, 10)[0].qty).toBe(10);
	});
});

describe('removeLine and restoreLine', () => {
	const a = item('sage', 'S', 1);
	const b = item('ecru', 'S', 1);
	const c = item('sage', 'M', 1);

	it('removes, then restores to the same position', () => {
		const removed = removeLine([a, b, c], b.lineId);
		expect(removed).toEqual([a, c]);
		expect(restoreLine(removed, b, 1)).toEqual([a, b, c]);
	});

	it('does not restore a line that is already back', () => {
		expect(restoreLine([a, b], b, 1)).toEqual([a, b]);
	});
});

describe('changeVariant', () => {
	it('changes size in place, keeping position', () => {
		const items = [item('sage', 'S', 1), item('ecru', 'S', 1)];
		const result = changeVariant(items, items[0].lineId, SHIRT, 'sage', 'M');
		expect(result).toEqual([item('sage', 'M', 1), item('ecru', 'S', 1)]);
	});

	it('merges into an identical existing line', () => {
		const items = [item('sage', 'S', 2), item('ecru', 'S', 3)];
		const result = changeVariant(items, items[0].lineId, SHIRT, 'ecru', 'S');
		expect(result).toEqual([item('ecru', 'S', 5)]);
	});

	it('caps the merged quantity at the max', () => {
		const items = [item('sage', 'S', 2), item('sage', 'M', 2)];
		const result = changeVariant(items, items[0].lineId, SHIRT, 'sage', 'M');
		expect(result).toEqual([item('sage', 'M', 3)]);
	});

	it('trims quantity when the new size has less stock', () => {
		const items = [item('sage', 'S', 6)];
		expect(changeVariant(items, items[0].lineId, SHIRT, 'sage', 'M')).toEqual([
			item('sage', 'M', 3)
		]);
	});

	it('ignores an out-of-stock target or no real change', () => {
		const items = [item('sage', 'S', 1)];
		expect(changeVariant(items, items[0].lineId, SHIRT, 'sage', 'XL')).toBe(items);
		expect(changeVariant(items, items[0].lineId, SHIRT, 'sage', 'S')).toBe(items);
	});
});

describe('itemCount', () => {
	it('adds up quantities, 0 for an empty bag', () => {
		expect(itemCount([])).toBe(0);
		expect(itemCount([item('sage', 'S', 2), item('ecru', 'S', 3)])).toBe(5);
	});
});

describe('joinLines', () => {
	it('adds product, colour, prices and max qty', () => {
		const [line] = joinLines([item('ecru', 'M', 2)], [SHIRT]);
		expect(line.product).toBe(SHIRT);
		expect(line.colour.name).toBe('Ecru');
		expect(line.price).toBe(1299);
		expect(line.mrp).toBe(2499);
		expect(line.maxQty).toBe(3);
	});

	it('drops lines that no longer match the catalogue', () => {
		const stale: BagItem[] = [
			{ ...item('sage', 'S', 1), productId: 'gone' },
			item('purple', 'S', 1),
			item('sage', 'XL', 1)
		];
		expect(joinLines(stale, [SHIRT])).toEqual([]);
	});

	it('trims a saved quantity above the current stock', () => {
		const [line] = joinLines([item('sage', 'M', 8)], [SHIRT]);
		expect(line.qty).toBe(3);
	});
});
