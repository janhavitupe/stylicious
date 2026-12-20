import { cleanAddress } from '../domain/address';
import type {
	Address,
	AddressDraft,
	CardDetails,
	PaymentMethod,
	PaymentSelection,
	UpiApp
} from '../domain/types';
import { SavedCheckoutSchema } from '../utils/validators';
import { loadSaved, saveValue } from './persist';

const STORAGE_KEY = 'stylicious:checkout:v1';

/** The mocked "saved address" a first-time shopper sees. Fictional person and number. */
const SAMPLE_ADDRESS: Address = {
	id: 'sample-home',
	label: 'home',
	name: 'Riya Sharma',
	mobile: '9876543210',
	pin: '411001',
	line1: 'Flat 12B, Lotus Court',
	line2: 'Koregaon Park',
	city: 'Pune',
	state: 'Maharashtra'
};

const EMPTY_CARD: CardDetails = { number: '', expiry: '', cvv: '', name: '' };

/**
 * Checkout's own state: where to deliver and how to pay. Totals are not here;
 * they always come from the cart. Only addresses and the last method that
 * worked are saved. Card details, CVV and UPI ID live in memory and are
 * wiped after a successful payment.
 */
class CheckoutState {
	addresses = $state<Address[]>([SAMPLE_ADDRESS]);
	selectedAddressId = $state<string | null>(SAMPLE_ADDRESS.id);
	lastMethod = $state<PaymentMethod | null>(null);

	/** The open payment method (one at a time). */
	method = $state<PaymentMethod>('upi');
	upiApp = $state<UpiApp | null>(null);
	upiId = $state('');
	card = $state<CardDetails>({ ...EMPTY_CARD });
	bankId = $state<string | null>(null);

	ready = $state(false);

	selectedAddress = $derived(this.addresses.find((a) => a.id === this.selectedAddressId));

	/** The open method and its details, in the shape the payment rules check. */
	selection = $derived.by((): PaymentSelection => {
		switch (this.method) {
			case 'upi':
				return { method: 'upi', app: this.upiApp, upiId: this.upiId };
			case 'card':
				return { method: 'card', card: { ...this.card } };
			case 'netbanking':
				return { method: 'netbanking', bankId: this.bankId };
			case 'cod':
				return { method: 'cod' };
		}
	});

	/** Reads saved addresses and the last used method. Safe to call more than once. */
	load(): void {
		if (this.ready) return;
		const saved = loadSaved(STORAGE_KEY, SavedCheckoutSchema);
		if (saved && saved.addresses.length > 0) {
			this.addresses = saved.addresses;
			const stillThere = saved.addresses.some((a) => a.id === saved.selectedAddressId);
			this.selectedAddressId = stillThere ? saved.selectedAddressId : saved.addresses[0].id;
		}
		if (saved?.lastMethod) {
			this.lastMethod = saved.lastMethod;
			this.method = saved.lastMethod;
		}
		this.ready = true;
	}

	save(): void {
		saveValue(STORAGE_KEY, {
			addresses: $state.snapshot(this.addresses),
			selectedAddressId: this.selectedAddressId,
			lastMethod: this.lastMethod
		});
	}

	/** Saves a new address and makes it the delivery address. */
	addAddress(draft: AddressDraft): Address {
		const address: Address = { ...cleanAddress(draft), id: `addr-${Date.now().toString(36)}` };
		this.addresses = [...this.addresses, address];
		this.selectedAddressId = address.id;
		return address;
	}

	selectAddress(id: string): void {
		if (this.addresses.some((a) => a.id === id)) this.selectedAddressId = id;
	}

	/** Tapping the picked app again un-picks it. */
	toggleUpiApp(app: UpiApp): void {
		this.upiApp = this.upiApp === app ? null : app;
	}

	/** After a successful payment: remember the method, forget the details. */
	completePayment(): void {
		this.lastMethod = this.method;
		this.card = { ...EMPTY_CARD };
		this.upiId = '';
		this.upiApp = null;
		this.bankId = null;
	}
}

export const checkout = new CheckoutState();
