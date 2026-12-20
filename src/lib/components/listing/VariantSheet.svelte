<script lang="ts">
	import { X } from '@lucide/svelte';
	import { Dialog, RadioGroup } from 'bits-ui';
	import { toast } from 'svelte-sonner';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import Button from '#lib/components/ui/Button.svelte';
	import Price from '#lib/components/ui/Price.svelte';
	import ProductImage from '#lib/components/ui/ProductImage.svelte';
	import QtyStepper from '#lib/components/ui/QtyStepper.svelte';
	import { maxQtyFor } from '#lib/domain/bag.ts';
	import type { Product, Size } from '#lib/domain/types.ts';
	import { cart } from '#lib/state/cart.svelte.ts';
	import { flyToBag } from '#lib/utils/fly-to-bag.ts';
	import { formatINR } from '#lib/utils/format.ts';
	import { PHOTO_TRANSITION } from '#lib/utils/view-transition.ts';

	/*
	 * The variant panel (there is no separate product page). Bits UI's Dialog
	 * gives us the hard accessibility parts: focus trapped inside, Esc closes,
	 * and focus returns to the card that opened it. CSS makes it a centred
	 * dialog on desktop and a bottom sheet on phones.
	 *
	 * The parent re-creates this component for each product ({#key}), so the
	 * picked colour/size/qty always start fresh.
	 */
	interface Props {
		product: Product;
		open: boolean;
	}

	let { product, open = $bindable() }: Props = $props();

	// These read `product` only once, on purpose: the parent re-creates this
	// component when the product changes, so the starting picks never go stale.
	// svelte-ignore state_referenced_locally
	let colourId = $state(product.colours[0].id);
	// Products with one size ("ONE") have nothing to pick, so it is preselected.
	// svelte-ignore state_referenced_locally
	let size = $state<Size | ''>(product.sizes.length === 1 ? product.sizes[0].size : '');
	let qty = $state(1);
	let media = $state<HTMLElement>();

	let colour = $derived(product.colours.find((c) => c.id === colourId) ?? product.colours[0]);
	let maxQty = $derived(size ? maxQtyFor(product, size) : 1);
	let lineTotal = $derived(product.price * qty);
	let canAdd = $derived(size !== '' && maxQty > 0);

	function pickSize(value: string) {
		const match = product.sizes.find((s) => s.size === value);
		if (!match) return;
		size = match.size;
		qty = Math.min(qty, maxQtyFor(product, match.size));
	}

	function add() {
		if (!size) return;
		// The thumbnail flies to the bag icon; the badge pops when it lands.
		void flyToBag(media, { image: product.images[0] });
		const capped = cart.add(product, colourId, size, qty);
		open = false;
		toast(capped ? `Added the last ones in ${size} to your bag` : 'Added to bag', {
			action: { label: 'View bag', onClick: () => goto(resolve('/bag')) }
		});
	}
</script>

<Dialog.Root bind:open>
	<Dialog.Portal>
		<Dialog.Overlay class="variant-overlay" />
		<Dialog.Content class="variant-sheet">
			<div class="media" bind:this={media} style:view-transition-name={PHOTO_TRANSITION}>
				<ProductImage {product} colourHex={colour.hex} loading="eager" />
			</div>

			<div class="body">
				<div class="head">
					<div>
						<p class="brand">{product.brand}</p>
						<Dialog.Title class="variant-title">{product.name}</Dialog.Title>
					</div>
					<Dialog.Close class="close" aria-label="Close">
						<X size={22} aria-hidden="true" />
					</Dialog.Close>
				</div>

				<Dialog.Description class="visually-hidden">
					Choose a colour, size and quantity, then add it to your bag.
				</Dialog.Description>

				<Price price={product.price} mrp={product.mrp} size="lg" />

				<div class="group">
					<p id="colour-label" class="label">Colour: <span>{colour.name}</span></p>
					<RadioGroup.Root
						class="swatches"
						orientation="horizontal"
						aria-labelledby="colour-label"
						bind:value={colourId}
					>
						{#each product.colours as c (c.id)}
							<RadioGroup.Item value={c.id} class="swatch" aria-label={c.name}>
								<span class="dot" style:background={c.hex}></span>
							</RadioGroup.Item>
						{/each}
					</RadioGroup.Root>
				</div>

				{#if product.sizes.length > 1}
					<div class="group">
						<p id="size-label" class="label">Size</p>
						<RadioGroup.Root
							class="sizes"
							orientation="horizontal"
							aria-labelledby="size-label"
							value={size}
							onValueChange={pickSize}
						>
							{#each product.sizes as s (s.size)}
								<RadioGroup.Item
									value={s.size}
									disabled={s.stock === 0}
									class="size"
									aria-label={s.stock === 0 ? `${s.size}, out of stock` : s.size}
								>
									{s.size}
								</RadioGroup.Item>
							{/each}
						</RadioGroup.Root>
						{#if size && maxQty <= 3}
							<p class="stock-note">Only {maxQty} left in {size}</p>
						{/if}
					</div>
				{/if}

				<div class="group">
					<p class="label">Quantity</p>
					<QtyStepper
						value={qty}
						max={maxQty}
						label={`Quantity of ${product.name}`}
						onchange={(value: number) => (qty = value)}
					/>
				</div>

				<div class="actions">
					<Button
						size="lg"
						fullWidth
						disabled={!canAdd}
						aria-describedby={canAdd ? undefined : 'size-hint'}
						onclick={add}
					>
						Add to bag · {formatINR(lineTotal)}
					</Button>
					{#if !canAdd}
						<p id="size-hint" class="hint">Pick a size first.</p>
					{/if}
				</div>
			</div>
		</Dialog.Content>
	</Dialog.Portal>
</Dialog.Root>

<style>
	/* Bits UI renders these elements in a portal, outside this component, so the
	   styles are :global and scoped by their own class names instead. */
	:global(.variant-overlay) {
		position: fixed;
		inset: 0;
		z-index: 80;
		background: rgb(0 0 0 / 65%);
		animation: fade-in var(--dur-base) var(--ease-out);
	}

	:global(.variant-sheet) {
		position: fixed;
		z-index: 90;
		inset: auto 0 0 0;
		display: grid;
		gap: var(--space-4);
		max-height: 90dvh;
		overflow-y: auto;
		padding: var(--space-4) var(--space-4) var(--space-5);
		border-radius: var(--radius-sheet) var(--radius-sheet) 0 0;
		background: var(--surface-raised);
		border: 1px solid var(--line);
		box-shadow: var(--shadow-lifted);
		animation: sheet-up var(--dur-slow) var(--ease-out);
	}

	.media {
		width: min(240px, 60%);
		justify-self: center;
	}

	.body {
		display: grid;
		gap: var(--space-4);
		align-content: start;
	}

	.head {
		display: flex;
		justify-content: space-between;
		align-items: start;
		gap: var(--space-3);
	}

	.brand {
		font-size: var(--text-xs);
		font-weight: 700;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--cream-muted);
	}

	:global(.variant-title) {
		margin: 0;
		font-family: var(--font-display);
		font-style: italic;
		font-size: var(--text-xl);
		line-height: 1.15;
	}

	:global(.variant-sheet .close) {
		display: grid;
		place-items: center;
		flex-shrink: 0;
		width: var(--tap-target);
		height: var(--tap-target);
		border: 0;
		border-radius: var(--radius-pill);
		background: var(--surface);
		cursor: pointer;
	}

	.group {
		display: grid;
		gap: var(--space-2);
		/* Stops the stepper and swatches stretching across the panel. */
		justify-items: start;
	}

	.label {
		font-size: var(--text-sm);
		font-weight: 700;
		color: var(--cream-muted);
	}

	.label span {
		color: var(--cream);
	}

	:global(.variant-sheet .swatches),
	:global(.variant-sheet .sizes) {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
	}

	:global(.variant-sheet .swatch) {
		display: grid;
		place-items: center;
		width: var(--tap-target);
		height: var(--tap-target);
		border: 2px solid transparent;
		border-radius: var(--radius-pill);
		background: transparent;
		cursor: pointer;
	}

	:global(.variant-sheet .swatch[data-state='checked']) {
		border-color: var(--cream);
	}

	.dot {
		width: 30px;
		height: 30px;
		border-radius: var(--radius-pill);
		border: 1px solid rgb(244 239 230 / 35%);
	}

	:global(.variant-sheet .size) {
		min-width: var(--tap-target);
		min-height: var(--tap-target);
		padding: 0 var(--space-3);
		border: 1px solid var(--line);
		border-radius: var(--radius-pill);
		background: var(--surface);
		font-weight: 700;
		cursor: pointer;
	}

	:global(.variant-sheet .size[data-state='checked']) {
		background: var(--cream);
		color: var(--night);
		border-color: var(--cream);
	}

	/* Out of stock: struck through as well as dimmed, so it is not colour alone. */
	:global(.variant-sheet .size[data-disabled]) {
		color: var(--cream-muted);
		text-decoration: line-through;
		text-decoration-thickness: 2px;
		cursor: not-allowed;
	}

	.stock-note {
		font-size: var(--text-sm);
		color: var(--coral-ink);
	}

	.actions {
		display: grid;
		gap: var(--space-2);
		position: sticky;
		bottom: calc(-1 * var(--space-5));
		margin: 0 calc(-1 * var(--space-4)) calc(-1 * var(--space-5));
		padding: var(--space-3) var(--space-4) var(--space-5);
		background: var(--surface-raised);
	}

	.hint {
		font-size: var(--text-sm);
		color: var(--cream-muted);
		text-align: center;
	}

	@media (min-width: 768px) {
		:global(.variant-sheet) {
			inset: 50% auto auto 50%;
			transform: translate(-50%, -50%);
			width: min(880px, calc(100vw - 2 * var(--space-6)));
			max-height: min(680px, 90dvh);
			grid-template-columns: 5fr 6fr;
			gap: var(--space-6);
			padding: var(--space-6);
			border-radius: var(--radius-sheet);
			animation: dialog-in var(--dur-slow) var(--ease-out);
		}

		.media {
			width: 100%;
		}

		.actions {
			position: static;
			margin: 0;
			padding: 0;
		}
	}

	@keyframes fade-in {
		from {
			opacity: 0;
		}
	}

	@keyframes sheet-up {
		from {
			transform: translateY(100%);
		}
	}

	@keyframes dialog-in {
		from {
			opacity: 0;
			transform: translate(-50%, -46%) scale(0.97);
		}
	}
</style>
