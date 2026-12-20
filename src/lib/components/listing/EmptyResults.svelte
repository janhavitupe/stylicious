<script lang="ts">
	import Button from '#lib/components/ui/Button.svelte';

	let { onclear }: { onclear: () => void } = $props();
</script>

<div class="empty">
	<!-- An empty hanger, in the house style: 2px cream outline, flat shapes. -->
	<svg viewBox="0 0 160 120" aria-hidden="true">
		<path class="line" d="M80 46 V38 Q94 36 94 24 Q94 12 81 12 Q69 12 68 23" />
		<path class="line" d="M80 46 L20 86 H140 Z" />
		<path class="line dash" d="M30 100 H130" />
	</svg>
	<h2>Nothing matches those filters</h2>
	<p>Try fewer filters, or a different search.</p>
	<Button variant="secondary" onclick={onclear}>Clear filters</Button>
</div>

<style>
	.empty {
		display: grid;
		justify-items: center;
		gap: var(--space-3);
		padding: var(--space-7) var(--space-4);
		text-align: center;
	}

	svg {
		width: 160px;
		margin-bottom: var(--space-2);
	}

	.line {
		fill: none;
		stroke: var(--cream);
		stroke-width: 2px;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.dash {
		stroke: var(--cream-muted);
		stroke-dasharray: 6 8;
	}

	h2 {
		font-family: var(--font-display);
		font-style: italic;
		font-size: var(--text-xl);
	}

	p {
		color: var(--cream-muted);
	}
</style>
