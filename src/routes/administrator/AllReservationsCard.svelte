<script>
	import { formatDate } from '#lib/utils/datetime.js';
	import './shared.css';

	let { data } = $props();

	// Badge color for each reservation status
	const badgeClasses = {
		Confirmed: 'text-bg-success',
		Cancelled: 'text-bg-danger',
		Completed: 'text-bg-secondary'
	};

	let search = $state('');

	// Reservations whose user or resource name contains the search text
	const filteredReservations = $derived(
		data.reservations.filter((reservation) => {
			const text = search.trim().toLowerCase();
			const userName = reservation.userName.toLowerCase();
			const resourceName = reservation.resourceName.toLowerCase();
			return userName.includes(text) || resourceName.includes(text);
		})
	);
</script>

<div class="card shadow-sm mt-4 rounded">
	<div class="card-header">
		<h4 class="mb-0">All Reservations</h4>
	</div>

	<div class="card-body">
		<div class="table-responsive">
			<!-- Search bar -->
			<div class="input-group mb-3">
				<span class="input-group-text bg-white border-end-0">
					<i class="bi bi-search text-muted"></i>
				</span>
				<input
					type="search"
					class="form-control border-start-0"
					placeholder="Search by user or resource"
					aria-label="Search reservations"
					bind:value={search}
				/>
			</div>

			<table class="table table-hover align-middle mb-0">
				<thead>
					<tr>
						<th scope="col">User</th>
						<th scope="col">Resource</th>
						<th scope="col">Location</th>
						<th scope="col">Date</th>
						<th scope="col">Time</th>
						<th scope="col">Status</th>
						<th scope="col"><span class="visually-hidden">Actions</span></th>
					</tr>
				</thead>
				<tbody>
					<!-- Row for each reservation -->
					{#each filteredReservations as reservation (reservation.id)}
						<tr>
							<td>
								<div class="fw-semibold">{reservation.userName}</div>
								<div class="small text-muted text-capitalize">
									{reservation.userRole}
								</div>
							</td>
							<td>{reservation.resourceName}</td>
							<td>
								{#if reservation.building}
									<div>{reservation.building}</div>
									{#if reservation.room}
										<div class="small text-muted">Room {reservation.room}</div>
									{/if}
								{:else}
									<span class="text-muted">None</span>
								{/if}
							</td>
							<td>{formatDate(reservation.date)}</td>
							<td>{reservation.timeLabel}</td>
							<td>
								<span
									class={`badge rounded-pill ${badgeClasses[reservation.statusLabel]}`}
								>
									{reservation.statusLabel}
								</span>
							</td>
							<td class="text-end">
								<button
									type="button"
									class="btn btn-sm btn-light"
									aria-label="Manage reservation"
									title="Manage reservation"
								>
									<i class="bi bi-three-dots-vertical"></i>
								</button>
							</td>
						</tr>
					{:else}
						<tr>
							<td colspan="7" class="text-center text-muted py-4">
								No reservations have been made yet.
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</div>
</div>

<style>
	th {
		color: #07234a;
		font-size: 0.85rem;
		text-transform: uppercase;
	}
</style>
