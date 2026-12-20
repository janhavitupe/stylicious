<!-- Same proportions as ProductCard, so nothing jumps when the real cards arrive. -->
<div class="skeleton" aria-hidden="true">
	<div class="block image"></div>
	<div class="block line short"></div>
	<div class="block line"></div>
	<div class="block line medium"></div>
</div>

<style>
	.skeleton {
		display: grid;
		gap: var(--space-2);
		padding: var(--space-2) var(--space-2) var(--space-3);
		border-radius: var(--radius-card);
		background: var(--surface);
	}

	.block {
		border-radius: var(--radius-input);
		background: linear-gradient(
			90deg,
			var(--surface-raised) 0%,
			#30303a 50%,
			var(--surface-raised) 100%
		);
		background-size: 200% 100%;
		animation: shimmer 1.4s linear infinite;
	}

	.image {
		aspect-ratio: 4 / 5;
		border-radius: var(--radius-card);
		margin-bottom: var(--space-2);
	}

	.line {
		height: 14px;
	}
	.short {
		width: 40%;
		height: 10px;
	}
	.medium {
		width: 60%;
	}

	@keyframes shimmer {
		from {
			background-position: 100% 0;
		}
		to {
			background-position: -100% 0;
		}
	}

	/* Static under reduced motion, as the design doc asks. */
	@media (prefers-reduced-motion: reduce) {
		.block {
			animation: none;
		}
	}
</style>
