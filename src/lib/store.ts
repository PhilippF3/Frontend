import { writable } from 'svelte/store';

export type Role = 'ADMIN' | 'USER';

export interface CurrentUser {
	id: number;
	name: string;
	email: string;
	role: Role;
}

const STORAGE_KEY = 'current_user';

function createUserStore() {
	const stored = typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null;
	const initial: CurrentUser | null = stored ? JSON.parse(stored) : null;

	const { subscribe, set } = writable<CurrentUser | null>(initial);

	return {
		subscribe,
		login(user: CurrentUser) {
			localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
			set(user);
		},
		logout() {
			localStorage.removeItem(STORAGE_KEY);
			set(null);
		}
	};
}

export const currentUser = createUserStore();