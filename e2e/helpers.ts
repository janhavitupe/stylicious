import { expect, type Page } from '@playwright/test';

/*
 * Small steps shared by the flow specs. They use roles and visible labels,
 * the way a shopper (or a screen reader) finds things, so markup can change
 * freely as long as the page still reads the same.
 */

/** Opens a product from the listing and adds it in the given size. */
export async function addToBag(page: Page, product: RegExp, size: string) {
	await page.getByRole('button', { name: product }).first().click();
	const panel = page.getByRole('dialog');
	await panel.getByRole('radio', { name: size, exact: true }).click();
	await panel.getByRole('button', { name: /^Add to bag/ }).click();
	await expect(panel).toBeHidden();
	await expect(page.getByText('Added to bag')).toBeVisible();
}

/** The "Amount payable" figure in the visible price table. */
export function amountPayable(page: Page) {
	return page.getByTestId('amount-payable').locator('visible=true').first();
}

/** The one visible Pay button (side panel on desktop, pinned bar on phones). */
export function payButton(page: Page) {
	return page.getByRole('button', { name: /^Pay ₹/ });
}

/** Seeds a bag directly, for specs that are not about building one. */
export async function seedBag(page: Page) {
	await page.goto('/');
	await page.evaluate(() =>
		localStorage.setItem(
			'stylicious:cart:v1',
			JSON.stringify({
				items: [
					{ lineId: 'x', productId: 'sage-linen-shirt', colourId: 'sage', size: 'M', qty: 1 },
					{ lineId: 'y', productId: 'ribbed-tank', colourId: 'white', size: 'S', qty: 1 }
				],
				appliedCode: null,
				wishlist: []
			})
		)
	);
}
