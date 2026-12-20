<script lang="ts">
	import { Lock } from '@lucide/svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import { formatINR } from '#lib/utils/format.ts';

	/*
	 * "Pay ₹2,148". It submits the payment form (form="pay-form"), so it can sit
	 * outside it, in the summary panel or the mobile bar. Disabled while a
	 * payment is running and until the open method is valid; `hint` says what
	 * is still missing.
	 */
	interface Props {
		id: string;
		amount: number;
		hint: string | null;
		processing: boolean;
		/** False when the parent shows the hint itself (the mobile bar). */
		showHint?: boolean;
		fullWidth?: boolean;
	}

	let { id, amount, hint, processing, showHint = true, fullWidth = true }: Props = $props();
</script>

<Button
	{id}
	type="submit"
	form="pay-form"
	size="lg"
	{fullWidth}
	disabled={hint !== null || processing}
	aria-describedby={hint ? `${id}-hint` : undefined}
>
	<Lock size={18} aria-hidden="true" />
	{processing ? 'Processing…' : `Pay ${formatINR(amount)}`}
</Button>
{#if hint}
	<p id="{id}-hint" class={['hint', { 'visually-hidden': !showHint }]}>{hint}</p>
{/if}

<style>
	.hint {
		margin-top: var(--space-2);
		color: var(--cream-muted);
		font-size: var(--text-sm);
		text-align: center;
	}
</style>
