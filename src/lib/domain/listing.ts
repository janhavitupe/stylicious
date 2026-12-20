import { discountPercent } from './pricing';
import type { BodyType, Category, Product, Rupees } from './types';

/*
 * Filtering and sorting for the product listing. Pure functions: the listing
 * page keeps the chosen filters in $state and derives the visible products
 * from these.
 */

export type SortKey = 'featured' | 'price-asc' | 'price-desc' | 'discount';

export const SORT_LABELS: Record<SortKey, string> = {
	featured: 'Featured',
	'price-asc': 'Price: low to high',
	'price-desc': 'Price: high to low',
	discount: 'Biggest discount'
};

export const CATEGORY_LABELS: Record<Category, string> = {
	dresses: 'Dresses',
	tops: 'Tops',
	bottoms: 'Bottoms',
	outerwear: 'Outerwear',
	accessories: 'Accessories'
};

export const BODY_TYPE_LABELS: Record<BodyType, string> = {
	hourglass: 'Hourglass',
	pear: 'Pear',
	apple: 'Apple',
	rectangle: 'Rectangle',
	'inverted-triangle': 'Inverted triangle'
};

export type PriceBand = 'under-1000' | '1000-2500' | 'over-2500';

/** Inclusive min, exclusive max, in rupees. */
export const PRICE_BANDS: Record<PriceBand, { label: string; min: Rupees; max: Rupees }> = {
	'under-1000': { label: 'Under ₹1,000', min: 0, max: 1000 },
	'1000-2500': { label: '₹1,000 – ₹2,500', min: 1000, max: 2500 },
	'over-2500': { label: 'Over ₹2,500', min: 2500, max: Infinity }
};

export interface ListingFilters {
	/** Empty means "all categories". Several can be on at once (OR). */
	categories: Category[];
	/** One shape at a time: "show me what flatters a pear shape". */
	bodyType: BodyType | null;
	priceBand: PriceBand | null;
	query: string;
	/** Only pieces saved to the wishlist (the header heart turns this on). */
	saved: boolean;
}

export const NO_FILTERS: ListingFilters = {
	categories: [],
	bodyType: null,
	priceBand: null,
	query: '',
	saved: false
};

export function hasActiveFilters(filters: ListingFilters): boolean {
	return (
		filters.categories.length > 0 ||
		filters.bodyType !== null ||
		filters.priceBand !== null ||
		filters.query.trim() !== '' ||
		filters.saved
	);
}

/**
 * Different filter types combine with AND: a pear-shape dress under ₹2,500.
 * `wishlist` holds the saved product ids, used when `filters.saved` is on.
 */
export function filterProducts(
	products: Product[],
	filters: ListingFilters,
	wishlist: readonly string[] = []
): Product[] {
	const query = filters.query.trim().toLowerCase();
	const band = filters.priceBand ? PRICE_BANDS[filters.priceBand] : null;

	return products.filter((product) => {
		if (filters.saved && !wishlist.includes(product.id)) return false;
		if (filters.categories.length > 0 && !filters.categories.includes(product.category)) {
			return false;
		}
		if (filters.bodyType && !product.bodyTypes.includes(filters.bodyType)) {
			return false;
		}
		if (band && (product.price < band.min || product.price >= band.max)) {
			return false;
		}
		if (query) {
			const haystack = `${product.name} ${product.brand} ${product.category}`.toLowerCase();
			if (!haystack.includes(query)) return false;
		}
		return true;
	});
}

/**
 * Returns a sorted copy. Array.prototype.sort is stable, so products that tie
 * (same price) keep their catalogue order and the grid does not shuffle.
 */
export function sortProducts(products: Product[], sort: SortKey): Product[] {
	const copy = [...products];
	switch (sort) {
		case 'featured':
			return copy;
		case 'price-asc':
			return copy.sort((a, b) => a.price - b.price);
		case 'price-desc':
			return copy.sort((a, b) => b.price - a.price);
		case 'discount':
			return copy.sort((a, b) => discountPercent(b.mrp, b.price) - discountPercent(a.mrp, a.price));
	}
}
