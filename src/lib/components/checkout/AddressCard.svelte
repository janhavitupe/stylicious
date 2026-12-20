<script lang="ts">
	import type { Address } from '#lib/domain/types.ts';

	/*
	 * One address, as text. Spans rather than paragraphs so it can sit inside
	 * the radio buttons of the address picker.
	 */
	let { address }: { address: Address } = $props();

	let phone = $derived(`+91 ${address.mobile.slice(0, 5)} ${address.mobile.slice(5)}`);
</script>

<span class="address">
	<span class="top">
		<span class="tag">{address.label === 'home' ? 'Home' : 'Work'}</span>
		<strong>{address.name}</strong>
	</span>
	<span>{address.line1}, {address.line2}</span>
	<span>{address.city}, {address.state} {address.pin}</span>
	<span class="phone">{phone}</span>
</span>

<style>
	.address {
		display: grid;
		gap: 2px;
		text-align: left;
		line-height: 1.5;
	}

	.top {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		margin-bottom: var(--space-1);
	}

	.tag {
		padding: 1px var(--space-2);
		border: 1px solid var(--cream-muted);
		border-radius: var(--radius-pill);
		font-size: var(--text-xs);
		font-weight: 700;
		letter-spacing: 0.06em;
		text-transform: uppercase;
	}

	.phone {
		color: var(--cream-muted);
		font-variant-numeric: tabular-nums;
	}
</style>
