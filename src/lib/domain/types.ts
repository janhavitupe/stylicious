/*
 * Shared domain types. Pure TypeScript: nothing in src/lib/domain imports Svelte,
 * so every rule can be unit-tested without a browser.
 */

/**
 * Money is always a whole number of rupees. We never use floats for money,
 * so 0.1 + 0.2 style rounding errors cannot creep into totals.
 */
export type Rupees = number;

// ---------- Catalogue ----------

export type Category = 'dresses' | 'tops' | 'bottoms' | 'outerwear' | 'accessories';

/**
 * Body shapes a piece is cut to flatter, for the "Flatters my shape" filter.
 * These are the five shapes most fashion guides use; a product lists every
 * shape it suits, and accessories list all five.
 */
export type BodyType = 'hourglass' | 'pear' | 'apple' | 'rectangle' | 'inverted-triangle';

export type Size = 'XS' | 'S' | 'M' | 'L' | 'XL' | 'XXL' | 'ONE';

export interface Colour {
	id: string;
	name: string;
	hex: string;
}

export interface SizeStock {
	size: Size;
	/** 0 means out of stock: the size chip is shown struck and disabled. */
	stock: number;
}

export interface Product {
	id: string;
	brand: string;
	name: string;
	category: Category;
	price: Rupees;
	mrp: Rupees;
	/** First image is the main one; a second one is used for the hover swap. */
	images: string[];
	imageAlt: string;
	colours: Colour[];
	sizes: SizeStock[];
	bodyTypes: BodyType[];
	bestseller: boolean;
}

// ---------- Bag ----------

/**
 * What the bag stores (and what is saved to localStorage): only ids and qty.
 * Prices are looked up from the catalogue every time, so a saved bag can never
 * show an out-of-date price.
 */
export interface BagItem {
	/** productId:colourId:size, so the same variant always maps to one line. */
	lineId: string;
	productId: string;
	colourId: string;
	size: Size;
	qty: number;
}

/** A bag item joined with its product: everything a bag row needs to render. */
export interface BagLine extends BagItem {
	product: Product;
	colour: Colour;
	price: Rupees;
	mrp: Rupees;
	maxQty: number;
}

// ---------- Pricing ----------

/** The minimum a bag line needs for price maths. */
export interface PricedLine {
	price: Rupees;
	mrp: Rupees;
	qty: number;
}

export interface PriceBreakdown {
	totalMRP: Rupees;
	productDiscount: Rupees;
	subtotal: Rupees;
	couponDiscount: Rupees;
	afterCoupon: Rupees;
	deliveryFee: Rupees;
	amountPayable: Rupees;
	youSave: Rupees;
	freeDeliveryGap: Rupees;
}

// ---------- Coupons ----------

export interface Coupon {
	code: string;
	title: string;
	description: string;
	type: 'flat' | 'percent';
	/** Rupees off for 'flat', percent off for 'percent'. */
	value: number;
	/** Cap on a percent discount, in rupees. */
	maxDiscount?: Rupees;
	minOrder: Rupees;
	/** ISO date-time; the coupon stops working after this moment. */
	expiresAt: string;
}

/** Why a coupon can or cannot be used. A typed result instead of a boolean,
 *  so the UI can say exactly what is wrong ("Add ₹240 more to unlock"). */
export type CouponCheck =
	| { ok: true }
	| { ok: false; reason: 'MIN_ORDER'; shortBy: Rupees }
	| { ok: false; reason: 'EXPIRED' }
	| { ok: false; reason: 'NOT_FOUND' };

// ---------- Payment ----------

export type PaymentMethod = 'upi' | 'card' | 'netbanking' | 'cod';

export type UpiApp = 'gpay' | 'phonepe' | 'paytm';

export type CardBrand = 'visa' | 'mastercard' | 'rupay';

export interface CardDetails {
	/** As typed, possibly with spaces. */
	number: string;
	/** MM/YY */
	expiry: string;
	cvv: string;
	name: string;
}

/** Everything the payment step has collected, for whichever method is open. */
export type PaymentSelection =
	| { method: 'upi'; app: UpiApp | null; upiId: string }
	| { method: 'card'; card: CardDetails }
	| { method: 'netbanking'; bankId: string | null }
	| { method: 'cod' };

// ---------- Address ----------

export type AddressLabel = 'home' | 'work';

export interface AddressDraft {
	label: AddressLabel;
	name: string;
	/** 10 digits, no +91. */
	mobile: string;
	/** 6-digit Indian PIN code. */
	pin: string;
	/** Flat / house number and building. */
	line1: string;
	/** Area / street. */
	line2: string;
	city: string;
	state: string;
}

export interface Address extends AddressDraft {
	id: string;
}
