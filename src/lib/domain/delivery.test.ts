import { describe, expect, it } from 'vitest';
import { estimateDelivery } from './delivery';

// Local-time dates, because estimateDelivery steps through local calendar days.
const day = (month: number, date: number) => new Date(2026, month - 1, date, 10, 0);

describe('estimateDelivery', () => {
	it('adds 4 days when no Sunday is in the way', () => {
		// Sun 20 Dec → Mon 21, Tue 22, Wed 23, Thu 24
		expect(estimateDelivery(day(12, 20)).getDate()).toBe(24);
	});

	it('skips a Sunday in the middle', () => {
		// Thu 24 Dec → Fri 25, Sat 26, (Sun 27 skipped), Mon 28, Tue 29
		expect(estimateDelivery(day(12, 24)).getDate()).toBe(29);
	});

	it('never lands on a Sunday', () => {
		// Wed 23 Dec → Thu 24, Fri 25, Sat 26, (Sun 27 skipped), Mon 28
		const result = estimateDelivery(day(12, 23));
		expect(result.getDay()).not.toBe(0);
		expect(result.getDate()).toBe(28);
	});

	it('crosses into the next year', () => {
		// Tue 29 Dec → Wed 30, Thu 31, Fri 1 Jan, Sat 2 Jan
		const result = estimateDelivery(day(12, 29));
		expect([result.getFullYear(), result.getMonth(), result.getDate()]).toEqual([2027, 0, 2]);
	});

	it('does not change the date passed in', () => {
		const ordered = day(12, 20);
		estimateDelivery(ordered);
		expect(ordered.getDate()).toBe(20);
	});
});
