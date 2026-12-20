/*
 * Banks for the (mocked) net banking option: six quick picks shown as tiles,
 * and the full list behind a search box. Names only, no logos.
 */

export interface Bank {
	id: string;
	name: string;
}

export const ALL_BANKS: readonly Bank[] = [
	{ id: 'au', name: 'AU Small Finance Bank' },
	{ id: 'axis', name: 'Axis Bank' },
	{ id: 'bob', name: 'Bank of Baroda' },
	{ id: 'boi', name: 'Bank of India' },
	{ id: 'bom', name: 'Bank of Maharashtra' },
	{ id: 'canara', name: 'Canara Bank' },
	{ id: 'cbi', name: 'Central Bank of India' },
	{ id: 'federal', name: 'Federal Bank' },
	{ id: 'hdfc', name: 'HDFC Bank' },
	{ id: 'icici', name: 'ICICI Bank' },
	{ id: 'idbi', name: 'IDBI Bank' },
	{ id: 'idfc', name: 'IDFC FIRST Bank' },
	{ id: 'indian', name: 'Indian Bank' },
	{ id: 'iob', name: 'Indian Overseas Bank' },
	{ id: 'indusind', name: 'IndusInd Bank' },
	{ id: 'kotak', name: 'Kotak Mahindra Bank' },
	{ id: 'pnb', name: 'Punjab National Bank' },
	{ id: 'rbl', name: 'RBL Bank' },
	{ id: 'sbi', name: 'State Bank of India' },
	{ id: 'uco', name: 'UCO Bank' },
	{ id: 'union', name: 'Union Bank of India' },
	{ id: 'yes', name: 'Yes Bank' }
];

export const QUICK_BANK_IDS = ['sbi', 'hdfc', 'icici', 'axis', 'kotak', 'pnb'] as const;

/** Short tile labels for the quick picks; the full name is the accessible name. */
export const QUICK_BANK_SHORT: Record<(typeof QUICK_BANK_IDS)[number], string> = {
	sbi: 'SBI',
	hdfc: 'HDFC',
	icici: 'ICICI',
	axis: 'Axis',
	kotak: 'Kotak',
	pnb: 'PNB'
};

export function findBank(id: string | null): Bank | undefined {
	return ALL_BANKS.find((bank) => bank.id === id);
}

/** Case-insensitive match anywhere in the name: "baroda", "BANK OF". */
export function searchBanks(query: string): Bank[] {
	const q = query.trim().toLowerCase();
	if (q === '') return [...ALL_BANKS];
	return ALL_BANKS.filter((bank) => bank.name.toLowerCase().includes(q));
}
