import { goto } from '$app/navigation';
import { get } from 'svelte/store';
import { currentUser, type CurrentUser } from '$lib/store';
import { musicItemsApi, entriesApi, type MusicItem, type Entry, type Mark, type MusicItemType } from '$lib/api';

export type Tab = 'catalog' | 'collection' | 'all-entries';

export const TYPES: MusicItemType[] = ['TRACK', 'ALBUM', 'PLAYLIST'];
export const MARKS: Mark[] = ['LIKE', 'DISLIKE', 'FAVORITE'];

export class HomeController {
	user = $state<CurrentUser | null>(get(currentUser));
	isAdmin = $derived(this.user?.role === 'ADMIN');

	activeTab = $state<Tab>('catalog');

	musicItems = $state<MusicItem[]>([]);
	myEntries = $state<Entry[]>([]);
	allEntries = $state<Entry[]>([]);
	loading = $state(false);
	error = $state('');

	showItemModal = $state(false);
	editingItem = $state<MusicItem | null>(null);
	itemForm = $state({ title: '', artist: '', type: 'TRACK' as MusicItemType });

	detailItem = $state<MusicItem | null>(null);
	loadingDetail = $state(false);

	constructor() {
		$effect(() => {
			const unsubscribe = currentUser.subscribe(val => { this.user = val; });
			return unsubscribe;
		});
		$effect(() => {
			if (!this.user) goto('/');
		});
	}

	async loadCatalog() {
		try {
			this.musicItems = await musicItemsApi.getAll();
		} catch (e: any) {
			this.error = e.message;
		}
	}

	async loadMyCollection() {
		if (!this.user) return;
		try {
			this.myEntries = await entriesApi.getByUser(this.user.id, this.user.id);
		} catch (e: any) {
			this.error = e.message;
		}
	}

	async loadAllEntries() {
		if (!this.user || !this.isAdmin) return;
		try {
			this.allEntries = await entriesApi.getAll(this.user.id);
		} catch (e: any) {
			this.error = e.message;
		}
	}

	async switchTab(tab: Tab) {
		this.activeTab = tab;
		this.error = '';
		if (tab === 'all-entries') await this.loadAllEntries();
	}

	async openDetail(id: number) {
		this.loadingDetail = true;
		this.detailItem = null;
		try {
			this.detailItem = await musicItemsApi.getById(id);
		} catch (e: any) {
			this.error = e.message;
		} finally {
			this.loadingDetail = false;
		}
	}

	closeDetail() {
		this.detailItem = null;
	}

	openCreateItem() {
		this.editingItem = null;
		this.itemForm = { title: '', artist: '', type: 'TRACK' };
		this.showItemModal = true;
	}

	openEditItem(item: MusicItem) {
		this.editingItem = item;
		this.itemForm = { title: item.title, artist: item.artist, type: item.type };
		this.showItemModal = true;
	}

	async saveItem() {
		if (!this.user) return;
		this.loading = true;
		this.error = '';
		try {
			if (this.editingItem) {
				const updated = await musicItemsApi.update(this.editingItem.id, this.itemForm, this.user.id);
				this.musicItems = this.musicItems.map(i => i.id === updated.id ? updated : i);
			} else {
				const created = await musicItemsApi.create(this.itemForm, this.user.id);
				this.musicItems = [...this.musicItems, created];
			}
			this.showItemModal = false;
		} catch (e: any) {
			this.error = e.message;
		} finally {
			this.loading = false;
		}
	}

	async deleteItem(item: MusicItem) {
		if (!this.user || !confirm(`"${item.title}" wirklich löschen?`)) return;
		this.loading = true;
		this.error = '';
		try {
			await musicItemsApi.delete(item.id, this.user.id);
			this.musicItems = this.musicItems.filter(i => i.id !== item.id);
			this.myEntries = this.myEntries.filter(e => e.musicItemId !== item.id);
		} catch (e: any) {
			this.error = e.message;
		} finally {
			this.loading = false;
		}
	}

	alreadyInCollection(musicItemId: number) {
		return this.myEntries.some(e => e.musicItemId === musicItemId);
	}

	async addToCollection(item: MusicItem) {
		if (!this.user) return;
		this.loading = true;
		this.error = '';
		try {
			const entry = await entriesApi.add(this.user.id, item.id, this.user.id);
			this.myEntries = [...this.myEntries, entry];
		} catch (e: any) {
			this.error = e.message;
		} finally {
			this.loading = false;
		}
	}

	async updateMark(entry: Entry, mark: Mark) {
		if (!this.user) return;
		this.error = '';
		try {
			const updated = await entriesApi.updateMark(entry.entryId, mark, this.user.id);
			this.myEntries = this.myEntries.map(e => e.entryId === updated.entryId ? updated : e);
		} catch (e: any) {
			this.error = e.message;
		}
	}

	async removeFromCollection(entry: Entry) {
		if (!this.user) return;
		this.error = '';
		try {
			await entriesApi.delete(entry.entryId, this.user.id);
			this.myEntries = this.myEntries.filter(e => e.entryId !== entry.entryId);
		} catch (e: any) {
			this.error = e.message;
		}
	}

	logout() {
		currentUser.logout();
		goto('/');
	}
}