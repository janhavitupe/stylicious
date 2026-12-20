import { expect, test } from '@playwright/test';
import { addToBag, amountPayable, payButton } from './helpers';

/*
 * The happy path through all five screens: listing → bag → coupons →
 * checkout → success, and back to shopping. Along the way it checks the
 * brief's key rule: the amount is the same on the bag, the Pay button and
 * the receipt.
 */
test('a shopper can browse, apply a coupon and pay', async ({ page }) => {
	// 01 Listing: add the Sage Linen Shirt (₹1,299) in M.
	await page.goto('/');
	await addToBag(page, /^Loom & Lark Sage Linen Shirt/, 'M');
	await expect(page.getByRole('link', { name: 'Bag, 1 item' })).toBeVisible();

	// 02 Bag: two of them, ₹2,598 with free delivery.
	await page.getByRole('link', { name: 'Bag, 1 item' }).click();
	await expect(page.getByRole('heading', { name: /Your bag/ })).toBeVisible();
	await page.getByRole('button', { name: 'Increase quantity' }).click();
	await expect(amountPayable(page)).toContainText('₹2,598');
	await expect(page.getByText('You’ve unlocked free delivery')).toBeVisible();

	// 03 Coupons: STYLE15 is the best offer (15% capped at ₹300).
	await page.getByRole('link', { name: /Apply a coupon/ }).click();
	await expect(page.getByRole('heading', { name: 'Pick a card' })).toBeVisible();
	await page.getByRole('button', { name: 'List' }).click();
	await page.getByRole('button', { name: /^STYLE15/ }).click();
	await page.getByRole('dialog').getByRole('button', { name: 'Apply' }).click();

	// Back on the bag with the coupon taken off.
	await expect(page).toHaveURL(/\/bag$/);
	await expect(page.getByText('STYLE15 applied · You saved ₹300')).toBeVisible();
	await expect(amountPayable(page)).toContainText('₹2,298');

	// 04 Checkout: the saved address is used; pay by UPI ID.
	await page.getByRole('link', { name: 'Place order' }).locator('visible=true').click();
	await expect(page.getByRole('heading', { name: 'Checkout', level: 1 })).toBeVisible();
	await expect(payButton(page)).toBeDisabled();
	await expect(payButton(page)).toHaveText(/Pay ₹2,298/);

	await page.getByLabel('Enter UPI ID').fill('riya@okaxis');
	await expect(payButton(page)).toBeEnabled();
	await payButton(page).click();
	await expect(page.getByText('Processing your payment…')).toBeVisible();

	// 05 Success: the receipt matches what was paid, and survives a refresh.
	await expect(page).toHaveURL(/\/success$/);
	await expect(
		page.getByRole('heading', { name: 'We received your payment, thanks!' })
	).toBeVisible();
	const receipt = page.getByRole('region', { name: 'Receipt' });
	await expect(receipt).toContainText(/QK-[0-9A-F]{6}/);
	await expect(receipt).toContainText('₹2,298');
	await expect(receipt).toContainText('UPI · riya@okaxis');
	await expect(amountPayable(page)).toContainText('₹2,298');

	await page.reload();
	await expect(page.getByRole('region', { name: 'Receipt' })).toContainText('₹2,298');

	// Continue shopping empties the bag and goes back to the listing.
	await page.getByRole('button', { name: 'Continue shopping' }).click();
	await expect(page).toHaveURL(/\/$/);
	await expect(page.getByRole('link', { name: 'Bag, 0 items' })).toBeVisible();
});
