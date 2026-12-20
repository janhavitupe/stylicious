import type { CardBrand } from '../domain/types';

/** Card numbers in this store are 16 digits (Visa, Mastercard and RuPay all use 16). */
export const CARD_LENGTH = 16;

export function digitsOnly(value: string): string {
	return value.replace(/\D/g, '');
}

/** "4242424242424242" → "4242 4242 4242 4242", as the shopper types. */
export function formatCardNumber(raw: string): string {
	const digits = digitsOnly(raw).slice(0, CARD_LENGTH);
	const groups: string[] = [];
	for (let i = 0; i < digits.length; i += 4) {
		groups.push(digits.slice(i, i + 4));
	}
	return groups.join(' ');
}

/**
 * Brand from the leading digits (the IIN range). Returns null until enough
 * digits are typed to be sure, so the logo does not flicker between brands.
 * RuPay is checked first because its "508" and "60/65" ranges are specific.
 */
export function detectBrand(raw: string): CardBrand | null {
	const digits = digitsOnly(raw);
	const first2 = Number(digits.slice(0, 2));
	const first3 = digits.slice(0, 3);
	const first4 = Number(digits.slice(0, 4));

	if (first3 === '508') return 'rupay';
	if (digits.length >= 2 && [60, 65, 81, 82].includes(first2)) return 'rupay';
	if (digits.startsWith('4')) return 'visa';
	if (digits.length >= 2 && first2 >= 51 && first2 <= 55) return 'mastercard';
	if (digits.length >= 4 && first4 >= 2221 && first4 <= 2720) return 'mastercard';
	return null;
}

/**
 * Luhn checksum: catches most single-digit typos and swapped neighbours.
 * From the right, double every second digit (subtract 9 if it goes over 9),
 * add everything up; a valid number's total is a multiple of 10.
 */
export function passesLuhn(raw: string): boolean {
	const digits = digitsOnly(raw);
	if (digits.length === 0) return false;

	let sum = 0;
	let double = false;
	for (let i = digits.length - 1; i >= 0; i--) {
		let digit = Number(digits[i]);
		if (double) {
			digit *= 2;
			if (digit > 9) digit -= 9;
		}
		sum += digit;
		double = !double;
	}
	return sum % 10 === 0;
}

/** "1228" → "12/28". The slash is added for the shopper; they only type digits. */
export function formatExpiry(raw: string): string {
	const digits = digitsOnly(raw).slice(0, 4);
	if (digits.length <= 2) return digits;
	return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

/** "12/28" → { month: 12, year: 2028 }, or null if not in MM/YY shape. */
export function parseExpiry(value: string): { month: number; year: number } | null {
	const match = /^(\d{2})\/(\d{2})$/.exec(value.trim());
	if (!match) return null;
	return { month: Number(match[1]), year: 2000 + Number(match[2]) };
}

/** Last four digits only, e.g. "Visa •••• 4242". We never keep the full number. */
export function maskCard(raw: string): string {
	return `•••• ${digitsOnly(raw).slice(-4)}`;
}
