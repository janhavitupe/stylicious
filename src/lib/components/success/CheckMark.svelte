<!-- A circle and tick that draw themselves after the dog bank finishes. Decorative. -->
<svg class="check" viewBox="0 0 32 32" aria-hidden="true">
	<circle class="ring" cx="16" cy="16" r="14" />
	<path class="tick" d="M9.5 16.5 L14 21 L22.5 11.5" />
</svg>

<style>
	/* Sits inline with the first word of the heading, so it wraps with the text. */
	.check {
		display: inline-block;
		width: 1em;
		height: 1em;
		margin-right: 0.25em;
		vertical-align: -0.12em;
	}

	.ring,
	.tick {
		fill: none;
		stroke: var(--note-green);
		stroke-width: 3px;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.ring {
		stroke-dasharray: 88;
		animation: draw 500ms var(--ease-out) 2s both;
	}

	.tick {
		stroke-dasharray: 20;
		animation: draw 300ms var(--ease-out) 2.4s both;
	}

	@keyframes draw {
		from {
			stroke-dashoffset: var(--len, 88);
		}
		to {
			stroke-dashoffset: 0;
		}
	}

	.tick {
		--len: 20;
	}
</style>
