import { z } from 'zod';

/*
 * Zod schemas for data that comes from outside our TypeScript code: the JSON
 * files and whatever is in localStorage (which the user, an old version of the
 * app or a browser extension could have changed). Parsing gives us real types
 * instead of `as` casts, and fails loudly if the data is wrong.
 */

const rupees = z.number().int().nonnegative();

export const SizeSchema = z.enum(['XS', 'S', 'M', 'L', 'XL', 'XXL', 'ONE']);

export const BodyTypeSchema = z.enum([
	'hourglass',
	'pear',
	'apple',
	'rectangle',
	'inverted-triangle'
]);

export const ProductSchema = z.object({
	id: z.string().min(1),
	brand: z.string().min(1),
	name: z.string().min(1),
	category: z.enum(['dresses', 'tops', 'bottoms', 'outerwear', 'accessories']),
	price: rupees,
	mrp: rupees,
	images: z.array(z.string()).min(1),
	imageAlt: z.string().min(1),
	colours: z.array(z.object({ id: z.string(), name: z.string(), hex: z.string() })).min(1),
	sizes: z.array(z.object({ size: SizeSchema, stock: z.number().int().nonnegative() })).min(1),
	bodyTypes: z.array(BodyTypeSchema).min(1),
	bestseller: z.boolean()
});

export const CouponSchema = z.object({
	code: z.string().min(1),
	title: z.string().min(1),
	description: z.string().min(1),
	type: z.enum(['flat', 'percent']),
	value: z.number().int().positive(),
	maxDiscount: rupees.optional(),
	minOrder: rupees,
	expiresAt: z.iso.datetime({ offset: true })
});

export const BagItemSchema = z.object({
	lineId: z.string(),
	productId: z.string(),
	colourId: z.string(),
	size: SizeSchema,
	qty: z.number().int().positive()
});

/** The shape saved under the cart's localStorage key. */
export const SavedCartSchema = z.object({
	items: z.array(BagItemSchema),
	appliedCode: z.string().nullable(),
	wishlist: z.array(z.string())
});
