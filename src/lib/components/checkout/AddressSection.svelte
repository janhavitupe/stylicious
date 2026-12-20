<script lang="ts">
	import { Check, Plus } from '@lucide/svelte';
	import { RadioGroup } from 'bits-ui';
	import { toast } from 'svelte-sonner';
	import Button from '#lib/components/ui/Button.svelte';
	import type { AddressDraft } from '#lib/domain/types.ts';
	import { checkout } from '#lib/state/checkout.svelte.ts';
	import AddressCard from './AddressCard.svelte';
	import AddressForm from './AddressForm.svelte';
	import CheckoutSection from './CheckoutSection.svelte';

	/* Step 1: the saved address, "Change" to pick another, "Add new address". */

	let choosing = $state(false);
	let adding = $state(false);

	function save(draft: AddressDraft) {
		const address = checkout.addAddress(draft);
		choosing = false;
		toast(`Delivering to ${address.name}, ${address.city}`);
	}
</script>

<CheckoutSection id="address-title" step={1} title="Delivery address">
	{#snippet actions()}
		{#if checkout.addresses.length > 1}
			<Button variant="ghost" aria-expanded={choosing} onclick={() => (choosing = !choosing)}>
				{choosing ? 'Done' : 'Change'}
			</Button>
		{/if}
	{/snippet}

	{#if choosing}
		<RadioGroup.Root
			class="address-list"
			aria-label="Saved addresses"
			value={checkout.selectedAddressId ?? undefined}
			onValueChange={(id: string) => checkout.selectAddress(id)}
		>
			{#each checkout.addresses as address (address.id)}
				<RadioGroup.Item value={address.id} class="address-option">
					{#snippet children({ checked }: { checked: boolean })}
						<span class="radio" aria-hidden="true">
							{#if checked}<Check size={16} />{/if}
						</span>
						<AddressCard {address} />
					{/snippet}
				</RadioGroup.Item>
			{/each}
		</RadioGroup.Root>
	{:else if checkout.selectedAddress}
		<div class="current">
			<AddressCard address={checkout.selectedAddress} />
		</div>
	{/if}

	<div>
		<Button variant="secondary" onclick={() => (adding = true)}>
			<Plus size={18} aria-hidden="true" /> Add new address
		</Button>
	</div>
</CheckoutSection>

<AddressForm bind:open={adding} onsave={save} />

<style>
	.current {
		padding: var(--space-4);
		border-radius: var(--radius-input);
		background: var(--night);
	}

	:global(.address-list) {
		display: grid;
		gap: var(--space-2);
	}

	:global(.address-option) {
		display: flex;
		align-items: start;
		gap: var(--space-3);
		width: 100%;
		padding: var(--space-4);
		border: 1px solid var(--line);
		border-radius: var(--radius-input);
		background: var(--night);
		color: var(--cream);
		cursor: pointer;
	}

	:global(.address-option[data-state='checked']) {
		border-color: var(--cream);
	}

	.radio {
		display: grid;
		flex: none;
		place-items: center;
		width: 22px;
		height: 22px;
		margin-top: 2px;
		border: 2px solid var(--cream-muted);
		border-radius: var(--radius-pill);
	}

	:global(.address-option[data-state='checked']) .radio {
		border-color: var(--cream);
		background: var(--cream);
		color: var(--night);
	}
</style>
