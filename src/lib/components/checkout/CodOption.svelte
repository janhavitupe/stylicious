<script lang="ts">
	import { formatINR } from '#lib/utils/format.ts';

	/* Cash on delivery. Only reachable when the order is under the COD limit. */
	let { amount }: { amount: number } = $props();
</script>

<p class="cod">
	Pay in cash or by UPI when your order arrives. Please keep <strong>{formatINR(amount)}</strong> ready
	for the courier.
</p>

<style>
	.cod {
		color: var(--cream-muted);
	}

	strong {
		color: var(--cream);
	}
</style>
