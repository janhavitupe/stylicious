<script lang="ts">
	/*
	 * The dog money bank takes the payment. One 2.2 s timeline, played once:
	 *   0.0 s  coin hovers over the roof slot
	 *   0.3 s  coin drops in, squashing as it lands
	 *   0.7 s  the door swings open, the dog slides out on its tray
	 *   1.1 s  the dog has the coin; tail wags twice
	 *   1.7 s  the dog slides back, the door shuts, sparkles burst off the roof
	 * Every part is its own SVG group with a CSS animation over the same 2.2 s,
	 * so the keyframe percentages line up (1 s = 45.5%). Under reduced motion
	 * it shows one still frame instead: the dog peeking out, holding the coin.
	 * Decorative: the page heading says what happened.
	 */
	const SPARKS = [
		{ x: 64, y: 66, colour: 'coral' },
		{ x: 92, y: 30, colour: 'blue' },
		{ x: 158, y: 28, colour: 'coral' },
		{ x: 190, y: 50, colour: 'blue' },
		{ x: 125, y: 12, colour: 'coral' },
		{ x: 40, y: 98, colour: 'blue' },
		{ x: 262, y: 70, colour: 'coral' }
	];
</script>

<svg class="bank" viewBox="0 0 300 260" aria-hidden="true">
	<!-- Tray the whole bank stands on -->
	<rect class="blue" x="26" y="210" width="248" height="36" rx="16" />
	<circle class="cream" cx="236" cy="228" r="8" />

	<!-- Tower -->
	<rect class="cream" x="192" y="104" width="52" height="108" />
	<path class="blue" d="M186 108 Q218 62 250 108 Z" />
	<circle class="blue" cx="218" cy="74" r="5" />
	<rect class="glass" x="201" y="124" width="34" height="34" rx="3" />
	<path class="mullion" d="M218 124 V158 M201 141 H235" />
	<rect class="blue" x="187" y="166" width="62" height="9" rx="3" />
	<rect class="glass" x="203" y="182" width="30" height="24" rx="3" />
	<path class="mullion" d="M218 182 V206" />

	<!-- House -->
	<rect class="cream" x="56" y="116" width="138" height="96" />
	<rect class="glass" x="68" y="140" width="22" height="26" rx="3" />
	<rect class="glass" x="160" y="140" width="22" height="26" rx="3" />
	<path class="blue" d="M44 122 L125 56 L206 122 Z" />
	<rect class="slot" x="112" y="88" width="26" height="6" rx="3" />

	<!-- Doorway, then the dog inside it, then the door in front -->
	<rect class="doorway" x="98" y="146" width="54" height="66" rx="4" />
	<rect class="tray" x="94" y="206" width="62" height="8" rx="3" />

	<g class="dog">
		<path class="tail" d="M139 200 Q152 196 150 184" />
		<ellipse class="fur" cx="125" cy="200" rx="16" ry="11" />
		<circle class="fur" cx="125" cy="176" r="16" />
		<ellipse class="ear" cx="110" cy="178" rx="6" ry="11" transform="rotate(14 110 178)" />
		<ellipse class="ear" cx="140" cy="178" rx="6" ry="11" transform="rotate(-14 140 178)" />
		<circle class="ink" cx="119" cy="173" r="2.2" />
		<circle class="ink" cx="131" cy="173" r="2.2" />
		<ellipse class="ink" cx="125" cy="181" rx="3.2" ry="2.3" />
		<g class="held">
			<circle class="coin-face" cx="125" cy="191" r="7" />
			<text class="coin-mark small" x="125" y="194.5">S</text>
		</g>
	</g>

	<g class="door">
		<rect class="blue" x="98" y="146" width="54" height="66" rx="4" />
		<rect class="panel" x="105" y="153" width="40" height="22" rx="2" />
		<rect class="panel" x="105" y="182" width="40" height="22" rx="2" />
		<circle class="cream" cx="144" cy="180" r="3" />
	</g>

	<!-- The coin, hovering above the slot -->
	<g class="coin">
		<circle class="coin-face" cx="125" cy="36" r="12" />
		<text class="coin-mark" x="125" y="41">S</text>
	</g>

	{#each SPARKS as spark, i (i)}
		<g transform="translate({spark.x} {spark.y})">
			<path
				class={['spark', spark.colour]}
				style:animation-delay={`${i * 30}ms`}
				d="M0 -12 L3 -3 L12 0 L3 3 L0 12 L-3 3 L-12 0 L-3 -3 Z"
			/>
		</g>
	{/each}
</svg>

<style>
	.bank {
		display: block;
		width: min(300px, 80vw);
		height: auto;
		margin: 0 auto;
		overflow: visible;
		--timeline: 2.2s;
	}

	/* ---------- Shapes (house style: flat fills, 2px cream outline) ---------- */
	.blue,
	.cream,
	.glass,
	.fur {
		stroke: var(--cream);
		stroke-width: 2px;
		stroke-linejoin: round;
	}

	.blue {
		fill: var(--bank-blue);
	}

	.cream {
		fill: var(--cream);
	}

	.glass {
		fill: #cfe0ff;
		stroke: var(--bank-blue);
	}

	.mullion {
		stroke: var(--bank-blue);
		stroke-width: 2px;
	}

	.slot,
	.doorway {
		fill: var(--night);
	}

	.tray {
		fill: #2f6fe0;
		stroke: var(--cream);
		stroke-width: 1.5px;
	}

	.panel {
		fill: none;
		stroke: var(--cream);
		stroke-width: 1px;
		opacity: 0.6;
	}

	.fur {
		fill: #ffffff;
		stroke: #ffffff;
	}

	.ear,
	.ink {
		fill: #2a2a2e;
	}

	.tail {
		fill: none;
		stroke: #ffffff;
		stroke-width: 5px;
		stroke-linecap: round;
	}

	.coin-face {
		fill: #f4c542;
		stroke: #a87a12;
		stroke-width: 2px;
	}

	.coin-mark {
		fill: #6b4a00;
		font-family: var(--font-display);
		font-style: italic;
		font-size: 15px;
		font-weight: 800;
		text-anchor: middle;
	}

	.coin-mark.small {
		font-size: 9px;
	}

	.spark.coral {
		fill: var(--coral);
	}

	.spark.blue {
		fill: var(--bank-blue);
		stroke: none;
	}

	/* ---------- The timeline ---------- */
	.coin,
	.door,
	.dog,
	.held,
	.tail,
	.spark {
		animation-duration: var(--timeline);
		animation-timing-function: var(--ease-out);
		animation-fill-mode: both;
	}

	.coin {
		transform-box: fill-box;
		transform-origin: 50% 100%;
		animation-name: coin;
	}

	@keyframes coin {
		0%,
		13.6% {
			transform: translateY(0);
		}
		6.8% {
			transform: translateY(-4px);
		}
		24% {
			transform: translateY(52px);
			opacity: 1;
		}
		26% {
			transform: translateY(54px) scale(1.25, 0.6);
			opacity: 1;
		}
		29%,
		100% {
			transform: translateY(56px) scale(0.5);
			opacity: 0;
		}
	}

	/* The door turns on its left hinge: squeezing it towards the hinge reads as opening. */
	.door {
		transform-box: view-box;
		transform-origin: 98px 179px;
		animation-name: door;
	}

	@keyframes door {
		0%,
		32%,
		86%,
		100% {
			transform: scaleX(1);
		}
		41%,
		77% {
			transform: scaleX(0.12);
		}
	}

	/* Sliding out towards us: a little lower and a little bigger. */
	.dog {
		transform-box: view-box;
		transform-origin: 125px 212px;
		animation-name: dog;
	}

	@keyframes dog {
		0%,
		41%,
		84%,
		100% {
			transform: none;
		}
		50%,
		77% {
			transform: translateY(8px) scale(1.14);
		}
	}

	.held {
		animation-name: held;
	}

	@keyframes held {
		0%,
		49% {
			opacity: 0;
		}
		50%,
		100% {
			opacity: 1;
		}
	}

	.tail {
		transform-box: view-box;
		transform-origin: 139px 200px;
		animation-name: wag;
	}

	@keyframes wag {
		0%,
		50%,
		77%,
		100% {
			transform: rotate(0);
		}
		56%,
		68% {
			transform: rotate(28deg);
		}
		62%,
		74% {
			transform: rotate(-16deg);
		}
	}

	.spark {
		transform-box: fill-box;
		transform-origin: center;
		animation-name: spark;
	}

	@keyframes spark {
		0%,
		80% {
			transform: scale(0);
			opacity: 0;
		}
		89% {
			transform: scale(1.3) rotate(20deg);
			opacity: 1;
		}
		100% {
			transform: scale(0.4) rotate(45deg);
			opacity: 0;
		}
	}

	/* One still frame instead of the film: dog out, coin in its mouth. */
	@media (prefers-reduced-motion: reduce) {
		.coin,
		.door,
		.dog,
		.held,
		.tail,
		.spark {
			animation: none;
		}

		.coin,
		.spark {
			opacity: 0;
		}

		.door {
			transform: scaleX(0.12);
		}

		.dog {
			transform: translateY(8px) scale(1.14);
		}
	}
</style>
