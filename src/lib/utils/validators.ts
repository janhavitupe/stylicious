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

export const AddressSchema = z.object({
	id: z.string().min(1),
	label: z.enum(['home', 'work']),
	name: z.string().min(1),
	mobile: z.string().regex(/^\d{10}$/),
	pin: z.string().regex(/^\d{6}$/),
	line1: z.string().min(1),
	line2: z.string().min(1),
	city: z.string().min(1),
	state: z.string().min(1)
});

/**
 * What checkout remembers between visits: addresses and the last method that
 * paid successfully. Card numbers, CVVs and UPI IDs are never saved.
 */
export const SavedCheckoutSchema = z.object({
	addresses: z.array(AddressSchema),
	selectedAddressId: z.string().nullable(),
	lastMethod: z.enum(['upi', 'card', 'netbanking', 'cod']).nullable()
});

const PriceBreakdownSchema = z.object({
	totalMRP: rupees,
	productDiscount: rupees,
	subtotal: rupees,
	couponDiscount: rupees,
	afterCoupon: rupees,
	deliveryFee: rupees,
	amountPayable: rupees,
	youSave: rupees,
	freeDeliveryGap: rupees
});

/** The last placed order, so a refresh of the Success page still shows the receipt. */
export const OrderSchema = z.object({
	id: z.string().regex(/^QK-[0-9A-F]{6}$/),
	placedAt: z.iso.datetime(),
	lines: z
		.array(
			z.object({
				productId: z.string(),
				brand: z.string(),
				name: z.string(),
				colour: z.string(),
				size: SizeSchema,
				qty: z.number().int().positive(),
				price: rupees,
				image: z.string(),
				imageAlt: z.string()
			})
		)
		.min(1),
	breakdown: PriceBreakdownSchema,
	couponCode: z.string().nullable(),
	paymentLabel: z.string().min(1),
	address: AddressSchema,
	deliveryBy: z.iso.datetime()
});
