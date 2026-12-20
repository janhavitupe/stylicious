import type { BagItem, BagLine, Product, Size } from './types';

/*
 * Pure bag operations. Each function takes the current items and returns a
 * NEW array; nothing is changed in place. The Svelte state module just assigns
 * the result, which keeps these rules easy to test without a browser.
 */

/** Most of one variant a shopper can put in the bag, even if stock is higher. */
export const MAX_QTY_PER_LINE = 10;

export function lineIdOf(productId: string, colourId: string, size: Size): string {
	return `${productId}:${colourId}:${size}`;
}

/** The lower of the per-line limit and what is in stock for that size. */
export function maxQtyFor(product: Product, size: Size): number {
	const entry = product.sizes.find((s) => s.size === size);
	const stock = entry ? entry.stock : 0;
	return Math.min(MAX_QTY_PER_LINE, stock);
}

function clamp(value: number, min: number, max: number): number {
	return Math.min(Math.max(value, min), max);
}

export interface AddResult {
	items: BagItem[];
	/** True when the shopper asked for more than we allow, so we added less. */
	capped: boolean;
}

/** Adds a variant. If that exact variant is already in the bag, the quantities merge. */
export function addToBag(
	items: BagItem[],
	product: Product,
	colourId: string,
	size: Size,
	qty: number
): AddResult {
	const max = maxQtyFor(product, size);
	if (max === 0) return { items, capped: true };

	const lineId = lineIdOf(product.id, colourId, size);
	const existing = items.find((item) => item.lineId === lineId);
	const wanted = (existing ? existing.qty : 0) + qty;
	const finalQty = clamp(wanted, 1, max);
	const capped = wanted > max;

	if (existing) {
		return {
			items: items.map((item) => (item.lineId === lineId ? { ...item, qty: finalQty } : item)),
			capped
		};
	}

	const newItem: BagItem = { lineId, productId: product.id, colourId, size, qty: finalQty };
	return { items: [...items, newItem], capped };
}

/** Sets a line's quantity, kept between 1 and its max. Removing is a separate action. */
export function updateQty(
	items: BagItem[],
	lineId: string,
	qty: number,
	maxQty: number
): BagItem[] {
	return items.map((item) =>
		item.lineId === lineId ? { ...item, qty: clamp(qty, 1, maxQty) } : item
	);
}

export function removeLine(items: BagItem[], lineId: string): BagItem[] {
	return items.filter((item) => item.lineId !== lineId);
}

/** Puts a removed line back where it was, for the "Undo" toast. */
export function restoreLine(items: BagItem[], item: BagItem, index: number): BagItem[] {
	if (items.some((existing) => existing.lineId === item.lineId)) return items;
	const copy = [...items];
	copy.splice(clamp(index, 0, copy.length), 0, item);
	return copy;
}

/**
 * Changes the size or colour of a line. If the new variant is already in the
 * bag, the two lines merge into one (quantities added, capped at the max);
 * otherwise the line changes in place, keeping its position.
 */
export function changeVariant(
	items: BagItem[],
	lineId: string,
	product: Product,
	colourId: string,
	size: Size
): BagItem[] {
	const current = items.find((item) => item.lineId === lineId);
	if (!current) return items;

	const newLineId = lineIdOf(product.id, colourId, size);
	if (newLineId === lineId) return items;

	const max = maxQtyFor(product, size);
	if (max === 0) return items; // that variant is out of stock

	const target = items.find((item) => item.lineId === newLineId);
	if (target) {
		const mergedQty = Math.min(target.qty + current.qty, max);
		return items
			.filter((item) => item.lineId !== lineId)
			.map((item) => (item.lineId === newLineId ? { ...item, qty: mergedQty } : item));
	}

	return items.map((item) =>
		item.lineId === lineId
			? { ...item, lineId: newLineId, colourId, size, qty: Math.min(item.qty, max) }
			: item
	);
}

export function itemCount(items: BagItem[]): number {
	let count = 0;
	for (const item of items) count += item.qty;
	return count;
}

/**
 * Joins bag items with the catalogue. Lines whose product, colour or size no
 * longer exist (e.g. an old saved bag) are dropped instead of crashing.
 */
export function joinLines(items: BagItem[], products: Product[]): BagLine[] {
	const lines: BagLine[] = [];
	for (const item of items) {
		const product = products.find((p) => p.id === item.productId);
		if (!product) continue;
		const colour = product.colours.find((c) => c.id === item.colourId);
		if (!colour) continue;
		const maxQty = maxQtyFor(product, item.size);
		if (maxQty === 0) continue;

		lines.push({
			...item,
			qty: Math.min(item.qty, maxQty),
			product,
			colour,
			price: product.price,
			mrp: product.mrp,
			maxQty
		});
	}
	return lines;
}
