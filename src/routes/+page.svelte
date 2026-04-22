<script lang="ts">
	import { goto } from '$app/navigation';
	import { currentUser, type CurrentUser } from '$lib/store';

	const users: CurrentUser[] = [
		{ id: 1, name: 'Admin', email: 'admin@test.at', role: 'ADMIN' },
		{ id: 2, name: 'Lisa', email: 'lisa@test.at', role: 'USER' }
	];

	function select(user: CurrentUser) {
		currentUser.login(user);
		goto('/home');
	}
</script>

<main>
	<h1>Willkommen</h1>
	<p>Als wen möchtest du fortfahren?</p>

	<div class="cards">
		{#each users as user}
			<button class="card" onclick={() => select(user)}>
				<span class="role">{user.role}</span>
				<span class="name">{user.name}</span>
				<span class="email">{user.email}</span>
			</button>
		{/each}
	</div>
</main>

<style>
	main {
		min-height: 100vh;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		font-family: sans-serif;
		gap: 1.5rem;
	}

	h1 {
		font-size: 2rem;
		margin: 0;
	}

	p {
		color: #555;
		margin: 0;
	}

	.cards {
		display: flex;
		gap: 2rem;
	}

	.card {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
		padding: 2rem 3rem;
		border: 2px solid #ddd;
		border-radius: 12px;
		background: #fff;
		cursor: pointer;
		transition: border-color 0.2s, box-shadow 0.2s;
	}

	.card:hover {
		border-color: #4f46e5;
		box-shadow: 0 4px 16px rgba(79, 70, 229, 0.15);
	}

	.role {
		font-size: 0.75rem;
		font-weight: 700;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		color: #4f46e5;
		background: #eef2ff;
		padding: 0.2rem 0.6rem;
		border-radius: 99px;
	}

	.name {
		font-size: 1.4rem;
		font-weight: 600;
		color: #111;
	}

	.email {
		font-size: 0.85rem;
		color: #888;
	}
</style>