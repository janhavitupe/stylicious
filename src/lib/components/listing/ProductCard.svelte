<script lang="ts">
	import { Heart } from '@lucide/svelte';
	import Price from '#lib/components/ui/Price.svelte';
	import ProductImage from '#lib/components/ui/ProductImage.svelte';
	import { discountPercent } from '#lib/domain/pricing.ts';
	import type { Product } from '#lib/domain/types.ts';
	import { cart } from '#lib/state/cart.svelte.ts';
	import { formatINR } from '#lib/utils/format.ts';

	interface Props {
		product: Product;
		/** Opens the variant panel; the card itself never adds to the bag.
		 *  `from` is the photo, for the photo-grows-into-the-panel transition. */
		onselect: (product: Product, from?: HTMLElement) => void;
		/** "tall" is the bigger card used on the Bestsellers shelf. */
		variant?: 'grid' | 'tall';
		loading?: 'lazy' | 'eager';
	}

	let { product, onselect, variant = 'grid', loading = 'lazy' }: Props = $props();

	let wishlisted = $derived(cart.isWishlisted(product.id));
	let hoverImage = $derived(product.images[1]);
	let media = $state<HTMLElement>();

	// One short label for the whole card ("Loom & Lark Sage Linen Shirt, ₹1,299,
	// 48% off"), instead of screen readers reading the photo's alt text first.
	let label = $derived.by(() => {
		const percent = discountPercent(product.mrp, product.price);
		const offer = percent > 0 ? `, ${percent}% off` : '';
		return `${product.brand} ${product.name}, ${formatINR(product.price)}${offer}`;
	});
</script>

<article class={['card', variant]}>
	<!-- The whole card is one button, so it is one tab stop and one click target.
	     The heart sits beside it (not inside: buttons cannot be nested). -->
	<button type="button" class="hit" aria-label={label} onclick={() => onselect(product, media)}>
		<div class="media" bind:this={media}>
			<ProductImage {product} {loading} />
			{#if hoverImage}
				<!-- Decorative second photo for the hover swap; the main photo carries the alt text. -->
				<img class="alt-photo" src={hoverImage} alt="" aria-hidden="true" loading="lazy" />
			{/if}
		</div>
		<div class="details">
			<p class="brand">{product.brand}</p>
			<h3 class="name">{product.name}</h3>
			<Price price={product.price} mrp={product.mrp} size="sm" />
		</div>
	</button>

	<button
		type="button"
		class={['heart', { on: wishlisted }]}
		aria-pressed={wishlisted}
		aria-label={`Save ${product.name} to wishlist`}
		onclick={() => cart.toggleWishlist(product.id)}
	>
		<Heart size={20} fill={wishlisted ? 'currentColor' : 'none'} aria-hidden="true" />
	</button>
</article>

<style>
	.card {
		position: relative;
		/* Keeps the shadow pseudo-element (z-index: -1) inside the card. */
		isolation: isolate;
		border-radius: var(--radius-card);
		background: var(--surface);
		transition:
			transform 180ms var(--ease-out),
			background-color 180ms var(--ease-out);
	}

	/* The lifted shadow lives on a pseudo-element and fades in with opacity,
	   which is cheaper to animate than box-shadow itself. */
	.card::after {
		content: '';
		position: absolute;
		inset: 0;
		z-index: -1;
		border-radius: inherit;
		box-shadow: var(--shadow-lifted);
		opacity: 0;
		transition: opacity 180ms var(--ease-out);
	}

	/* Lift only on devices that can hover, so taps on phones do not leave cards stuck "up". */
	@media (hover: hover) {
		.card:hover {
			transform: translateY(-6px) scale(1.02);
			background: var(--surface-raised);
		}
		.card:hover::after {
			opacity: 1;
		}
		.card:hover .alt-photo {
			opacity: 1;
		}
	}

	.card:has(.hit:focus-visible) {
		transform: translateY(-6px) scale(1.02);
		background: var(--surface-raised);
	}

	.hit {
		display: grid;
		width: 100%;
		padding: var(--space-2);
		border: 0;
		border-radius: inherit;
		background: transparent;
		text-align: left;
		cursor: pointer;
	}

	.media {
		position: relative;
	}

	.alt-photo {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
		border-radius: var(--radius-card);
		opacity: 0;
		transition: opacity var(--dur-base) var(--ease-out);
	}

	.details {
		display: grid;
		gap: var(--space-1);
		padding: var(--space-3) var(--space-1) var(--space-1);
	}

	.brand {
		font-size: var(--text-xs);
		font-weight: 700;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--cream-muted);
	}

	.name {
		font-size: var(--text-md);
		font-weight: 600;
		line-height: 1.3;
		/* Two lines at most, so cards in a row stay the same height. */
		display: -webkit-box;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}

	.tall .name {
		font-size: var(--text-lg);
	}

	.heart {
		position: absolute;
		top: var(--space-4);
		right: var(--space-4);
		display: grid;
		place-items: center;
		width: var(--tap-target);
		height: var(--tap-target);
		border: 0;
		border-radius: var(--radius-pill);
		background: rgb(18 18 20 / 70%);
		color: var(--cream);
		cursor: pointer;
	}

	.heart.on {
		color: var(--coral);
	}
</style>
