<script lang="ts">
	import { onMount } from 'svelte';
	import { orders } from '#lib/state/order.svelte.ts';
	import { formatINR } from '#lib/utils/format.ts';

	// Screen 05: Success. A minimal receipt for now; the full screen comes next.
	onMount(() => orders.load());
</script>

<h1>We received your payment, thanks!</h1>
{#if orders.last}
	<p>
		Order {orders.last.id} · {formatINR(orders.last.breakdown.amountPayable)} · {orders.last
			.paymentLabel}
	</p>
{/if}
