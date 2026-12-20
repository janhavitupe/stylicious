import { estimateDelivery } from './delivery';
import type { Address, BagLine, PriceBreakdown, Size } from './types';

/*
 * The snapshot saved when a payment succeeds. It copies everything the
 * Success screen shows (names, prices, the breakdown) instead of pointing at
 * the live bag, so the receipt stays the same after the bag is cleared or a
 * product's price changes, and survives a refresh.
 */

export interface OrderLine {
	productId: string;
	brand: string;
	name: string;
	colour: string;
	size: Size;
	qty: number;
	price: number;
	image: string;
	imageAlt: string;
}

export interface Order {
	id: string;
	/** ISO date-time. */
	placedAt: string;
	lines: OrderLine[];
	breakdown: PriceBreakdown;
	couponCode: string | null;
	/** Already masked, e.g. "Visa •••• 4242". Never the full card number. */
	paymentLabel: string;
	address: Address;
	/** ISO date-time. */
	deliveryBy: string;
}

const ID_ALPHABET = '0123456789ABCDEF';

/** "QK-7F3A9C". Random, which is plenty for a mock store with no server. */
export function makeOrderId(random: () => number = Math.random): string {
	let id = '';
	for (let i = 0; i < 6; i++) id += ID_ALPHABET[Math.floor(random() * ID_ALPHABET.length)];
	return `QK-${id}`;
}

interface OrderInput {
	lines: BagLine[];
	breakdown: PriceBreakdown;
	couponCode: string | null;
	paymentLabel: string;
	address: Address;
	now: Date;
	random?: () => number;
}

export function buildOrder(input: OrderInput): Order {
	return {
		id: makeOrderId(input.random),
		placedAt: input.now.toISOString(),
		lines: input.lines.map((line) => ({
			productId: line.productId,
			brand: line.product.brand,
			name: line.product.name,
			colour: line.colour.name,
			size: line.size,
			qty: line.qty,
			price: line.price,
			image: line.product.images[0],
			imageAlt: line.product.imageAlt
		})),
		breakdown: { ...input.breakdown },
		couponCode: input.couponCode,
		paymentLabel: input.paymentLabel,
		address: { ...input.address },
		deliveryBy: estimateDelivery(input.now).toISOString()
	};
}
