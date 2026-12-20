/** Working days from order to doorstep. */
export const DELIVERY_DAYS = 4;

const SUNDAY = 0;

/**
 * Estimated delivery: count forward one day at a time and only count days
 * that are not Sundays, since couriers do not deliver then.
 * E.g. ordered Sun 20 Dec → Mon, Tue, Wed, Thu → arrives Thu 24 Dec.
 * Returns a new Date; the input is not changed.
 */
export function estimateDelivery(orderedAt: Date, workingDays: number = DELIVERY_DAYS): Date {
	const date = new Date(orderedAt.getTime());
	let counted = 0;
	while (counted < workingDays) {
		date.setDate(date.getDate() + 1);
		if (date.getDay() !== SUNDAY) {
			counted++;
		}
	}
	return date;
}
