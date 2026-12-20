import { expect, test } from '@playwright/test';

/* Screens that need something to work with send the shopper somewhere useful. */

test('checkout and coupons with an empty bag go to the bag', async ({ page }) => {
	await page.goto('/checkout');
	await expect(page).toHaveURL(/\/bag$/);
	await expect(page.getByRole('heading', { name: 'Your bag is feeling light.' })).toBeVisible();

	await page.goto('/coupons');
	await expect(page).toHaveURL(/\/bag$/);
});

test('success with no order goes to the listing', async ({ page }) => {
	await page.goto('/success');
	await expect(page).toHaveURL(/\/$/);
});
