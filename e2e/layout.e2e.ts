import { expect, test } from '@playwright/test';

// Smoke test for the shared frame: every screen has the header and the footer.
const ROUTES = ['/', '/bag', '/coupons', '/checkout'];

for (const route of ROUTES) {
	test(`header and footer render on ${route}`, async ({ page }) => {
		await page.goto(route);
		await expect(page.getByRole('link', { name: 'Stylicious, home' })).toBeVisible();
		await expect(page.getByText('Made with ❤️ by Janhavi Tupe AND Claude')).toBeVisible();
	});
}
