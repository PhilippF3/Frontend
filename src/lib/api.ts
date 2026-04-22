const BASE = '/api';

export type MusicItemType = 'TRACK' | 'ALBUM' | 'PLAYLIST';
export type Mark = 'LIKE' | 'DISLIKE' | 'FAVORITE';

export interface MusicItem {
	id: number;
	title: string;
	artist: string;
	type: MusicItemType;
}

export interface Entry {
	entryId: number;
	userId: number;
	userName: string;
	musicItemId: number;
	title: string;
	artist: string;
	type: MusicItemType;
	mark: Mark;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
	const res = await fetch(`${BASE}${path}`, {
		headers: { 'Content-Type': 'application/json', ...options.headers },
		...options
	});
	if (res.status === 204) return undefined as T;
	if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
	return res.json();
}

export const musicItemsApi = {
	getAll: () => request<MusicItem[]>('/music-items'),

	getById: (id: number) => request<MusicItem>(`/music-items/${id}`),

	create: (data: Omit<MusicItem, 'id'>, requestUserId: number) =>
		request<MusicItem>(`/music-items?requestUserId=${requestUserId}`, {
			method: 'POST',
			body: JSON.stringify(data)
		}),

	update: (id: number, data: Omit<MusicItem, 'id'>, requestUserId: number) =>
		request<MusicItem>(`/music-items/${id}?requestUserId=${requestUserId}`, {
			method: 'PUT',
			body: JSON.stringify(data)
		}),

	delete: (id: number, requestUserId: number) =>
		request<void>(`/music-items/${id}?requestUserId=${requestUserId}`, { method: 'DELETE' })
};

export const entriesApi = {
	getAll: (requestUserId: number) =>
		request<Entry[]>(`/entries?requestUserId=${requestUserId}`),

	getByUser: (userId: number, requestUserId: number) =>
		request<Entry[]>(`/users/${userId}/entries?requestUserId=${requestUserId}`),

	add: (userId: number, musicItemId: number, requestUserId: number) =>
		request<Entry>(`/entries?requestUserId=${requestUserId}`, {
			method: 'POST',
			body: JSON.stringify({ userId, musicItemId })
		}),

	updateMark: (entryId: number, mark: Mark, requestUserId: number) =>
		request<Entry>(`/entries/${entryId}/mark?requestUserId=${requestUserId}`, {
			method: 'PUT',
			body: JSON.stringify({ mark })
		}),

	delete: (entryId: number, requestUserId: number) =>
		request<void>(`/entries/${entryId}?requestUserId=${requestUserId}`, { method: 'DELETE' })
};
