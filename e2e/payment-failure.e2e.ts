import { expect, test } from '@playwright/test';
import { payButton, seedBag } from './helpers';

/*
 * The mocked failure path. fail@upi (and any card ending 0002) always fails;
 * the shopper sees why, is not charged, and can retry without retyping.
 */

test.beforeEach(async ({ page }) => {
	await seedBag(page);
	await page.goto('/checkout');
	await expect(page.getByRole('heading', { name: 'Checkout', level: 1 })).toBeVisible();
});

test('fail@upi fails, then a retry with a good UPI ID succeeds', async ({ page }) => {
	const upiId = page.getByLabel('Enter UPI ID');
	await upiId.fill('fail@upi');
	await payButton(page).click();

	const failure = page.getByRole('dialog');
	await expect(failure.getByText('Payment didn’t go through.')).toBeVisible();
	await expect(failure.getByText('You haven’t been charged.')).toBeVisible();
	await expect(page).toHaveURL(/\/checkout$/);

	// Try again: back to the form with the ID still there and focused.
	await failure.getByRole('button', { name: 'Try again' }).click();
	await expect(failure).toBeHidden();
	await expect(upiId).toHaveValue('fail@upi');
	await expect(upiId).toBeFocused();

	await upiId.fill('riya@okaxis');
	await payButton(page).click();
	await expect(page).toHaveURL(/\/success$/);
	await expect(page.getByRole('region', { name: 'Receipt' })).toContainText('UPI · riya@okaxis');
});

test('a card ending 0002 fails; "Use another method" keeps the card details', async ({ page }) => {
	await page.getByRole('button', { name: /^Credit or debit card/ }).click();
	await page.getByLabel('Card number').fill('4000 0000 0000 0002');
	await page.getByLabel('Expiry (MM/YY)').fill('08/29');
	await page.getByLabel('CVV').fill('123');
	await page.getByLabel('Name on card').fill('Riya Sharma');
	await payButton(page).click();

	const failure = page.getByRole('dialog');
	await expect(failure.getByText('Payment didn’t go through.')).toBeVisible();
	await failure.getByRole('button', { name: 'Use another method' }).click();
	await expect(failure).toBeHidden();
	await expect(page.getByLabel('Card number')).toHaveValue('4000 0000 0000 0002');

	// Switch to UPI and pay with an app instead.
	await page.getByRole('button', { name: /^UPI/ }).click();
	await page.getByRole('button', { name: 'Google Pay', exact: true }).click();
	await payButton(page).click();
	await expect(page).toHaveURL(/\/success$/);
	await expect(page.getByRole('region', { name: 'Receipt' })).toContainText('UPI · Google Pay');
});
