<script lang="ts">
	import { onMount } from 'svelte';
	import { HomeController, TYPES, MARKS } from './home.svelte.ts';

	const ctrl = new HomeController();

	onMount(() => {
		ctrl.loadCatalog();
		ctrl.loadMyCollection();
	});
</script>

{#if ctrl.user}
<!-- ── Header ──────────────────────────────────────────────── -->
<header>
	<span class="brand">Music Collection</span>
	<div class="user-info">
		<span class="badge" class:admin={ctrl.isAdmin}>{ctrl.user.role}</span>
		<span>{ctrl.user.name}</span>
		<button class="btn-ghost" onclick={() => ctrl.logout()}>Abmelden</button>
	</div>
</header>

<!-- ── Tabs ───────────────────────────────────────────────── -->
<nav class="tabs">
	<button class:active={ctrl.activeTab === 'catalog'} onclick={() => ctrl.switchTab('catalog')}>Katalog</button>
	<button class:active={ctrl.activeTab === 'collection'} onclick={() => ctrl.switchTab('collection')}>Meine Sammlung</button>
	{#if ctrl.isAdmin}
		<button class:active={ctrl.activeTab === 'all-entries'} onclick={() => ctrl.switchTab('all-entries')}>Alle Einträge</button>
	{/if}
</nav>

{#if ctrl.error}
	<div class="error">{ctrl.error}</div>
{/if}

<main>

<!-- ══════════════════════════════════════════════════════════
     TAB: KATALOG
     ══════════════════════════════════════════════════════════ -->
{#if ctrl.activeTab === 'catalog'}
	<div class="section-header">
		<h2>Musikkatalog</h2>
		{#if ctrl.isAdmin}
			<button class="btn-primary" onclick={() => ctrl.openCreateItem()}>+ Neues Item</button>
		{/if}
	</div>

	{#if ctrl.musicItems.length === 0}
		<p class="empty">Keine Musik-Items vorhanden.</p>
	{:else}
		<table>
			<thead>
				<tr>
					<th>Titel</th>
					<th>Künstler</th>
					<th>Typ</th>
					<th>Aktionen</th>
				</tr>
			</thead>
			<tbody>
				{#each ctrl.musicItems as item}
					<tr>
						<td><button class="btn-link" onclick={() => ctrl.openDetail(item.id)}>{item.title}</button></td>
						<td>{item.artist}</td>
						<td><span class="type-badge">{item.type}</span></td>
						<td class="actions">
							{#if ctrl.alreadyInCollection(item.id)}
								<span class="in-collection">✓ In Sammlung</span>
							{:else}
								<button class="btn-sm" onclick={() => ctrl.addToCollection(item)} disabled={ctrl.loading}>
									+ Sammlung
								</button>
							{/if}
							{#if ctrl.isAdmin}
								<button class="btn-sm btn-edit" onclick={() => ctrl.openEditItem(item)}>Bearbeiten</button>
								<button class="btn-sm btn-danger" onclick={() => ctrl.deleteItem(item)} disabled={ctrl.loading}>Löschen</button>
							{/if}
						</td>
					</tr>
				{/each}
			</tbody>
		</table>
	{/if}
{/if}

<!-- ══════════════════════════════════════════════════════════
     TAB: MEINE SAMMLUNG
     ══════════════════════════════════════════════════════════ -->
{#if ctrl.activeTab === 'collection'}
	<div class="section-header">
		<h2>Meine Sammlung</h2>
		<button class="btn-ghost" onclick={() => ctrl.loadMyCollection()}>↻ Aktualisieren</button>
	</div>

	{#if ctrl.myEntries.length === 0}
		<p class="empty">Deine Sammlung ist leer. Füge Items über den Katalog hinzu.</p>
	{:else}
		<table>
			<thead>
				<tr>
					<th>Titel</th>
					<th>Künstler</th>
					<th>Typ</th>
					<th>Bewertung</th>
					<th>Aktionen</th>
				</tr>
			</thead>
			<tbody>
				{#each ctrl.myEntries as entry}
					<tr>
						<td>{entry.title}</td>
						<td>{entry.artist}</td>
						<td><span class="type-badge">{entry.type}</span></td>
						<td>
							<select
								value={entry.mark}
								onchange={(e) => ctrl.updateMark(entry, (e.target as HTMLSelectElement).value as any)}
							>
								{#each MARKS as mark}
									<option value={mark}>{mark}</option>
								{/each}
							</select>
						</td>
						<td class="actions">
							<button class="btn-sm btn-danger" onclick={() => ctrl.removeFromCollection(entry)}>
								Entfernen
							</button>
						</td>
					</tr>
				{/each}
			</tbody>
		</table>
	{/if}
{/if}

<!-- ══════════════════════════════════════════════════════════
     TAB: ALLE EINTRÄGE (Admin)
     ══════════════════════════════════════════════════════════ -->
{#if ctrl.activeTab === 'all-entries' && ctrl.isAdmin}
	<div class="section-header">
		<h2>Alle Einträge</h2>
		<button class="btn-ghost" onclick={() => ctrl.loadAllEntries()}>↻ Aktualisieren</button>
	</div>

	{#if ctrl.allEntries.length === 0}
		<p class="empty">Keine Einträge vorhanden.</p>
	{:else}
		<table>
			<thead>
				<tr>
					<th>Nutzer</th>
					<th>Titel</th>
					<th>Künstler</th>
					<th>Typ</th>
					<th>Bewertung</th>
				</tr>
			</thead>
			<tbody>
				{#each ctrl.allEntries as entry}
					<tr>
						<td>{entry.userName}</td>
						<td>{entry.title}</td>
						<td>{entry.artist}</td>
						<td><span class="type-badge">{entry.type}</span></td>
						<td><span class="mark-badge mark-{entry.mark.toLowerCase()}">{entry.mark}</span></td>
					</tr>
				{/each}
			</tbody>
		</table>
	{/if}
{/if}

</main>

<!-- ══════════════════════════════════════════════════════════
     MODAL: Item Detail
     ══════════════════════════════════════════════════════════ -->
{#if ctrl.detailItem || ctrl.loadingDetail}
	<div class="overlay" role="dialog" aria-modal="true">
		<div class="modal">
			{#if ctrl.loadingDetail}
				<p>Laden…</p>
			{:else if ctrl.detailItem}
				<h3>Item-Detail</h3>
				<div class="detail-row"><span class="detail-label">ID</span><span>{ctrl.detailItem.id}</span></div>
				<div class="detail-row"><span class="detail-label">Titel</span><span>{ctrl.detailItem.title}</span></div>
				<div class="detail-row"><span class="detail-label">Künstler</span><span>{ctrl.detailItem.artist}</span></div>
				<div class="detail-row"><span class="detail-label">Typ</span><span class="type-badge">{ctrl.detailItem.type}</span></div>
			{/if}
			<div class="modal-actions">
				<button class="btn-ghost" onclick={() => ctrl.closeDetail()}>Schließen</button>
			</div>
		</div>
	</div>
{/if}

<!-- ══════════════════════════════════════════════════════════
     MODAL: Item erstellen / bearbeiten (Admin)
     ══════════════════════════════════════════════════════════ -->
{#if ctrl.showItemModal && ctrl.isAdmin}
	<div class="overlay" role="dialog" aria-modal="true">
		<div class="modal">
			<h3>{ctrl.editingItem ? 'Item bearbeiten' : 'Neues Item erstellen'}</h3>

			<label>
				Titel
				<input type="text" bind:value={ctrl.itemForm.title} placeholder="Titel" />
			</label>
			<label>
				Künstler
				<input type="text" bind:value={ctrl.itemForm.artist} placeholder="Künstler" />
			</label>
			<label>
				Typ
				<select bind:value={ctrl.itemForm.type}>
					{#each TYPES as type}
						<option value={type}>{type}</option>
					{/each}
				</select>
			</label>

			<div class="modal-actions">
				<button class="btn-ghost" onclick={() => (ctrl.showItemModal = false)}>Abbrechen</button>
				<button
					class="btn-primary"
					onclick={() => ctrl.saveItem()}
					disabled={ctrl.loading || !ctrl.itemForm.title || !ctrl.itemForm.artist}
				>
					{ctrl.loading ? '...' : ctrl.editingItem ? 'Speichern' : 'Erstellen'}
				</button>
			</div>
		</div>
	</div>
{/if}
{/if}

<style>
	:global(*, *::before, *::after) { box-sizing: border-box; margin: 0; padding: 0; }
	:global(body) { font-family: system-ui, sans-serif; background: #f5f5f5; color: #111; }

	/* Header */
	header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 1rem 2rem;
		background: #fff;
		border-bottom: 1px solid #e5e7eb;
	}
	.brand { font-weight: 700; font-size: 1.1rem; }
	.user-info { display: flex; align-items: center; gap: 0.75rem; }
	.badge {
		font-size: 0.7rem;
		font-weight: 700;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		padding: 0.15rem 0.5rem;
		border-radius: 99px;
		background: #e0f2fe;
		color: #0369a1;
	}
	.badge.admin { background: #fef3c7; color: #92400e; }

	/* Tabs */
	.tabs {
		display: flex;
		gap: 0;
		padding: 0 2rem;
		background: #fff;
		border-bottom: 1px solid #e5e7eb;
	}
	.tabs button {
		padding: 0.85rem 1.25rem;
		border: none;
		background: none;
		cursor: pointer;
		font-size: 0.9rem;
		color: #6b7280;
		border-bottom: 2px solid transparent;
		transition: color 0.15s, border-color 0.15s;
	}
	.tabs button:hover { color: #111; }
	.tabs button.active { color: #4f46e5; border-bottom-color: #4f46e5; font-weight: 600; }

	/* Error */
	.error {
		margin: 1rem 2rem 0;
		padding: 0.75rem 1rem;
		background: #fee2e2;
		color: #b91c1c;
		border-radius: 8px;
		font-size: 0.9rem;
	}

	/* Main */
	main { padding: 2rem; }
	.section-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 1.25rem;
	}
	.section-header h2 { font-size: 1.25rem; }
	.empty { color: #9ca3af; font-size: 0.95rem; }

	/* Table */
	table {
		width: 100%;
		border-collapse: collapse;
		background: #fff;
		border-radius: 10px;
		overflow: hidden;
		box-shadow: 0 1px 4px rgba(0,0,0,0.07);
	}
	th {
		text-align: left;
		padding: 0.75rem 1rem;
		font-size: 0.8rem;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.05em;
		color: #6b7280;
		background: #f9fafb;
		border-bottom: 1px solid #e5e7eb;
	}
	td {
		padding: 0.75rem 1rem;
		border-bottom: 1px solid #f3f4f6;
		font-size: 0.9rem;
	}
	tr:last-child td { border-bottom: none; }

	/* Badges */
	.type-badge {
		font-size: 0.72rem;
		font-weight: 600;
		padding: 0.2rem 0.5rem;
		border-radius: 99px;
		background: #f3f4f6;
		color: #374151;
	}
	.mark-badge {
		font-size: 0.72rem;
		font-weight: 700;
		padding: 0.2rem 0.5rem;
		border-radius: 99px;
	}
	.mark-like { background: #dcfce7; color: #166534; }
	.mark-dislike { background: #fee2e2; color: #991b1b; }
	.mark-favorite { background: #fef3c7; color: #92400e; }
	.in-collection { font-size: 0.82rem; color: #16a34a; font-weight: 600; }

	/* Buttons */
	.btn-primary {
		padding: 0.5rem 1.1rem;
		background: #4f46e5;
		color: #fff;
		border: none;
		border-radius: 7px;
		cursor: pointer;
		font-size: 0.9rem;
		font-weight: 500;
	}
	.btn-primary:hover:not(:disabled) { background: #4338ca; }
	.btn-primary:disabled { opacity: 0.5; cursor: not-allowed; }
	.btn-ghost {
		padding: 0.5rem 1rem;
		background: none;
		border: 1px solid #d1d5db;
		border-radius: 7px;
		cursor: pointer;
		font-size: 0.88rem;
		color: #374151;
	}
	.btn-ghost:hover { background: #f3f4f6; }
	.btn-sm {
		padding: 0.3rem 0.75rem;
		font-size: 0.8rem;
		border: 1px solid #d1d5db;
		border-radius: 6px;
		background: #fff;
		cursor: pointer;
	}
	.btn-sm:hover:not(:disabled) { background: #f3f4f6; }
	.btn-sm:disabled { opacity: 0.5; cursor: not-allowed; }
	.btn-edit { border-color: #a5b4fc; color: #4338ca; }
	.btn-edit:hover { background: #eef2ff; }
	.btn-danger { border-color: #fca5a5; color: #b91c1c; }
	.btn-danger:hover:not(:disabled) { background: #fee2e2; }

	.actions { display: flex; gap: 0.4rem; align-items: center; flex-wrap: wrap; }

	.btn-link {
		background: none;
		border: none;
		padding: 0;
		font-size: inherit;
		color: #4f46e5;
		cursor: pointer;
		text-decoration: underline;
		text-underline-offset: 2px;
	}
	.btn-link:hover { color: #4338ca; }

	.detail-row {
		display: flex;
		gap: 1rem;
		align-items: center;
		font-size: 0.9rem;
	}
	.detail-label {
		width: 5rem;
		font-weight: 600;
		color: #6b7280;
		font-size: 0.8rem;
		text-transform: uppercase;
		letter-spacing: 0.05em;
	}

	select {
		padding: 0.3rem 0.5rem;
		border: 1px solid #d1d5db;
		border-radius: 6px;
		font-size: 0.85rem;
		background: #fff;
		cursor: pointer;
	}

	/* Modal */
	.overlay {
		position: fixed;
		inset: 0;
		background: rgba(0,0,0,0.45);
		display: flex;
		align-items: center;
		justify-content: center;
		z-index: 100;
	}
	.modal {
		background: #fff;
		border-radius: 12px;
		padding: 2rem;
		width: 100%;
		max-width: 420px;
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}
	.modal h3 { font-size: 1.1rem; }
	.modal label {
		display: flex;
		flex-direction: column;
		gap: 0.3rem;
		font-size: 0.85rem;
		font-weight: 500;
		color: #374151;
	}
	.modal input, .modal select {
		padding: 0.5rem 0.75rem;
		border: 1px solid #d1d5db;
		border-radius: 7px;
		font-size: 0.9rem;
		width: 100%;
	}
	.modal input:focus, .modal select:focus {
		outline: none;
		border-color: #4f46e5;
		box-shadow: 0 0 0 2px rgba(79,70,229,0.15);
	}
	.modal-actions { display: flex; justify-content: flex-end; gap: 0.75rem; margin-top: 0.5rem; }
</style>