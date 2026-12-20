<script lang="ts">
	import { ChevronRight, TicketPercent } from '@lucide/svelte';
	import { toast } from 'svelte-sonner';
	import { resolve } from '$app/paths';
	import { cart } from '#lib/state/cart.svelte.ts';
	import { formatINR } from '#lib/utils/format.ts';

	/* Applied coupon as a little playing-card chip with Remove, or a link to the Coupons screen. */

	function remove() {
		const code = cart.appliedCode;
		cart.removeCoupon();
		if (code) toast(`${code} removed`);
	}
</script>

{#if cart.appliedCoupon}
	<div class="applied">
		<div class="card-chip" aria-hidden="true">%</div>
		<p>
			<strong>{cart.appliedCoupon.code}</strong>
			<span>You saved {formatINR(cart.couponDiscount)}</span>
		</p>
		<a class="change" href={resolve('/coupons')}>Change</a>
		<button type="button" class="remove" onclick={remove}>Remove</button>
	</div>
{:else}
	<a class="apply" href={resolve('/coupons')}>
		<TicketPercent size={20} aria-hidden="true" />
		<span>Apply a coupon</span>
		<ChevronRight size={18} aria-hidden="true" />
	</a>
{/if}

<style>
	.applied,
	.apply {
		display: flex;
		align-items: center;
		gap: var(--space-3);
		min-height: 56px;
		padding: var(--space-2) var(--space-3);
		border: 1px dashed var(--cream-muted);
		border-radius: var(--radius-input);
	}

	.apply {
		color: var(--cream);
		font-weight: 700;
		text-decoration: none;
	}

	.apply span {
		flex: 1;
	}

	.apply:hover {
		border-color: var(--cream);
		background: var(--surface-raised);
	}

	/* A tiny playing card, echoing the Coupons screen. */
	.card-chip {
		display: grid;
		place-items: center;
		flex-shrink: 0;
		width: 30px;
		height: 40px;
		border: 2px solid var(--cream);
		border-radius: 5px;
		background: var(--coral);
		color: var(--on-coral);
		font-weight: 800;
		transform: rotate(-6deg);
	}

	.applied p {
		flex: 1;
		display: grid;
		line-height: 1.3;
	}

	.applied span {
		font-size: var(--text-sm);
		color: var(--note-green);
	}

	.change,
	.remove {
		min-height: var(--tap-target);
		display: inline-flex;
		align-items: center;
		padding: 0 var(--space-2);
		border: 0;
		background: transparent;
		color: var(--coral-ink);
		font-size: var(--text-sm);
		font-weight: 700;
		cursor: pointer;
	}
</style>
