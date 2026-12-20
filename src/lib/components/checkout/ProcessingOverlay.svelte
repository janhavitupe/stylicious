<script lang="ts">
	import { Dialog } from 'bits-ui';
	import { tick } from 'svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import NotesHand from './NotesHand.svelte';

	/*
	 * Covers the page while a payment runs, so nothing can be tapped twice.
	 * It cannot be closed with Esc or a click outside while processing.
	 * On failure it offers Try again (back to the form, everything kept) and
	 * Use another method.
	 */
	interface Props {
		status: 'idle' | 'processing' | 'failed';
		onretry: () => void;
		onother: () => void;
		/** Where focus goes once the overlay has closed (instead of back to Pay). */
		onclosed: () => void;
	}

	let { status, onretry, onother, onclosed }: Props = $props();

	let open = $derived(status !== 'idle');

	// Move focus to "Try again" when the failure appears, so keyboard and
	// screen reader users land on the next step.
	$effect(() => {
		if (status === 'failed') {
			void tick().then(() => document.getElementById('retry-payment')?.focus());
		}
	});
</script>

<Dialog.Root {open}>
	<Dialog.Portal>
		<Dialog.Overlay class="sheet-overlay" />
		<Dialog.Content
			class="processing"
			escapeKeydownBehavior="ignore"
			interactOutsideBehavior="ignore"
			trapFocus
			onCloseAutoFocus={(event: Event) => {
				event.preventDefault();
				onclosed();
			}}
		>
			<NotesHand mode={status === 'failed' ? 'dropped' : 'counting'} height="230px" />

			{#if status === 'failed'}
				<Dialog.Title class="processing-title">Payment didn’t go through.</Dialog.Title>
				<Dialog.Description class="processing-text">You haven’t been charged.</Dialog.Description>
				<div class="actions">
					<Button id="retry-payment" onclick={onretry}>Try again</Button>
					<Button variant="secondary" onclick={onother}>Use another method</Button>
				</div>
			{:else}
				<Dialog.Title class="processing-title">Processing your payment…</Dialog.Title>
				<Dialog.Description class="processing-text">Please don’t refresh.</Dialog.Description>
			{/if}
		</Dialog.Content>
	</Dialog.Portal>
</Dialog.Root>

<style>
	:global(.processing) {
		position: fixed;
		inset: 50% auto auto 50%;
		z-index: 90;
		display: grid;
		gap: var(--space-3);
		width: min(380px, calc(100vw - 32px));
		padding: var(--space-6) var(--space-5);
		border: 1px solid var(--line);
		border-radius: var(--radius-card);
		background: var(--surface);
		text-align: center;
		transform: translate(-50%, -50%);
		animation: fade-in var(--dur-base) var(--ease-out);
	}

	:global(.processing-title) {
		margin: var(--space-2) 0 0;
		font-size: var(--text-lg);
		font-weight: 700;
	}

	:global(.processing-text) {
		color: var(--cream-muted);
	}

	.actions {
		display: grid;
		gap: var(--space-2);
		margin-top: var(--space-3);
	}
</style>
