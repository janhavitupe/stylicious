<script lang="ts">
	import { resolve } from '$app/paths';
	import Button from '#lib/components/ui/Button.svelte';
</script>

<div class="empty">
	<!-- A hand holding an empty Stylicious bag upside down, in the house style:
	     flat fills from the tokens, 2px cream outline. -->
	<svg viewBox="0 0 200 200" aria-hidden="true">
		<!-- bag, upside down: the handle hangs below -->
		<path class="fill-coral" d="M58 40 H142 L134 118 H66 Z" />
		<path class="line" d="M84 118 Q84 146 100 146 Q116 146 116 118" />
		<text x="100" y="84" class="mark">S.</text>
		<!-- hand gripping the bag's bottom edge from above -->
		<path class="fill-cream" d="M70 20 Q70 8 82 8 H126 Q140 8 140 22 V40 H70 Z" />
		<path class="line" d="M92 8 V30 M108 8 V30 M124 10 V30" />
		<path class="fill-cream" d="M140 26 Q156 22 160 34 Q162 44 146 46 L140 46 Z" />
		<!-- dashed "nothing falling out" lines -->
		<path class="dash" d="M86 160 V176 M100 156 V184 M114 160 V176" />
	</svg>
	<h1>Your bag is feeling light.</h1>
	<p>Everything you add shows up here, with the price worked out for you.</p>
	<Button href={resolve('/')}>Start shopping</Button>
</div>

<style>
	.empty {
		display: grid;
		justify-items: center;
		gap: var(--space-3);
		padding: var(--space-6) var(--space-4) var(--space-7);
		text-align: center;
	}

	svg {
		width: 180px;
		margin-bottom: var(--space-2);
	}

	.line,
	.fill-coral,
	.fill-cream {
		stroke: var(--cream);
		stroke-width: 2px;
		stroke-linejoin: round;
		stroke-linecap: round;
	}

	.line {
		fill: none;
	}
	.fill-coral {
		fill: var(--coral);
	}
	.fill-cream {
		fill: var(--surface-raised);
	}

	.mark {
		fill: var(--night);
		font-family: var(--font-display);
		font-style: italic;
		font-weight: 700;
		font-size: 30px;
		text-anchor: middle;
	}

	.dash {
		fill: none;
		stroke: var(--cream-muted);
		stroke-width: 2px;
		stroke-linecap: round;
		stroke-dasharray: 3 6;
	}

	h1 {
		font-family: var(--font-display);
		font-style: italic;
		font-size: var(--text-xl);
	}

	p {
		max-width: 34ch;
		margin-bottom: var(--space-2);
		color: var(--cream-muted);
	}
</style>
