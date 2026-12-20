import type { Coupon, Product } from '../domain/types';
import { COUPONS, PRODUCTS } from './catalogue';

/*
 * Pretend network calls. There is no backend: these wrap the local JSON with a
 * random 600–900 ms delay so the loading and error states are real and can be
 * seen and tested.
 */

const MIN_DELAY_MS = 600;
const MAX_DELAY_MS = 900;

function wait(ms: number): Promise<void> {
	return new Promise((resolve) => setTimeout(resolve, ms));
}

function randomDelay(): number {
	return MIN_DELAY_MS + Math.random() * (MAX_DELAY_MS - MIN_DELAY_MS);
}

export interface FetchOptions {
	/** Forces a failure, to show the "We couldn't load the collection" state. */
	fail?: boolean;
}

export async function fetchProducts(options: FetchOptions = {}): Promise<Product[]> {
	await wait(randomDelay());
	if (options.fail) {
		throw new Error('Mock network error while loading products');
	}
	// A copy, so sorting on a screen can never reorder the shared catalogue.
	return [...PRODUCTS];
}

export async function fetchCoupons(options: FetchOptions = {}): Promise<Coupon[]> {
	await wait(randomDelay());
	if (options.fail) {
		throw new Error('Mock network error while loading coupons');
	}
	return [...COUPONS];
}
