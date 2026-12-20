<script lang="ts">
	import '@fontsource-variable/fraunces/wght-italic.css';
	import '@fontsource-variable/fraunces/wght.css';
	import '@fontsource-variable/manrope/wght.css';
	import '#lib/styles/tokens.css';
	import '#lib/styles/global.css';

	import { onMount } from 'svelte';
	import { Toaster, toast } from 'svelte-sonner';
	import { page } from '$app/state';
	import { cart } from '#lib/state/cart.svelte.ts';
	import { formatINR } from '#lib/utils/format.ts';
	import favicon from '#lib/assets/favicon.svg';
	import Header from '#lib/components/layout/Header.svelte';
	import Footer from '#lib/components/layout/Footer.svelte';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	// Inner pages show their name in the header; the listing shows only the wordmark.
	const TITLES: Record<string, string> = {
		'/bag': 'Bag',
		'/coupons': 'Coupons',
		'/checkout': 'Order summary'
	};

	let title = $derived.by(() => {
		const path = page.url.pathname;
		if (path.startsWith('/success')) return 'Order placed';
		return TITLES[path] ?? null;
	});

	// Toasts sit above the fixed footer, and also above the pay bar that the
	// bag and checkout pin to the bottom on phones and tablets.
	let innerWidth = $state(1440);
	let toastBottom = $derived.by(() => {
		const hasBar =
			['/bag', '/checkout'].includes(page.url.pathname) &&
			innerWidth < 1024 &&
			cart.lines.length > 0;
		return hasBar ? '150px' : '56px';
	});

	// Load the saved bag once, after hydration. Loading earlier would make the
	// browser's first render differ from the prerendered (empty-bag) HTML.
	onMount(() => {
		cart.onCouponDropped = ({ coupon, check }) => {
			const why =
				check.reason === 'MIN_ORDER'
					? `your order is now below ${formatINR(coupon.minOrder)}`
					: 'it has expired';
			toast(`${coupon.code} was removed: ${why}.`);
		};
		cart.load();
	});

	// Save on every change. `ready` stops the empty starting bag from
	// overwriting the saved one before it has been loaded.
	$effect(() => {
		if (cart.ready) cart.save();
	});
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<title>{title ? `${title} · Stylicious` : 'Stylicious · Fits that talk back'}</title>
</svelte:head>

<a class="skip-link" href="#main">Skip to content</a>

<Header {title} bagCount={cart.count} wishlistCount={cart.wishlist.length} />

<main id="main" class="main">
	{@render children()}
</main>

<Footer />

<svelte:window bind:innerWidth />

<Toaster
	theme="dark"
	position="bottom-center"
	offset={{ bottom: toastBottom }}
	mobileOffset={{ bottom: toastBottom }}
/>

<style>
	.main {
		max-width: var(--content-max);
		margin: 0 auto;
		padding: var(--space-5) var(--gutter);
		/* Leave room for the fixed footer so the last content is never covered. */
		padding-bottom: calc(var(--footer-height) + var(--space-6));
	}
</style>
