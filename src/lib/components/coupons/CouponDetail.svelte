<script lang="ts">
	import { Copy, X } from '@lucide/svelte';
	import { Dialog } from 'bits-ui';
	import { toast } from 'svelte-sonner';
	import { resolve } from '$app/paths';
	import Button from '#lib/components/ui/Button.svelte';
	import { couponIndex, lockedReason } from '#lib/utils/coupon-copy.ts';
	import { formatDayMonth, formatINR } from '#lib/utils/format.ts';
	import type { CouponEntry } from './types';

	/*
	 * The picked card, flipped over into a full, readable coupon. A centred
	 * dialog with a rotateY "flip" on open (CSS, so reduced motion turns it off).
	 * On phones the same content arrives as a bottom sheet.
	 * Locked coupons open read-only, with what to do next.
	 */
	interface Props {
		entry: CouponEntry;
		open: boolean;
		onapply: (code: string) => void;
	}

	let { entry, open = $bindable(), onapply }: Props = $props();

	let { coupon, check } = $derived(entry);

	async function copyCode() {
		try {
			await navigator.clipboard.writeText(coupon.code);
			toast(`Copied ${coupon.code}`);
		} catch {
			// Clipboard can be blocked (permissions, insecure context): say so plainly.
			toast(`Couldn’t copy. The code is ${coupon.code}.`);
		}
	}
</script>

<Dialog.Root bind:open>
	<Dialog.Portal>
		<Dialog.Overlay class="coupon-overlay" />
		<Dialog.Content class="coupon-detail">
			<div class="face">
				<div class="head">
					<span class="index">{couponIndex(coupon)}</span>
					<Dialog.Close class="close" aria-label="Close">
						<X size={22} aria-hidden="true" />
					</Dialog.Close>
				</div>

				<Dialog.Title class="detail-title">{coupon.title}</Dialog.Title>
				<p class="code">{coupon.code}</p>
				<Dialog.Description class="desc">{coupon.description}</Dialog.Description>

				{#if check.ok}
					<p class="saving">Saves you {formatINR(entry.discount)} on this bag</p>
				{:else}
					<p class="reason" role="status">{lockedReason(coupon, check)}</p>
				{/if}

				<details class="terms">
					<summary>Terms</summary>
					<ul>
						<li>Minimum order {formatINR(coupon.minOrder)}, before delivery.</li>
						{#if coupon.maxDiscount !== undefined}
							<li>Saves at most {formatINR(coupon.maxDiscount)}.</li>
						{/if}
						<li>Valid till {formatDayMonth(new Date(coupon.expiresAt))}.</li>
						<li>One coupon per order. A new one replaces the old.</li>
					</ul>
				</details>

				<div class="actions">
					{#if check.ok}
						<Button variant="secondary" onclick={copyCode}>
							<Copy size={18} aria-hidden="true" /> Copy code
						</Button>
						{#if entry.applied}
							<Button disabled>Applied</Button>
						{:else}
							<Button onclick={() => onapply(coupon.code)}>Apply</Button>
						{/if}
					{:else}
						<Button href={resolve('/bag')} variant="secondary">Back to bag</Button>
					{/if}
				</div>
			</div>
		</Dialog.Content>
	</Dialog.Portal>
</Dialog.Root>

<style>
	:global(.coupon-overlay) {
		position: fixed;
		inset: 0;
		z-index: 80;
		background: rgb(0 0 0 / 65%);
		animation: overlay-in var(--dur-base) var(--ease-out);
	}

	:global(.coupon-detail) {
		position: fixed;
		z-index: 90;
		inset: auto 0 0 0;
		max-height: 90dvh;
		overflow-y: auto;
		padding: var(--space-3);
		perspective: 1200px;
		animation: sheet-up var(--dur-slow) var(--ease-out);
	}

	.face {
		display: grid;
		gap: var(--space-3);
		padding: var(--space-5);
		border: 2px solid var(--cream);
		border-radius: var(--radius-sheet);
		background: var(--cream);
		color: var(--night);
	}

	.head {
		display: flex;
		justify-content: space-between;
		align-items: start;
	}

	.index {
		font-family: var(--font-display);
		font-style: italic;
		font-weight: 700;
		font-size: var(--text-2xl);
		line-height: 1;
		color: #c8382e;
	}

	:global(.coupon-detail .close) {
		display: grid;
		place-items: center;
		width: var(--tap-target);
		height: var(--tap-target);
		border: 0;
		border-radius: var(--radius-pill);
		background: rgb(18 18 20 / 10%);
		color: var(--night);
		cursor: pointer;
	}

	:global(.detail-title) {
		margin: 0;
		font-family: var(--font-display);
		font-style: italic;
		font-size: var(--text-xl);
	}

	.code {
		justify-self: start;
		padding: var(--space-1) var(--space-3);
		border: 2px dashed var(--night);
		border-radius: var(--radius-input);
		font-weight: 800;
		letter-spacing: 0.06em;
	}

	:global(.coupon-detail .desc) {
		margin: 0;
		color: #4a4640;
	}

	.saving {
		font-weight: 700;
		color: #2e6b47; /* deep green: readable on the cream card */
	}

	.reason {
		font-weight: 700;
		color: #8a2a22;
	}

	.terms summary {
		min-height: var(--tap-target);
		display: flex;
		align-items: center;
		font-weight: 700;
		cursor: pointer;
	}

	.terms ul {
		margin: 0;
		padding-left: var(--space-5);
		color: #4a4640;
		font-size: var(--text-sm);
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-3);
		justify-content: end;
		margin-top: var(--space-2);
	}

	/* The cream face needs a dark focus ring; yellow would vanish on it. */
	.face :global(:focus-visible) {
		outline-color: var(--night);
	}

	/* Secondary buttons are drawn for dark backgrounds; adjust on the cream card. */
	.face :global(.btn.secondary) {
		color: var(--night);
		border-color: var(--night);
	}
	.face :global(.btn.secondary:hover) {
		background: rgb(18 18 20 / 8%);
	}

	@media (min-width: 768px) {
		:global(.coupon-detail) {
			inset: 50% auto auto 50%;
			width: min(460px, calc(100vw - 48px));
			padding: 0;
			transform: translate(-50%, -50%);
			animation: none;
		}

		/* The flip: the card turns from edge-on to face-up. */
		.face {
			animation: flip-in var(--dur-slow) var(--ease-out);
			transform-origin: center;
		}
	}

	@keyframes overlay-in {
		from {
			opacity: 0;
		}
	}

	@keyframes sheet-up {
		from {
			transform: translateY(100%);
		}
	}

	@keyframes flip-in {
		from {
			transform: rotateY(90deg) scale(0.9);
		}
	}
</style>
