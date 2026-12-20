<script lang="ts">
	import { onMount } from 'svelte';
	import type { Product } from '#lib/domain/types.ts';

	/*
	 * A product photo at 4:5. If the photo is missing or fails to load, it is
	 * replaced by a drawing in the house illustration style (flat shapes, 2px
	 * cream outline, filled with the product's own colour), so the grid never
	 * shows a broken-image icon.
	 */
	interface Props {
		product: Product;
		/** Which photo to show: 0 is the main one, 1 the hover alternative. */
		index?: number;
		/** Overrides the fill of the drawing, e.g. the colour picked in the variant panel. */
		colourHex?: string;
		loading?: 'lazy' | 'eager';
	}

	let { product, index = 0, colourHex, loading = 'lazy' }: Props = $props();

	let failed = $state(false);
	let img: HTMLImageElement | undefined = $state();

	let src = $derived(product.images[index] ?? product.images[0]);
	let fill = $derived(colourHex ?? product.colours[0].hex);

	// The image can fail before Svelte hydrates and attaches onerror, so also
	// check once on mount: a "complete" image with no width did not load.
	onMount(() => {
		if (img && img.complete && img.naturalWidth === 0) failed = true;
	});

	// Garment outlines, one per category, all drawn on the same 160×200 canvas.
	const SHAPES: Record<Product['category'], string> = {
		tops: 'M56 70 L30 84 L40 106 L54 99 V164 H106 V99 L120 106 L130 84 L104 70 Q80 86 56 70 Z',
		dresses: 'M62 70 L57 102 L36 172 H124 L103 102 L98 70 Q80 84 62 70 Z',
		bottoms: 'M50 72 H110 L117 174 H89 L80 110 L71 174 H43 Z',
		outerwear:
			'M56 70 L30 80 L20 150 H36 L42 106 V170 H118 V106 L124 150 H140 L130 80 L104 70 L80 98 Z',
		accessories: 'M44 98 H116 L109 170 H51 Z'
	};
</script>

<div class="frame">
	{#if failed}
		<svg viewBox="0 0 160 200" role="img" aria-label={product.imageAlt}>
			{#if product.category === 'accessories'}
				<path class="line" d="M62 98 Q62 66 80 66 Q98 66 98 98" />
			{:else}
				<!-- Hanger: hook and shoulders -->
				<path class="line" d="M80 50 V44 Q92 42 92 32 Q92 22 81 22 Q71 22 70 31" />
				<path class="line" d="M80 50 L30 74 H130 Z" />
			{/if}
			<path class="garment" d={SHAPES[product.category]} style:fill />
			{#if product.category === 'outerwear'}
				<path class="line" d="M80 98 V170" />
			{/if}
		</svg>
	{:else}
		<img
			bind:this={img}
			{src}
			alt={product.imageAlt}
			{loading}
			width="800"
			height="1000"
			onerror={() => (failed = true)}
		/>
	{/if}
</div>

<style>
	.frame {
		aspect-ratio: 4 / 5;
		overflow: hidden;
		border-radius: var(--radius-card);
		background: var(--surface-raised);
	}

	img,
	svg {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	svg {
		padding: 8%;
	}

	.line,
	.garment {
		stroke: var(--cream);
		stroke-width: 2px;
		stroke-linejoin: round;
		stroke-linecap: round;
		vector-effect: non-scaling-stroke;
	}

	.line {
		fill: none;
	}
</style>
