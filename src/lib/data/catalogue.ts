import { z } from 'zod';
import type { Coupon, Product } from '../domain/types';
import { CouponSchema, ProductSchema } from '../utils/validators';
import rawCoupons from './coupons.json';
import rawProducts from './products.json';

/*
 * The catalogue, parsed once when the app loads. If someone breaks the JSON
 * (a typo in a category, a price as a string) this throws straight away,
 * including during the build, instead of showing a broken page later.
 *
 * The bag reads PRODUCTS directly so totals are always available. The listing
 * goes through mockApi.ts instead, to show the loading state.
 */
export const PRODUCTS: Product[] = z.array(ProductSchema).parse(rawProducts);
export const COUPONS: Coupon[] = z.array(CouponSchema).parse(rawCoupons);

export function findProduct(id: string): Product | undefined {
	return PRODUCTS.find((product) => product.id === id);
}
