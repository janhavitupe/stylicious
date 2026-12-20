<footer class="footer">
	<p>Made with <span aria-label="love">❤️</span> by Janhavi Tupe AND Claude</p>
</footer>

<style>
	/* Fixed so it is always visible, as the brief requires. The layout
	   pads <main> by --footer-height so content never hides under it. */
	.footer {
		position: fixed;
		inset: auto 0 0 0;
		z-index: 40;
		height: var(--footer-height);
		display: grid;
		place-items: center;
		background: var(--surface);
		border-top: 1px solid var(--line);
		font-size: var(--text-sm);
		color: var(--cream-muted);
	}
</style>
