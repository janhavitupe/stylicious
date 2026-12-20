<script lang="ts">
	import { LayoutGrid, List } from '@lucide/svelte';
	import { toast } from 'svelte-sonner';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import CouponCard from '#lib/components/coupons/CouponCard.svelte';
	import CouponCodeInput from '#lib/components/coupons/CouponCodeInput.svelte';
	import CouponDetail from '#lib/components/coupons/CouponDetail.svelte';
	import CouponFan from '#lib/components/coupons/CouponFan.svelte';
	import type { CouponEntry } from '#lib/components/coupons/types.ts';
	import { COUPONS } from '#lib/data/catalogue.ts';
	import { bestOffer, findCoupon, normaliseCode, splitCoupons } from '#lib/domain/coupons.ts';
	import { cart } from '#lib/state/cart.svelte.ts';
	import { appliedMessage, codeError } from '#lib/utils/coupon-copy.ts';
	import { flyToBag } from '#lib/utils/fly-to-bag.ts';
	import { formatINR } from '#lib/utils/format.ts';

	// Screen 03: Coupons, as a hand of playing cards.

	// Route guard: there is nothing to discount in an empty bag. Wait for the
	// saved bag to load first, or a refresh would always bounce to /bag.
	$effect(() => {
		if (cart.ready && cart.lines.length === 0) {
			void goto(resolve('/bag'), { replaceState: true });
		}
	});

	let view = $state<'fan' | 'list'>('fan');
	// Phones show one hand at a time, picked with these tabs. Desktop shows both.
	let tab = $state<'available' | 'locked'>('available');

	let detail = $state<CouponEntry | null>(null);
	let detailOpen = $state(false);

	let split = $derived(splitCoupons(COUPONS, cart.subtotal, new Date()));
	let best = $derived(bestOffer(COUPONS, cart.subtotal, new Date()));

	let available = $derived<CouponEntry[]>(
		split.available.map(({ coupon, discount }) => ({
			coupon,
			check: { ok: true },
			discount,
			best: coupon.code === best?.code,
			applied: coupon.code === cart.appliedCode
		}))
	);

	let locked = $derived<CouponEntry[]>(
		split.unavailable.map(({ coupon, check }) => ({
			coupon,
			check,
			discount: 0,
			best: false,
			applied: false
		}))
	);

	function open(entry: CouponEntry) {
		detail = entry;
		detailOpen = true;
	}

	/** Applies a code and returns to the bag. Returns an error message, or null on success. */
	function apply(raw: string): string | null {
		const typed = normaliseCode(raw);
		const previous = cart.appliedCode;
		const check = cart.applyCoupon(typed);
		const error = codeError(typed, findCoupon(COUPONS, typed), check);
		if (error) return error;

		// The card flies from the Apply button to the bag, then we follow it there.
		const from = document.activeElement;
		const code = cart.appliedCode ?? typed;
		detailOpen = false;
		toast(appliedMessage(typed, cart.couponDiscount, previous));
		void flyToBag(from, { label: code }).then(() => goto(resolve('/bag')));
		return null;
	}
</script>

{#if cart.ready && cart.lines.length > 0}
	<div class="top">
		<div>
			<h1>Pick a card</h1>
			<p class="sub">
				Bag subtotal <strong>{formatINR(cart.subtotal)}</strong> · one coupon per order
			</p>
		</div>

		<div class="view-toggle" role="group" aria-label="Show coupons as">
			<button type="button" aria-pressed={view === 'fan'} onclick={() => (view = 'fan')}>
				<LayoutGrid size={18} aria-hidden="true" /> Cards
			</button>
			<button type="button" aria-pressed={view === 'list'} onclick={() => (view = 'list')}>
				<List size={18} aria-hidden="true" /> List
			</button>
		</div>
	</div>

	{#if view === 'fan'}
		<div class="tabs" role="group" aria-label="Which coupons">
			<button type="button" aria-pressed={tab === 'available'} onclick={() => (tab = 'available')}>
				Play now ({available.length})
			</button>
			<button type="button" aria-pressed={tab === 'locked'} onclick={() => (tab = 'locked')}>
				Locked ({locked.length})
			</button>
		</div>

		<!-- The card table: two hands reach in from opposite corners (see the sketch). -->
		<div class="table">
			<section
				class={['hand-section', 'play', { active: tab === 'available' }]}
				aria-labelledby="play-title"
			>
				<h2 id="play-title" class="hand-label">Play now</h2>
				{#if available.length > 0}
					<CouponFan entries={available} side="left" label="Coupons you can use" onopen={open} />
				{:else}
					<p class="none">No coupons fit this bag yet. Add a little more to unlock one.</p>
				{/if}
			</section>

			<section
				class={['hand-section', 'locked', { active: tab === 'locked' }]}
				aria-labelledby="locked-title"
			>
				<h2 id="locked-title" class="hand-label">Locked</h2>
				{#if locked.length > 0}
					<CouponFan entries={locked} side="right" label="Locked coupons" onopen={open} />
				{:else}
					<p class="none">Every coupon is open to you.</p>
				{/if}
			</section>
		</div>
	{:else}
		<!-- The plain list: same coupons, same actions, easiest to scan and to use with a screen reader. -->
		<section aria-labelledby="list-play">
			<h2 id="list-play">Play now</h2>
			<ul class="list">
				{#each available as entry (entry.coupon.code)}
					<li><CouponCard {entry} onopen={open} layout="flat" /></li>
				{/each}
			</ul>
		</section>
		<section aria-labelledby="list-locked">
			<h2 id="list-locked">Locked</h2>
			<ul class="list">
				{#each locked as entry (entry.coupon.code)}
					<li><CouponCard {entry} onopen={open} layout="flat" /></li>
				{/each}
			</ul>
		</section>
	{/if}

	<div class="manual">
		<CouponCodeInput onapply={apply} />
	</div>

	{#if detail}
		{#key detail.coupon.code}
			<CouponDetail entry={detail} bind:open={detailOpen} onapply={apply} />
		{/key}
	{/if}
{/if}

<style>
	.top {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: end;
		gap: var(--space-4);
		margin-bottom: var(--space-5);
	}

	h1 {
		font-family: var(--font-display);
		font-style: italic;
		font-size: var(--text-2xl);
		line-height: 1.1;
	}

	.sub {
		margin-top: var(--space-2);
		color: var(--cream-muted);
	}

	.sub strong {
		color: var(--cream);
	}

	h2 {
		font-family: var(--font-display);
		font-style: italic;
		font-size: var(--text-xl);
		margin-bottom: var(--space-3);
	}

	.view-toggle,
	.tabs {
		display: inline-flex;
		padding: 4px;
		border: 1px solid var(--line);
		border-radius: var(--radius-pill);
		background: var(--surface);
	}

	.view-toggle button,
	.tabs button {
		display: inline-flex;
		align-items: center;
		gap: var(--space-2);
		min-height: 40px;
		padding: 0 var(--space-4);
		border: 0;
		border-radius: var(--radius-pill);
		background: transparent;
		color: var(--cream-muted);
		font-weight: 700;
		cursor: pointer;
	}

	.view-toggle button[aria-pressed='true'],
	.tabs button[aria-pressed='true'] {
		background: var(--cream);
		color: var(--night);
	}

	.tabs {
		margin-bottom: var(--space-4);
	}

	/* The card table. It clips the sleeves, so the arms seem to reach in from outside. */
	.table {
		position: relative;
		height: 300px;
		overflow: hidden;
		border: 1px solid var(--line);
		border-radius: var(--radius-card);
		background:
			radial-gradient(ellipse at 50% 45%, rgb(255 90 78 / 0.07), transparent 65%), var(--surface);
	}

	.hand-section {
		display: none;
	}

	.hand-section.active {
		display: block;
	}

	/* On phones the tab already names the hand, so its label is for screen readers only. */
	.hand-label {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip: rect(0 0 0 0);
	}

	.none {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		padding: var(--space-6);
		color: var(--cream-muted);
		text-align: center;
	}

	.list {
		display: grid;
		gap: var(--space-3);
		margin: 0 0 var(--space-6);
		padding: 0;
		list-style: none;
	}

	.manual {
		margin-top: var(--space-6);
		padding-top: var(--space-5);
		border-top: 1px solid var(--line);
	}

	@media (min-width: 900px) {
		.tabs {
			display: none;
		}

		.table {
			height: 620px;
		}

		.hand-section,
		.hand-section.active {
			display: block;
		}

		/* Each half of the table owns its empty message. */
		.play .none {
			inset: 0 50% 50% 0;
		}
		.locked .none {
			inset: 50% 0 0 50%;
		}

		.hand-label {
			width: auto;
			height: auto;
			overflow: visible;
			clip: auto;
			font-size: var(--text-2xl);
		}

		.play .hand-label {
			top: var(--space-6);
			left: 56%;
		}

		.locked .hand-label {
			bottom: var(--space-6);
			right: 56%;
		}
	}
</style>
