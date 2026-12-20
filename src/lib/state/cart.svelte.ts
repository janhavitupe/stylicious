import { COUPONS, PRODUCTS } from '../data/catalogue';
import {
	addToBag,
	changeVariant,
	itemCount,
	joinLines,
	lineIdOf,
	removeLine,
	restoreLine,
	updateQty
} from '../domain/bag';
import { checkCoupon, discountFor, findCoupon, type UnavailableCoupon } from '../domain/coupons';
import { priceBreakdown, subtotalOf } from '../domain/pricing';
import type { BagItem, CouponCheck, Product, Size } from '../domain/types';
import { SavedCartSchema } from '../utils/validators';
import { loadSaved, saveValue } from './persist';

/* Bump the version if the saved shape ever changes, so old data is ignored. */
const STORAGE_KEY = 'stylicious:cart:v1';

/**
 * The one source of truth for the bag, the applied coupon and the wishlist.
 * Every screen reads its totals from `breakdown`, so Bag, Checkout and
 * Success can never disagree. The maths itself lives in src/lib/domain; this
 * class only holds state and calls those functions.
 */
class CartState {
	items = $state<BagItem[]>([]);
	appliedCode = $state<string | null>(null);
	wishlist = $state<string[]>([]);

	/**
	 * False until the saved bag has been read. The page is prerendered with an
	 * empty bag, so route guards must wait for this before deciding the bag is
	 * really empty.
	 */
	ready = $state(false);

	/** Called when a bag change makes the applied coupon unusable, so the UI can explain. */
	onCouponDropped: ((dropped: UnavailableCoupon) => void) | null = null;

	lines = $derived(joinLines(this.items, PRODUCTS));
	count = $derived(itemCount(this.lines));
	subtotal = $derived(subtotalOf(this.lines));
	appliedCoupon = $derived(this.appliedCode ? findCoupon(COUPONS, this.appliedCode) : undefined);
	couponDiscount = $derived(discountFor(this.appliedCoupon, this.subtotal, new Date()));
	breakdown = $derived(priceBreakdown(this.lines, this.couponDiscount));

	// ---------- Persistence ----------

	/** Reads the saved bag once, in the browser, after the page has hydrated. */
	load(): void {
		const saved = loadSaved(STORAGE_KEY, SavedCartSchema);
		if (saved) {
			// Re-join with the catalogue so anything no longer sold is dropped,
			// and rebuild line ids rather than trusting saved ones.
			this.items = joinLines(saved.items, PRODUCTS).map((line) => ({
				lineId: lineIdOf(line.productId, line.colourId, line.size),
				productId: line.productId,
				colourId: line.colourId,
				size: line.size,
				qty: line.qty
			}));
			this.appliedCode = saved.appliedCode;
			this.wishlist = saved.wishlist;
			this.revalidateCoupon();
		}
		this.ready = true;
	}

	save(): void {
		// $state.snapshot turns the reactive proxies into plain objects for JSON.
		saveValue(STORAGE_KEY, {
			items: $state.snapshot(this.items),
			appliedCode: this.appliedCode,
			wishlist: $state.snapshot(this.wishlist)
		});
	}

	// ---------- Bag ----------

	/** Returns true if fewer were added than asked for (stock or per-line limit). */
	add(product: Product, colourId: string, size: Size, qty: number = 1): boolean {
		const result = addToBag(this.items, product, colourId, size, qty);
		this.items = result.items;
		this.revalidateCoupon();
		return result.capped;
	}

	setQty(lineId: string, qty: number): void {
		const line = this.lines.find((l) => l.lineId === lineId);
		if (!line) return;
		this.items = updateQty(this.items, lineId, qty, line.maxQty);
		this.revalidateCoupon();
	}

	/** Removes a line and returns what is needed to undo it. */
	remove(lineId: string): { item: BagItem; index: number } | null {
		const index = this.items.findIndex((item) => item.lineId === lineId);
		if (index === -1) return null;
		const item = $state.snapshot(this.items[index]);
		this.items = removeLine(this.items, lineId);
		this.revalidateCoupon();
		return { item, index };
	}

	restore(item: BagItem, index: number): void {
		this.items = restoreLine(this.items, item, index);
	}

	changeVariant(lineId: string, colourId: string, size: Size): void {
		const line = this.lines.find((l) => l.lineId === lineId);
		if (!line) return;
		this.items = changeVariant(this.items, lineId, line.product, colourId, size);
		this.revalidateCoupon();
	}

	/** Empties the bag and coupon after an order. The wishlist is kept. */
	clear(): void {
		this.items = [];
		this.appliedCode = null;
	}

	// ---------- Coupons ----------

	/** Applies a code, replacing any coupon already applied (one at a time). */
	applyCoupon(rawCode: string): CouponCheck {
		const coupon = findCoupon(COUPONS, rawCode);
		const check = checkCoupon(coupon, this.subtotal, new Date());
		if (check.ok && coupon) {
			this.appliedCode = coupon.code;
		}
		return check;
	}

	removeCoupon(): void {
		this.appliedCode = null;
	}

	/** After any bag change: drop the coupon if it no longer applies, and say why. */
	private revalidateCoupon(): void {
		if (!this.appliedCode) return;
		const coupon = findCoupon(COUPONS, this.appliedCode);
		const check = checkCoupon(coupon, this.subtotal, new Date());
		if (check.ok) return;

		this.appliedCode = null;
		if (coupon && this.onCouponDropped) {
			this.onCouponDropped({ coupon, check });
		}
	}

	// ---------- Wishlist ----------

	isWishlisted(productId: string): boolean {
		return this.wishlist.includes(productId);
	}

	toggleWishlist(productId: string): void {
		this.wishlist = this.isWishlisted(productId)
			? this.wishlist.filter((id) => id !== productId)
			: [...this.wishlist, productId];
	}
}

/*
 * One shared instance for the whole app. A module-level singleton is safe here
 * because the site is prerendered as static files: there is no server handling
 * many shoppers' requests at once, so no bag can leak between them.
 */
export const cart = new CartState();
