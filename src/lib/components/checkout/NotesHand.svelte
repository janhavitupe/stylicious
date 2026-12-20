<script lang="ts">
	import Hand from '#lib/components/ui/Hand.svelte';

	/*
	 * The rupee-notes picture from the payment sketch: the master hand holds a
	 * fan of invented "Stylicious" ₹500 notes and keeps counting them: each
	 * note in turn flicks up out of the fan and comes back in at the back, on
	 * a loop ("scroll, repeat note").
	 *
	 * mode "idle": slow counting, the resting picture on the payment panel.
	 * mode "counting": fast, while a payment is processing.
	 * mode "dropped": a failed payment; counting stops and the front note falls.
	 *
	 * Decorative only: the text around it says what is happening.
	 */
	interface Props {
		mode?: 'idle' | 'counting' | 'dropped';
		/** Height of the picture; the hand and notes scale with it. */
		height?: string;
	}

	let { mode = 'idle', height = '300px' }: Props = $props();

	const ANGLES = [-22, -11, 0, 11, 22];
</script>

<div class={['stage', mode]} style:--h={height} aria-hidden="true">
	<div class="grip">
		{#each ANGLES as angle, i (angle)}
			<div class="slot" style:--angle={`${angle}deg`} style:--i={i} style:z-index={i}>
				<div class={['note', { front: i === ANGLES.length - 1 }]}>
					<span class="value top">₹500</span>
					<span class="brand">Stylicious</span>
					<span class="seal">₹</span>
					<span class="thread"></span>
					<span class="value bottom">500</span>
				</div>
			</div>
		{/each}

		<div class="hand">
			<Hand width="calc(var(--h) * 0.78)" turn={-16} />
		</div>
	</div>
</div>

<style>
	.stage {
		--note-w: calc(var(--h) * 0.3);
		--note-h: calc(var(--h) * 0.56);
		--loop: 6s;
		position: relative;
		height: var(--h);
		overflow: hidden;
	}

	.counting {
		--loop: 1.4s;
	}

	/* The pinch point: everything hangs off it. */
	.grip {
		position: absolute;
		left: 50%;
		top: 74%;
		width: 0;
		height: 0;
	}

	.slot {
		position: absolute;
		left: calc(var(--note-w) / -2);
		top: calc(var(--h) * 0.08 - var(--note-h));
		width: var(--note-w);
		height: var(--note-h);
		transform-origin: 50% 150%;
		transform: rotate(var(--angle));
	}

	/* An invented note, in the stone grey-green of a ₹500. */
	.note {
		position: relative;
		width: 100%;
		height: 100%;
		border: 1px solid #8d9a7f;
		border-radius: 6px;
		background:
			repeating-linear-gradient(90deg, rgb(255 255 255 / 0.05) 0 2px, transparent 2px 6px),
			linear-gradient(160deg, #d6dccb, #b9c3a8 60%, #a9b597);
		box-shadow: 0 4px 10px rgb(0 0 0 / 0.35);
		color: #33402b;
		font-weight: 800;
		animation: count var(--loop) var(--ease-out) infinite;
		animation-delay: calc(var(--i) * var(--loop) / -5);
	}

	.value {
		position: absolute;
		font-size: calc(var(--h) * 0.045);
		font-variant-numeric: tabular-nums;
	}

	.value.top {
		top: 6%;
		left: 10%;
	}

	.value.bottom {
		right: 10%;
		bottom: 5%;
		transform: rotate(180deg);
	}

	.brand {
		position: absolute;
		top: 22%;
		left: 0;
		right: 0;
		font-family: var(--font-display);
		font-style: italic;
		font-size: calc(var(--h) * 0.04);
		text-align: center;
	}

	.seal {
		position: absolute;
		top: 38%;
		left: 50%;
		display: grid;
		place-items: center;
		width: 56%;
		aspect-ratio: 1;
		border: 2px solid #6f7d62;
		border-radius: 50%;
		background: #eef1e6;
		font-size: calc(var(--h) * 0.09);
		transform: translateX(-50%);
	}

	/* The security thread down one side. */
	.thread {
		position: absolute;
		top: 0;
		bottom: 0;
		left: 22%;
		width: 3px;
		background: repeating-linear-gradient(#4e7d5f 0 6px, transparent 6px 10px);
		opacity: 0.7;
	}

	/* Counting: rest in the fan, flick up and away, slip back in. */
	@keyframes count {
		0%,
		62% {
			transform: translateY(0);
			opacity: 1;
		}
		76% {
			transform: translateY(-22%) rotate(6deg);
			opacity: 1;
		}
		88% {
			transform: translateY(-70%) rotate(14deg);
			opacity: 0;
		}
		89% {
			transform: translateY(0);
			opacity: 0;
		}
		100% {
			transform: translateY(0);
			opacity: 1;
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
			transform: translate(40%, 120%) rotate(70deg);
			opacity: 0;
		}
	}

	.hand {
		position: absolute;
		left: 0;
		top: 0;
		z-index: 10;
	}

	@media (prefers-reduced-motion: reduce) {
		.note,
		.dropped .front {
			animation: none;
		}
	}
</style>
