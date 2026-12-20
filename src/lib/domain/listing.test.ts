import { describe, expect, it } from 'vitest';
import { filterProducts, hasActiveFilters, NO_FILTERS, sortProducts } from './listing';
import type { Product } from './types';

function product(overrides: Partial<Product> & Pick<Product, 'id'>): Product {
	return {
		brand: 'Brand',
		name: overrides.id,
		category: 'tops',
		price: 1000,
		mrp: 2000,
		images: ['/a.jpg'],
		imageAlt: 'alt',
		colours: [{ id: 'c', name: 'C', hex: '#000' }],
		sizes: [{ size: 'M', stock: 5 }],
		bodyTypes: ['rectangle'],
		bestseller: false,
		...overrides
	};
}

const tee = product({
	id: 'tee',
	category: 'tops',
	price: 699,
	mrp: 999,
	bodyTypes: ['rectangle', 'pear']
});
const dress = product({
	id: 'wrap-dress',
	name: 'Coral Wrap Dress',
	category: 'dresses',
	price: 2199,
	mrp: 3999,
	bodyTypes: ['hourglass', 'pear']
});
const coat = product({
	id: 'coat',
	category: 'outerwear',
	price: 5499,
	mrp: 8999,
	bodyTypes: ['hourglass']
});
const tote = product({
	id: 'tote',
	brand: 'Loom & Lark',
	category: 'accessories',
	price: 599,
	mrp: 599,
	bodyTypes: ['hourglass', 'pear', 'apple', 'rectangle', 'inverted-triangle']
});
const ALL = [tee, dress, coat, tote];

const ids = (list: Product[]) => list.map((p) => p.id);

describe('filterProducts', () => {
	it('returns everything with no filters', () => {
		expect(filterProducts(ALL, NO_FILTERS)).toEqual(ALL);
	});

	it('shows only saved pieces when "saved" is on', () => {
		const saved = { ...NO_FILTERS, saved: true };
		expect(ids(filterProducts(ALL, saved, ['coat', 'tee']))).toEqual(['tee', 'coat']);
		expect(filterProducts(ALL, saved, [])).toEqual([]);
	});

	it('ignores the wishlist when "saved" is off', () => {
		expect(filterProducts(ALL, NO_FILTERS, ['coat'])).toEqual(ALL);
	});

	it('filters by one or more categories', () => {
		expect(ids(filterProducts(ALL, { ...NO_FILTERS, categories: ['dresses'] }))).toEqual([
			'wrap-dress'
		]);
		expect(ids(filterProducts(ALL, { ...NO_FILTERS, categories: ['tops', 'outerwear'] }))).toEqual([
			'tee',
			'coat'
		]);
	});

	it('filters by body type, keeping accessories that suit every shape', () => {
		expect(ids(filterProducts(ALL, { ...NO_FILTERS, bodyType: 'pear' }))).toEqual([
			'tee',
			'wrap-dress',
			'tote'
		]);
		expect(ids(filterProducts(ALL, { ...NO_FILTERS, bodyType: 'apple' }))).toEqual(['tote']);
	});

	it('filters by price band, with the lower edge inclusive', () => {
		const edge = product({ id: 'edge', price: 1000 });
		expect(ids(filterProducts([edge, tee], { ...NO_FILTERS, priceBand: '1000-2500' }))).toEqual([
			'edge'
		]);
		expect(ids(filterProducts(ALL, { ...NO_FILTERS, priceBand: 'over-2500' }))).toEqual(['coat']);
	});

	it('searches name, brand and category, ignoring case and spaces', () => {
		expect(ids(filterProducts(ALL, { ...NO_FILTERS, query: '  WRAP ' }))).toEqual(['wrap-dress']);
		expect(ids(filterProducts(ALL, { ...NO_FILTERS, query: 'lark' }))).toEqual(['tote']);
		expect(ids(filterProducts(ALL, { ...NO_FILTERS, query: 'outerwear' }))).toEqual(['coat']);
	});

	it('combines different filters with AND', () => {
		const result = filterProducts(ALL, {
			...NO_FILTERS,
			bodyType: 'hourglass',
			priceBand: '1000-2500'
		});
		expect(ids(result)).toEqual(['wrap-dress']);
	});

	it('can return nothing, for the empty state', () => {
		expect(filterProducts(ALL, { ...NO_FILTERS, query: 'spacesuit' })).toEqual([]);
	});
});

describe('sortProducts', () => {
	it('keeps catalogue order for featured', () => {
		expect(ids(sortProducts(ALL, 'featured'))).toEqual(['tee', 'wrap-dress', 'coat', 'tote']);
	});

	it('sorts by price both ways', () => {
		expect(ids(sortProducts(ALL, 'price-asc'))).toEqual(['tote', 'tee', 'wrap-dress', 'coat']);
		expect(ids(sortProducts(ALL, 'price-desc'))).toEqual(['coat', 'wrap-dress', 'tee', 'tote']);
	});

	it('sorts by biggest discount, items at MRP last', () => {
		// dress 45%, coat 39%, tee 30%, tote 0%
		expect(ids(sortProducts(ALL, 'discount'))).toEqual(['wrap-dress', 'coat', 'tee', 'tote']);
	});

	it('does not reorder the array passed in', () => {
		const input = [...ALL];
		sortProducts(input, 'price-asc');
		expect(ids(input)).toEqual(ids(ALL));
	});
});

describe('hasActiveFilters', () => {
	it('counts the saved-only filter as active', () => {
		expect(hasActiveFilters({ ...NO_FILTERS, saved: true })).toBe(true);
	});

	it('is false for no filters or a blank search, true otherwise', () => {
		expect(hasActiveFilters(NO_FILTERS)).toBe(false);
		expect(hasActiveFilters({ ...NO_FILTERS, query: '   ' })).toBe(false);
		expect(hasActiveFilters({ ...NO_FILTERS, bodyType: 'apple' })).toBe(true);
	});
});
