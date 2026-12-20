<script lang="ts">
	import '@fontsource-variable/fraunces/wght-italic.css';
	import '@fontsource-variable/fraunces/wght.css';
	import '@fontsource-variable/manrope/wght.css';
	import '#lib/styles/tokens.css';
	import '#lib/styles/global.css';

	import { page } from '$app/state';
	import favicon from '#lib/assets/favicon.svg';
	import Header from '#lib/components/layout/Header.svelte';
	import Footer from '#lib/components/layout/Footer.svelte';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	// Inner pages show their name in the header; the listing shows only the wordmark.
	const TITLES: Record<string, string> = {
		'/bag': 'Bag',
		'/coupons': 'Coupons',
		'/checkout': 'Payment'
	};

	let title = $derived.by(() => {
		const path = page.url.pathname;
		if (path.startsWith('/success')) return 'Order placed';
		return TITLES[path] ?? null;
	});

	// TODO(phase 3): read the live count from the cart state module.
	let bagCount = 0;
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<title>{title ? `${title} · Stylicious` : 'Stylicious · Fits that talk back'}</title>
</svelte:head>

<a class="skip-link" href="#main">Skip to content</a>

<Header {title} {bagCount} />

<main id="main" class="main">
	{@render children()}
</main>

<Footer />

<style>
	.main {
		max-width: var(--content-max);
		margin: 0 auto;
		padding: var(--space-5) var(--gutter);
		/* Leave room for the fixed footer so the last content is never covered. */
		padding-bottom: calc(var(--footer-height) + var(--space-6));
	}
</style>
