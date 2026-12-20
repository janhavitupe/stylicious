import type { z } from 'zod';

/*
 * Small, hand-written localStorage helpers.
 *
 * Every call is wrapped in try/catch because localStorage can throw: it does
 * not exist during prerendering on the server, it can be blocked (some private
 * modes), it can be full, and saved JSON can be broken. In all those cases the
 * app keeps working, it just does not remember the bag.
 */

/** Reads and validates a saved value. Returns null if missing, broken or the wrong shape. */
export function loadSaved<T>(key: string, schema: z.ZodType<T>): T | null {
	try {
		const raw = localStorage.getItem(key);
		if (raw === null) return null;
		const result = schema.safeParse(JSON.parse(raw));
		return result.success ? result.data : null;
	} catch {
		return null;
	}
}

export function saveValue(key: string, value: unknown): void {
	try {
		localStorage.setItem(key, JSON.stringify(value));
	} catch {
		// Storage blocked or full: nothing useful to do, and not worth an error for the shopper.
	}
}
