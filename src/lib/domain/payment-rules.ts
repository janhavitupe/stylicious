import { CARD_LENGTH, digitsOnly, parseExpiry, passesLuhn } from '../utils/card';
import type { CardDetails, PaymentSelection, Rupees } from './types';

/** Cash on delivery is offered only on orders strictly below this amount. */
export const COD_LIMIT: Rupees = 5000;

/** name@bank, e.g. janhavi@okaxis. Pattern given in the brief. */
export const UPI_ID_PATTERN = /^[a-zA-Z0-9.\-_]{2,256}@[a-zA-Z]{2,64}$/;

/** Mock inputs that always fail, so the failure-and-retry path can be shown. */
export const FAILING_UPI_ID = 'fail@upi';
export const FAILING_CARD_SUFFIX = '0002';

export function isCodAvailable(amountPayable: Rupees): boolean {
	return amountPayable < COD_LIMIT;
}

export function isValidUpiId(upiId: string): boolean {
	return UPI_ID_PATTERN.test(upiId.trim());
}

// ---------- Card ----------

export type CardNumberError = 'INCOMPLETE' | 'INVALID';
export type ExpiryError = 'FORMAT' | 'MONTH' | 'PAST';
export type CvvError = 'FORMAT';
export type NameError = 'REQUIRED' | 'LETTERS';

/** One entry per field: null means that field is fine. The UI turns each
 *  code into human copy, so wording can change without touching the rules. */
export interface CardErrors {
	number: CardNumberError | null;
	expiry: ExpiryError | null;
	cvv: CvvError | null;
	name: NameError | null;
}

export function cardNumberError(number: string): CardNumberError | null {
	const digits = digitsOnly(number);
	if (digits.length !== CARD_LENGTH) return 'INCOMPLETE';
	if (!passesLuhn(digits)) return 'INVALID';
	return null;
}

/** A card is valid through the last day of its expiry month. */
export function expiryError(expiry: string, now: Date): ExpiryError | null {
	const parsed = parseExpiry(expiry);
	if (!parsed) return 'FORMAT';
	if (parsed.month < 1 || parsed.month > 12) return 'MONTH';

	const thisYear = now.getFullYear();
	const thisMonth = now.getMonth() + 1; // getMonth() is 0-based
	if (parsed.year < thisYear || (parsed.year === thisYear && parsed.month < thisMonth)) {
		return 'PAST';
	}
	return null;
}

/** 3 digits. We do not accept Amex, which is the only brand with a 4-digit CVV. */
export function cvvError(cvv: string): CvvError | null {
	return /^\d{3}$/.test(cvv) ? null : 'FORMAT';
}

export function nameError(name: string): NameError | null {
	const trimmed = name.trim();
	if (trimmed === '') return 'REQUIRED';
	if (!/^[A-Za-z ]+$/.test(trimmed)) return 'LETTERS';
	return null;
}

export function validateCard(card: CardDetails, now: Date): CardErrors {
	return {
		number: cardNumberError(card.number),
		expiry: expiryError(card.expiry, now),
		cvv: cvvError(card.cvv),
		name: nameError(card.name)
	};
}

export function isCardValid(card: CardDetails, now: Date): boolean {
	const errors = validateCard(card, now);
	return !errors.number && !errors.expiry && !errors.cvv && !errors.name;
}

// ---------- Whole selection ----------

/** Is the open payment method complete enough to enable the Pay button? */
export function isPaymentValid(
	selection: PaymentSelection,
	amountPayable: Rupees,
	now: Date
): boolean {
	switch (selection.method) {
		case 'upi':
			// Either a UPI app tile is picked, or a typed ID matches name@bank.
			return selection.app !== null || isValidUpiId(selection.upiId);
		case 'card':
			return isCardValid(selection.card, now);
		case 'netbanking':
			return selection.bankId !== null;
		case 'cod':
			return isCodAvailable(amountPayable);
	}
}

/** True for the mock inputs that should end in "Payment didn't go through". */
export function shouldMockFail(selection: PaymentSelection): boolean {
	if (selection.method === 'upi') {
		// An app tile overrides the typed ID, so only a typed fail@upi fails.
		return selection.app === null && selection.upiId.trim().toLowerCase() === FAILING_UPI_ID;
	}
	if (selection.method === 'card') {
		return digitsOnly(selection.card.number).endsWith(FAILING_CARD_SUFFIX);
	}
	return false;
}
