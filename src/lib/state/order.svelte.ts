import type { Order } from '../domain/order';
import { OrderSchema } from '../utils/validators';
import { loadSaved, saveValue } from './persist';

const STORAGE_KEY = 'stylicious:order:v1';

/** The last placed order. Saved so the Success page survives a refresh. */
class OrderState {
	last = $state<Order | null>(null);
	ready = $state(false);

	load(): void {
		if (this.ready) return;
		this.last = loadSaved(STORAGE_KEY, OrderSchema);
		this.ready = true;
	}

	place(order: Order): void {
		this.last = order;
		this.ready = true;
		saveValue(STORAGE_KEY, order);
	}
}

export const orders = new OrderState();
