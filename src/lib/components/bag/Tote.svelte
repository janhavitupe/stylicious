<script lang="ts">
	import type { Snippet } from 'svelte';

	/*
	 * The bag screen's centrepiece, after Janhavi's mockup: the items sit
	 * inside an illustrated maroon leather tote with stitched seams, two
	 * handles, tissue paper peeking over the rim and along the bottom, and a
	 * spade gift tag tied on with a coral bow.
	 *
	 * The body stretches to fit however many items are inside (its outline
	 * keeps a constant stroke width), while the handles, rim, tissue and tag
	 * keep their shapes. All of it is decoration around ordinary content.
	 */
	let { children }: { children: Snippet } = $props();
</script>

<div class="tote">
	<!-- Handles, rivets and the tag: fixed shapes above the body. -->
	<svg class="handles" viewBox="0 0 400 200" aria-hidden="true">
		<!-- back handle, behind the rim -->
		<path class="piping" d="M104 196 C104 56 296 56 296 196" />
		<path class="strap back" d="M104 196 C104 56 296 56 296 196" />
		<path class="stitch" d="M104 196 C104 56 296 56 296 196" />
		<!-- front handle, riveted onto the front below the rim -->
		<path class="piping" d="M70 196 C76 10 324 10 330 196" />
		<path class="strap" d="M70 196 C76 10 324 10 330 196" />
		<path class="stitch" d="M70 196 C76 10 324 10 330 196" />
		<circle class="rivet" cx="71" cy="188" r="7" />
		<circle class="rivet" cx="329" cy="188" r="7" />
	</svg>

	<div class="body">
		<svg class="leather" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
			<defs>
				<linearGradient id="tote-leather" x1="0" y1="0" x2="0.4" y2="1">
					<stop offset="0" stop-color="#5e2329" />
					<stop offset="0.55" stop-color="#4a1b21" />
					<stop offset="1" stop-color="#36131a" />
				</linearGradient>
			</defs>
			<path
				class="outline"
				fill="url(#tote-leather)"
				d="M6 1.5 Q50 -0.5 94 1.5 Q98 40 97.5 92 Q97.5 99 90 99.2 L10 99.2 Q2.5 99 2.5 92 Q2 40 6 1.5 Z"
			/>
			<path
				class="seam"
				d="M8.5 4 Q50 2.5 91.5 4 Q95 40 94.6 91 Q94.5 96.4 89 96.6 L11 96.6 Q5.5 96.4 5.4 91 Q5 40 8.5 4 Z"
			/>
		</svg>

		<!-- The open rim: the dark inside of the bag, seen over the front edge. -->
		<svg class="rim" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">
			<path class="rim-inside" d="M6 2 Q50 -1 94 2 L93 30 Q50 22 7 30 Z" />
			<path class="rim-edge" d="M7 30 Q50 22 93 30" />
		</svg>

		<!-- Tissue paper peaking over the rim and gathered along the bottom. -->
		<svg class="tissue top" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true">
			<path
				class="paper dark"
				d="M7 30 L14 12 L22 22 L31 6 L40 20 L52 8 L61 21 L72 7 L82 19 L93 10 L93 30 Z"
			/>
			<path
				class="paper"
				d="M7 30 L12 20 L20 26 L28 15 L38 25 L47 16 L58 26 L68 14 L79 25 L88 17 L93 24 L93 30 Z"
			/>
		</svg>
		<svg class="tissue bottom" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true">
			<path
				class="paper dark"
				d="M5 30 L5 12 L13 4 L22 14 L33 2 L44 13 L55 3 L66 14 L77 4 L88 13 L95 6 L95 30 Z"
			/>
			<path
				class="paper"
				d="M5 30 L5 20 L12 13 L21 22 L31 11 L42 21 L53 12 L64 22 L75 12 L86 21 L95 14 L95 30 Z"
			/>
		</svg>

		<!-- Gift tag with a spade, tied to the right rivet with a coral bow. -->
		<svg class="tag" viewBox="0 0 90 120" aria-hidden="true">
			<path class="string" d="M12 4 C20 20 30 30 44 40" />
			<path class="bow" d="M10 6 C-6 -6 -8 18 10 8 C26 -2 30 20 10 8 M10 8 L2 26 M10 8 L18 28" />
			<path class="card" d="M40 34 L62 26 L86 92 L56 104 L32 42 Z" />
			<circle class="hole" cx="47" cy="38" r="3.5" />
			<path
				class="spade"
				d="M59 58 C52 68 46 72 49 79 C51 84 56 84 58 80 L55 89 H65 L61 79 C64 83 69 82 70 77 C72 70 64 66 59 58 Z"
			/>
		</svg>

		<div class="inside">
			{@render children()}
		</div>
	</div>

	<!-- Little "new!" strokes, as in the mockup. -->
	<svg class="spark one" viewBox="0 0 40 40" aria-hidden="true">
		<path d="M6 30 L16 24 M14 6 L20 20 M28 4 L26 18" />
	</svg>
	<svg class="spark two" viewBox="0 0 40 40" aria-hidden="true">
		<path d="M30 4 L22 16 M36 22 L22 22 M32 36 L22 28" />
	</svg>
</div>

<style>
	.tote {
		position: relative;
		padding-top: 72px;
		filter: drop-shadow(0 0 22px rgb(255 190 150 / 0.12));
	}

	/* Above the rim and tissue (the straps are riveted onto the front), below the items. */
	.handles {
		position: absolute;
		top: 0;
		left: 50%;
		z-index: 1;
		width: min(72%, 470px);
		height: auto;
		transform: translateX(-50%);
		overflow: visible;
		pointer-events: none;
	}

	.piping {
		fill: none;
		stroke: #e9cfa8;
		stroke-width: 27px;
	}

	.strap {
		fill: none;
		stroke: #5a2027;
		stroke-width: 22px;
		stroke-linecap: butt;
	}

	.strap.back {
		stroke: #3b141a;
	}

	/* Cream piping either side of each strap is drawn by the stitch line's halo. */
	.handles .stitch {
		fill: none;
		stroke: #e9cfa8;
		stroke-width: 1.5px;
		stroke-dasharray: 5 4;
	}

	.rivet {
		fill: #d8b27a;
		stroke: #7a5426;
		stroke-width: 2px;
	}

	.body {
		position: relative;
	}

	.leather {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		overflow: visible;
	}

	.outline {
		stroke: #e9cfa8;
		stroke-width: 2.5px;
		vector-effect: non-scaling-stroke;
	}

	.seam {
		fill: none;
		stroke: #e9cfa8;
		stroke-width: 1.4px;
		stroke-dasharray: 7 6;
		vector-effect: non-scaling-stroke;
		opacity: 0.85;
	}

	.rim {
		position: absolute;
		top: 0;
		left: 0;
		width: 100%;
		height: 46px;
	}

	.rim-inside {
		fill: #2a0d12;
		stroke: #e9cfa8;
		stroke-width: 2px;
		vector-effect: non-scaling-stroke;
	}

	.rim-edge {
		fill: none;
		stroke: #e9cfa8;
		stroke-width: 1.4px;
		stroke-dasharray: 7 6;
		vector-effect: non-scaling-stroke;
	}

	.tissue {
		position: absolute;
		left: 0;
		width: 100%;
	}

	.tissue.top {
		top: 18px;
		height: 54px;
	}

	.tissue.bottom {
		bottom: 3%;
		height: 64px;
	}

	.paper {
		fill: #8c3a40;
		stroke: #b6646a;
		stroke-width: 1px;
		vector-effect: non-scaling-stroke;
		stroke-linejoin: round;
	}

	.paper.dark {
		fill: #6b2930;
	}

	.tag {
		position: absolute;
		top: -12px;
		right: 12%;
		width: 74px;
		height: auto;
		overflow: visible;
		transform-origin: 12% 4%;
		animation: sway 4s ease-in-out infinite;
	}

	@keyframes sway {
		0%,
		100% {
			transform: rotate(-3deg);
		}
		50% {
			transform: rotate(4deg);
		}
	}

	.string {
		fill: none;
		stroke: #e9cfa8;
		stroke-width: 1.5px;
	}

	.bow {
		fill: none;
		stroke: var(--coral);
		stroke-width: 3px;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.card {
		fill: #f1e2c6;
		stroke: #b08a5a;
		stroke-width: 1.5px;
		stroke-linejoin: round;
	}

	.hole {
		fill: #4a1b21;
	}

	.spade {
		fill: #1c1c21;
	}

	/* Content sits below the rim and above the bottom tissue. */
	.inside {
		position: relative;
		z-index: 2;
		display: grid;
		gap: var(--space-3);
		padding: 58px 6% 88px;
		/* The item cards read as dark panels tucked into the bag. */
		--surface: rgb(28 14 17 / 0.82);
		--line: rgb(233 207 168 / 0.38);
	}

	.spark {
		position: absolute;
		width: 40px;
		height: 40px;
		fill: none;
		stroke: #e9cfa8;
		stroke-width: 2.5px;
		stroke-linecap: round;
	}

	.spark.one {
		top: 120px;
		left: -8px;
	}

	.spark.two {
		right: -10px;
		bottom: 60px;
	}

	@media (min-width: 768px) {
		.tote {
			padding-top: 172px;
		}

		.inside {
			padding: 70px 8% 100px;
		}

		.spark.one {
			left: -24px;
		}

		.spark.two {
			right: -26px;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.tag {
			animation: none;
		}
	}
</style>
