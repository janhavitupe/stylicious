import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
	webServer: {
		command: 'npm run build && npm run preview',
		port: 4173,
		reuseExistingServer: !process.env.CI
	},
	testDir: 'e2e',
	testMatch: '**/*.e2e.{ts,js}',
	// The mocked payment takes ~2 s and the catalogue ~0.8 s; leave headroom.
	timeout: 60_000,
	retries: process.env.CI ? 1 : 0,
	reporter: process.env.CI ? 'github' : 'list',
	use: { trace: 'retain-on-failure' },
	// Every spec runs on a desktop and a phone-sized screen: the two layouts
	// differ (side panel vs. pinned pay bar), so both are worth driving.
	projects: [
		{
			name: 'desktop',
			use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } }
		},
		{ name: 'mobile', use: { ...devices['Desktop Chrome'], viewport: { width: 360, height: 760 } } }
	]
});
