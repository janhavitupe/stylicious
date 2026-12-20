<script lang="ts">
	import { Banknote, CreditCard, Landmark, Lock, Smartphone } from '@lucide/svelte';
	import { Accordion } from 'bits-ui';
	import type { Component } from 'svelte';
	import { isCodAvailable } from '#lib/domain/payment-rules.ts';
	import type { PaymentMethod } from '#lib/domain/types.ts';
	import { checkout } from '#lib/state/checkout.svelte.ts';
	import { COD_UNAVAILABLE } from '#lib/utils/checkout-copy.ts';
	import CardForm from './CardForm.svelte';
	import CheckoutSection from './CheckoutSection.svelte';
	import CodOption from './CodOption.svelte';
	import NetBanking from './NetBanking.svelte';
	import UpiForm from './UpiForm.svelte';

	/*
	 * Step 2: one method open at a time (an accordion). The open method is the
	 * one that will be charged. Cash on delivery is shown but disabled, with
	 * the reason, at ₹5,000 and above.
	 */
	let { amountPayable }: { amountPayable: number } = $props();

	let codOk = $derived(isCodAvailable(amountPayable));

	const METHODS: { id: PaymentMethod; name: string; icon: Component; sub: string }[] = [
		{ id: 'upi', name: 'UPI', icon: Smartphone, sub: 'Google Pay, PhonePe, Paytm or a UPI ID' },
		{ id: 'card', name: 'Credit or debit card', icon: CreditCard, sub: 'Visa, Mastercard, RuPay' },
		{ id: 'netbanking', name: 'Net banking', icon: Landmark, sub: 'All major banks' },
		{ id: 'cod', name: 'Cash on delivery', icon: Banknote, sub: 'Pay when it arrives' }
	];

	const isDisabled = (id: PaymentMethod) => id === 'cod' && !codOk;

	// Clicking the open method's header again would close it and leave nothing
	// open; ignore that, so there is always a method to pay with.
	function open(value: string) {
		if (value) checkout.method = value as PaymentMethod;
	}
</script>

<CheckoutSection id="payment-title" step={2} title="Payment method">
	<Accordion.Root type="single" class="methods" bind:value={() => checkout.method, open}>
		{#each METHODS as method (method.id)}
			<Accordion.Item value={method.id} disabled={isDisabled(method.id)} class="method">
				<Accordion.Header level={3}>
					<Accordion.Trigger class="method-trigger">
						<span class="dot" aria-hidden="true"></span>
						<method.icon size={22} aria-hidden="true" />
						<span class="method-text">
							<span class="method-name">{method.name}</span>
							<span class="method-sub">{isDisabled(method.id) ? COD_UNAVAILABLE : method.sub}</span>
						</span>
					</Accordion.Trigger>
				</Accordion.Header>
				<Accordion.Content class="method-body">
					{#if method.id === 'upi'}
						<UpiForm />
					{:else if method.id === 'card'}
						<CardForm />
					{:else if method.id === 'netbanking'}
						<NetBanking />
					{:else}
						<CodOption amount={amountPayable} />
					{/if}
				</Accordion.Content>
			</Accordion.Item>
		{/each}
	</Accordion.Root>

	<p class="trust">
		<Lock size={16} aria-hidden="true" /> Payments are simulated. No real card details are stored.
	</p>
	<p class="demo">
		To see a failed payment, use the UPI ID <code>fail@upi</code> or a card ending in
		<code>0002</code>, like 4000 0000 0000 0002.
	</p>
</CheckoutSection>

<style>
	:global(.methods) {
		display: grid;
		gap: var(--space-2);
	}

	:global(.method) {
		border: 1px solid var(--line);
		border-radius: var(--radius-input);
		background: var(--night);
	}

	:global(.method[data-state='open']) {
		border-color: var(--cream-muted);
	}

	:global(.method-trigger) {
		display: flex;
		align-items: center;
		gap: var(--space-3);
		width: 100%;
		min-height: 64px;
		padding: var(--space-3) var(--space-4);
		border: 0;
		background: none;
		color: var(--cream);
		text-align: left;
		cursor: pointer;
	}

	:global(.method-trigger[data-disabled]) {
		cursor: not-allowed;
		color: var(--cream-muted);
	}

	.dot {
		flex: none;
		width: 20px;
		height: 20px;
		border: 2px solid var(--cream-muted);
		border-radius: var(--radius-pill);
	}

	:global(.method-trigger[data-state='open']) .dot {
		border: 6px solid var(--cream);
	}

	.method-text {
		display: grid;
		gap: 2px;
	}

	.method-name {
		font-weight: 700;
	}

	.method-sub {
		color: var(--cream-muted);
		font-size: var(--text-sm);
	}

	:global(.method-body) {
		padding: 0 var(--space-4) var(--space-4);
	}

	.trust {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		color: var(--cream-muted);
		font-size: var(--text-sm);
	}

	.demo {
		color: var(--cream-muted);
		font-size: var(--text-xs);
	}

	code {
		padding: 0 var(--space-1);
		border-radius: 4px;
		background: var(--surface-raised);
		color: var(--cream);
		font-size: inherit;
	}
</style>
