<script lang="ts">
	import { couponIndex, couponLabel, lockedReason } from '#lib/utils/coupon-copy.ts';
	import { formatDayMonth, formatINR } from '#lib/utils/format.ts';
	import type { CouponEntry } from './types';

	/*
	 * A coupon drawn as a playing card: the discount as the corner index
	 * (top-left, and upside down bottom-right), the code in a dashed box in the
	 * middle. Locked cards are desaturated AND print their reason, so the state
	 * is never shown by colour alone.
	 */
	interface Props {
		entry: CouponEntry;
		onopen: (entry: CouponEntry) => void;
		/** 'flat' is the wide row used by the list view. */
		layout?: 'card' | 'flat';
	}

	let { entry, onopen, layout = 'card' }: Props = $props();

	let { coupon, check } = $derived(entry);
	let locked = $derived(!check.ok);
</script>

<button
	type="button"
	class={['coupon', layout, { locked, best: entry.best, applied: entry.applied }]}
	aria-label={couponLabel(coupon, check)}
	onclick={() => onopen(entry)}
>
	<span class="index top" aria-hidden="true">{couponIndex(coupon)}</span>

	<span class="middle">
		{#if entry.applied}
			<span class="tag applied-tag">Applied</span>
		{:else if entry.best}
			<span class="tag">Best offer</span>
		{/if}
		<span class="code">{coupon.code}</span>
		<span class="title">{coupon.title}</span>
		{#if check.ok}
			<span class="meta">
				Min {formatINR(coupon.minOrder)} · till {formatDayMonth(new Date(coupon.expiresAt))}
			</span>
		{:else}
			<span class="reason">{lockedReason(coupon, check)}</span>
		{/if}
	</span>

	<span class="index bottom" aria-hidden="true">{couponIndex(coupon)}</span>
</button>

<style>
	.coupon {
		position: relative;
		display: grid;
		grid-template-rows: auto 1fr auto;
		width: var(--card-w, 150px);
		height: var(--card-h, 212px);
		padding: var(--space-2);
		border: 2px solid var(--cream);
		border-radius: 12px;
		background: var(--cream);
		color: var(--night);
		text-align: center;
		cursor: pointer;
		box-shadow: 0 6px 16px rgb(0 0 0 / 45%);
	}

	.index {
		font-family: var(--font-display);
		font-style: italic;
		font-weight: 700;
		font-size: var(--text-lg);
		line-height: 1;
		color: #c8382e; /* a deeper coral: 5.2:1 on the cream card face */
	}

	.top {
		justify-self: start;
	}

	.bottom {
		justify-self: end;
		transform: rotate(180deg);
	}

	.middle {
		display: grid;
		align-content: center;
		justify-items: center;
		gap: var(--space-1);
	}

	.code {
		padding: 2px var(--space-2);
		border: 1.5px dashed var(--night);
		border-radius: 4px;
		font-weight: 800;
		font-size: var(--text-sm);
		letter-spacing: 0.04em;
	}

	.title {
		font-weight: 700;
		font-size: var(--text-xs);
		line-height: 1.3;
	}

	.meta,
	.reason {
		font-size: 11px;
		line-height: 1.3;
		color: #4a4640;
	}

	.reason {
		font-weight: 700;
		color: #8a2a22;
	}

	.tag {
		padding: 1px var(--space-2);
		border-radius: var(--radius-pill);
		background: var(--coral);
		color: var(--on-coral);
		font-size: 10px;
		font-weight: 800;
		text-transform: uppercase;
		letter-spacing: 0.06em;
	}

	.applied-tag {
		background: var(--note-green);
	}

	/* The best offer glows coral, as the design doc asks. */
	.best {
		box-shadow:
			0 0 0 3px var(--coral),
			0 0 28px rgb(255 90 78 / 55%);
	}

	/* Locked: half saturation and dimmer, plus the reason text above. */
	.locked {
		filter: saturate(0.5) brightness(0.8);
	}

	/* ---- list view ---- */
	.flat {
		width: 100%;
		height: auto;
		min-height: 96px;
		grid-template-columns: 72px 1fr;
		grid-template-rows: auto;
		align-items: center;
		gap: var(--space-3);
		padding: var(--space-3) var(--space-4);
		text-align: left;
		box-shadow: none;
	}

	.flat .index {
		font-size: var(--text-xl);
	}

	.flat .bottom {
		display: none;
	}

	.flat .middle {
		justify-items: start;
	}
</style>
