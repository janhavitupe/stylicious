<script lang="ts">
	import { Copy } from '@lucide/svelte';
	import { toast } from 'svelte-sonner';
	import type { Order } from '#lib/domain/order.ts';
	import { formatDateTime, formatDeliveryDate, formatINR } from '#lib/utils/format.ts';

	/* The receipt facts. Read from the saved order, never the live bag. */
	let { order }: { order: Order } = $props();

	let address = $derived(order.address);

	// "20 Dec 2026, 12:41 am": on narrow screens break after the comma, never inside the time.
	let [day, time] = $derived(formatDateTime(new Date(order.placedAt)).split(', '));

	async function copyId() {
		try {
			await navigator.clipboard.writeText(order.id);
			toast(`Copied ${order.id}`);
		} catch {
			toast(`Couldn’t copy. Your order ID is ${order.id}.`);
		}
	}
</script>

<dl class="receipt">
	<div class="row">
		<dt>Order ID</dt>
		<dd class="id">
			<span>{order.id}</span>
			<button type="button" class="copy no-print" onclick={copyId} aria-label="Copy order ID">
				<Copy size={18} aria-hidden="true" />
			</button>
		</dd>
	</div>
	<div class="row">
		<dt>Amount paid</dt>
		<dd class="amount">{formatINR(order.breakdown.amountPayable)}</dd>
	</div>
	<div class="row">
		<dt>Payment method</dt>
		<dd>{order.paymentLabel}</dd>
	</div>
	<div class="row">
		<dt>Date and time</dt>
		<dd>
			<span class="nowrap">{day},</span> <span class="nowrap">{time}</span>
		</dd>
	</div>
	<div class="row">
		<dt>Estimated delivery</dt>
		<dd>
			{formatDeliveryDate(new Date(order.deliveryBy))}
			<span class="note">4 working days, skipping Sundays</span>
		</dd>
	</div>
	<div class="row">
		<dt>Delivering to</dt>
		<dd>
			{address.name}<br />
			<span class="note">
				{address.line1}, {address.line2}, {address.city}, {address.state}
				{address.pin}
			</span>
		</dd>
	</div>
</dl>

<style>
	.receipt {
		display: grid;
		margin: 0;
	}

	.row {
		display: grid;
		grid-template-columns: auto 1fr;
		gap: var(--space-4);
		padding: var(--space-3) 0;
		border-bottom: 1px dashed var(--line);
	}

	.row:last-child {
		border-bottom: 0;
	}

	dt {
		color: var(--cream-muted);
		white-space: nowrap;
	}

	dd {
		margin: 0;
		text-align: right;
		overflow-wrap: anywhere;
	}

	.id {
		display: flex;
		align-items: center;
		justify-content: flex-end;
		gap: var(--space-1);
		font-weight: 800;
		letter-spacing: 0.04em;
		font-variant-numeric: tabular-nums;
	}

	.copy {
		display: grid;
		place-items: center;
		width: var(--tap-target);
		height: var(--tap-target);
		margin: calc(var(--space-3) * -1) calc(var(--space-2) * -1) calc(var(--space-3) * -1) 0;
		border: 0;
		border-radius: var(--radius-pill);
		background: none;
		color: var(--cream);
		cursor: pointer;
	}

	.copy:hover {
		background: var(--surface-raised);
	}

	.amount {
		font-size: var(--text-lg);
		font-weight: 800;
		font-variant-numeric: tabular-nums;
	}

	.nowrap {
		white-space: nowrap;
	}

	.note {
		display: block;
		color: var(--cream-muted);
		font-size: var(--text-sm);
	}
</style>
