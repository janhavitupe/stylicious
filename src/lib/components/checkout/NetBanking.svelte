<script lang="ts">
	import { ChevronDown } from '@lucide/svelte';
	import TextField from '#lib/components/ui/TextField.svelte';
	import { QUICK_BANK_IDS, QUICK_BANK_SHORT, findBank, searchBanks } from '#lib/data/banks.ts';
	import { checkout } from '#lib/state/checkout.svelte.ts';

	/* Six popular banks as tiles, and a searchable list of all banks. */

	let showAll = $state(false);
	let query = $state('');

	let results = $derived(searchBanks(query));
	let chosen = $derived(findBank(checkout.bankId));

	// Enter in the search box should not submit the payment form.
	function stayInSearch(event: KeyboardEvent) {
		if (event.key === 'Enter') event.preventDefault();
	}
</script>

<div class="netbanking">
	<div class="tiles" role="group" aria-label="Popular banks">
		{#each QUICK_BANK_IDS as id (id)}
			<button
				type="button"
				class="tile"
				aria-pressed={checkout.bankId === id}
				aria-label={findBank(id)?.name}
				onclick={() => (checkout.bankId = id)}
			>
				{QUICK_BANK_SHORT[id]}
			</button>
		{/each}
	</div>

	<button
		type="button"
		class="all-toggle"
		aria-expanded={showAll}
		aria-controls="all-banks"
		onclick={() => (showAll = !showAll)}
	>
		All banks <ChevronDown size={18} aria-hidden="true" class={showAll ? 'flip' : ''} />
	</button>

	{#if showAll}
		<div id="all-banks" class="all">
			<TextField
				id="bank-search"
				label="Search banks"
				type="search"
				placeholder="e.g. Baroda"
				bind:value={query}
				onkeydown={stayInSearch}
			/>
			<fieldset>
				<legend class="visually-hidden">All banks</legend>
				<div class="list">
					{#each results as bank (bank.id)}
						<label class="row">
							<input type="radio" name="bank" value={bank.id} bind:group={checkout.bankId} />
							{bank.name}
						</label>
					{:else}
						<p class="empty">No bank matches “{query.trim()}”. Check the spelling?</p>
					{/each}
				</div>
			</fieldset>
		</div>
	{/if}

	<p class="chosen" aria-live="polite">
		{chosen ? `Paying with ${chosen.name}. You’ll sign in on your bank’s page.` : ''}
	</p>
</div>

<style>
	.netbanking {
		display: grid;
		gap: var(--space-3);
	}

	.tiles {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: var(--space-2);
	}

	.tile {
		min-height: 52px;
		border: 1px solid var(--line);
		border-radius: var(--radius-input);
		background: var(--night);
		color: var(--cream);
		font-weight: 700;
		cursor: pointer;
	}

	.tile:hover {
		border-color: var(--cream-muted);
	}

	.tile[aria-pressed='true'] {
		border-color: var(--cream);
		box-shadow: inset 0 0 0 1px var(--cream);
	}

	.all-toggle {
		display: inline-flex;
		align-items: center;
		justify-self: start;
		gap: var(--space-1);
		min-height: var(--tap-target);
		padding: 0 var(--space-2);
		border: 0;
		background: none;
		color: var(--cream);
		font-weight: 600;
		text-decoration: underline;
		text-underline-offset: 3px;
		cursor: pointer;
	}

	.all-toggle :global(.flip) {
		transform: rotate(180deg);
	}

	.all {
		display: grid;
		gap: var(--space-3);
	}

	fieldset {
		margin: 0;
		padding: 0;
		border: 0;
	}

	.list {
		display: grid;
		max-height: 240px;
		overflow-y: auto;
		border: 1px solid var(--line);
		border-radius: var(--radius-input);
	}

	.row {
		display: flex;
		align-items: center;
		gap: var(--space-3);
		min-height: var(--tap-target);
		padding: 0 var(--space-3);
		border-bottom: 1px solid var(--line);
		cursor: pointer;
	}

	.row:last-child {
		border-bottom: 0;
	}

	.row input {
		width: 18px;
		height: 18px;
		accent-color: var(--cream);
	}

	.empty {
		padding: var(--space-3);
		color: var(--cream-muted);
	}

	.chosen {
		color: var(--note-green);
		font-size: var(--text-sm);
	}

	.chosen:empty {
		display: none;
	}
</style>
