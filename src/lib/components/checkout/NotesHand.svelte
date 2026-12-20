<script lang="ts">
	/*
	 * The rupee-notes moment: the house hand holds a fan of invented
	 * "Stylicious" notes and counts them, each popping up in turn.
	 * When `dropped` is set (a failed payment), the front note falls away.
	 * Decorative only; the overlay's text says what is happening.
	 */
	let { dropped = false }: { dropped?: boolean } = $props();

	const ANGLES = [-24, -12, 0, 12, 24];
</script>

<svg class={['notes', { dropped }]} viewBox="0 0 220 210" aria-hidden="true">
	{#each ANGLES as angle, i (angle)}
		<g class="fan" style:--angle={`${angle}deg`}>
			<g class={['note', { front: i === ANGLES.length - 1 }]} style:--i={i}>
				<rect class="paper" x="72" y="16" width="76" height="124" rx="6" />
				<rect class="inner" x="78" y="22" width="64" height="112" rx="3" />
				<text class="brand" x="110" y="40">Stylicious</text>
				<circle class="seal" cx="110" cy="78" r="20" />
				<text class="rupee" x="110" y="87">₹</text>
				<text class="value" x="110" y="124">500</text>
			</g>
		</g>
	{/each}

	<!-- The same master hand as the coupon fan. -->
	<g transform="translate(0 58)">
		<path
			class="skin"
			d="M40 150 V92 Q40 64 66 58 L150 44 Q176 40 180 62 Q182 76 168 82 L120 92 Q178 88 190 104 Q198 120 176 126 L120 132 L110 150 Z"
		/>
		<path class="line" d="M120 92 Q100 96 96 110 M120 132 Q104 128 100 116" />
		<path class="cuff" d="M28 150 V112 Q28 100 40 98 H62 V150 Z" />
	</g>
</svg>

<style>
	.notes {
		display: block;
		width: 200px;
		height: auto;
		margin: 0 auto;
		overflow: visible;
	}

	/* Each note pivots about a point below the hand, so the fan opens in an arc. */
	.fan {
		transform-box: view-box;
		transform-origin: 110px 190px;
		transform: rotate(var(--angle));
	}

	/* Counting: one note at a time pops up, left to right, on a loop. */
	.note {
		animation: count 1.6s var(--ease-out) infinite;
		animation-delay: calc(var(--i) * 0.32s);
	}

	@keyframes count {
		0%,
		30%,
		100% {
			transform: translateY(0);
		}
		12% {
			transform: translateY(-14px);
		}
	}

	/* Failed: counting stops and the front note drops. */
	.dropped .note {
		animation: none;
	}

	.dropped .front {
		animation: drop 900ms var(--ease-out) forwards;
	}

	@keyframes drop {
		to {
			transform: translate(40px, 150px) rotate(70deg);
			opacity: 0;
		}
	}

	.paper {
		fill: var(--note-green);
		stroke: var(--cream);
		stroke-width: 2px;
	}

	.inner {
		fill: none;
		stroke: #2c5e43;
		stroke-width: 1px;
		stroke-dasharray: 3 3;
	}

	.brand {
		fill: #1f4532;
		font-family: var(--font-display);
		font-style: italic;
		font-size: 11px;
		font-weight: 700;
		text-anchor: middle;
	}

	.seal {
		fill: #a8dcbd;
		stroke: #2c5e43;
		stroke-width: 1.5px;
	}

	.rupee {
		fill: #1f4532;
		font-size: 26px;
		font-weight: 800;
		text-anchor: middle;
	}

	.value {
		fill: #1f4532;
		font-size: 13px;
		font-weight: 800;
		text-anchor: middle;
	}

	.skin {
		fill: #e8c4a0;
		stroke: var(--cream);
		stroke-width: 2px;
		stroke-linejoin: round;
	}

	.line {
		fill: none;
		stroke: #9a6e4a;
		stroke-width: 2px;
		stroke-linecap: round;
	}

	.cuff {
		fill: var(--bank-blue);
		stroke: var(--cream);
		stroke-width: 2px;
		stroke-linejoin: round;
	}
</style>
