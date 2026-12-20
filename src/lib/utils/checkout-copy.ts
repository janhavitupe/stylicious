import { findBank } from '../data/banks';
import type { AddressError, AddressField } from '../domain/address';
import {
	COD_LIMIT,
	isCodAvailable,
	isValidUpiId,
	validateCard,
	type CardErrors
} from '../domain/payment-rules';
import type { CardBrand, PaymentSelection, Rupees, UpiApp } from '../domain/types';
import { detectBrand, maskCard } from './card';
import { formatINR } from './format';

/*
 * Words for the checkout screen. The rules return codes; this file says what
 * went wrong and how to fix it, in the plain voice the payment screen uses.
 */

export const UPI_APP_NAMES: Record<UpiApp, string> = {
	gpay: 'Google Pay',
	phonepe: 'PhonePe',
	paytm: 'Paytm'
};

export const BRAND_NAMES: Record<CardBrand, string> = {
	visa: 'Visa',
	mastercard: 'Mastercard',
	rupay: 'RuPay'
};

export const UPI_ID_ERROR = 'That UPI ID looks incomplete. It should look like name@bank.';

export const COD_UNAVAILABLE = `Cash on delivery is available on orders under ${formatINR(COD_LIMIT)}.`;

export function addressErrorText(field: AddressField, error: AddressError): string {
	if (error === 'REQUIRED') {
		const what: Record<AddressField, string> = {
			name: 'Add the name of the person receiving the order.',
			mobile: 'Add a mobile number so the courier can call.',
			pin: 'Add the PIN code.',
			line1: 'Add your flat or house number.',
			line2: 'Add your area or street.',
			city: 'Add your city.',
			state: 'Pick your state.'
		};
		return what[field];
	}
	switch (error) {
		case 'LETTERS':
			return 'Use letters and spaces only.';
		case 'MOBILE':
			return 'Mobile numbers are 10 digits and start with 6, 7, 8 or 9.';
		case 'PIN':
			return 'PIN codes are 6 digits, like 411001.';
		case 'STATE':
			return 'Pick your state from the list.';
	}
}

/** One sentence per card field, or null when that field is fine. */
export function cardErrorText(errors: CardErrors): Record<keyof CardErrors, string | null> {
	return {
		number:
			errors.number === 'INCOMPLETE'
				? 'Card numbers are 16 digits.'
				: errors.number === 'INVALID'
					? 'That card number doesn’t look right. Check the digits?'
					: null,
		expiry:
			errors.expiry === 'FORMAT'
				? 'Use MM/YY, like 08/29.'
				: errors.expiry === 'MONTH'
					? 'The month should be between 01 and 12.'
					: errors.expiry === 'PAST'
						? 'This card expired. Try another one.'
						: null,
		cvv: errors.cvv ? 'The CVV is the 3 digits on the back of the card.' : null,
		name:
			errors.name === 'REQUIRED'
				? 'Add the name as it’s printed on the card.'
				: errors.name === 'LETTERS'
					? 'Use letters and spaces only.'
					: null
	};
}

/**
 * Shown under a disabled Pay button: the one thing still missing.
 * Null when everything is ready.
 */
export function payHint(
	selection: PaymentSelection,
	hasAddress: boolean,
	amountPayable: Rupees,
	now: Date
): string | null {
	if (!hasAddress) return 'Add a delivery address to continue.';
	switch (selection.method) {
		case 'upi':
			if (selection.app !== null || isValidUpiId(selection.upiId)) return null;
			return selection.upiId.trim() === ''
				? 'Pick a UPI app or enter your UPI ID to continue.'
				: 'Enter a valid UPI ID to continue.';
		case 'card': {
			const errors = validateCard(selection.card, now);
			if (errors.number) return 'Enter a valid card number to continue.';
			if (errors.expiry) return 'Enter a valid expiry date to continue.';
			if (errors.cvv) return 'Enter the CVV to continue.';
			if (errors.name) return 'Enter the name on the card to continue.';
			return null;
		}
		case 'netbanking':
			return selection.bankId === null ? 'Pick your bank to continue.' : null;
		case 'cod':
			return isCodAvailable(amountPayable) ? null : COD_UNAVAILABLE;
	}
}

/** How the payment appears on the receipt. Card numbers are masked. */
export function paymentLabel(selection: PaymentSelection): string {
	switch (selection.method) {
		case 'upi':
			return selection.app
				? `UPI · ${UPI_APP_NAMES[selection.app]}`
				: `UPI · ${selection.upiId.trim()}`;
		case 'card': {
			const brand = detectBrand(selection.card.number);
			return `${brand ? BRAND_NAMES[brand] : 'Card'} ${maskCard(selection.card.number)}`;
		}
		case 'netbanking':
			return `Net banking · ${findBank(selection.bankId)?.name ?? 'your bank'}`;
		case 'cod':
			return 'Cash on delivery';
	}
}
