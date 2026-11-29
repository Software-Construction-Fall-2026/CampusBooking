<script>
	import { enhance } from '$app/forms';
	import { formatHour } from '#lib/utils/datetime.js';
	import './shared.css';

	let { data, form } = $props();

	// Checks if each 1 hour slot can be booked
	const hours = [];
	const MIN_HOUR = 8;
	const MAX_HOUR = 18;
	for (let hour = MIN_HOUR; hour < MAX_HOUR; hour++) {
		hours.push({
			value: hour,
			label: `${formatHour(hour)} - ${formatHour(hour + 1)}`
		});
	}

	let userSearch = $state('');
	let resourceSearch = $state('');

	function getUserLabel(user) {
		return `${user.name} (${user.email})`;
	}

	function getResourceLabel(resource) {
		let label = `${resource.name} (${resource.building}`;
		if (resource.room) {
			label += `, Room ${resource.room}`;
		}
		return `${label})`;
	}

	// Matches the user and resource with the current search text
	const selectedUser = $derived(
		data.users.find((user) => getUserLabel(user) === userSearch)
	);
	const selectedResource = $derived(
		data.resources.find(
			(resource) => getResourceLabel(resource) === resourceSearch
		)
	);

	const selectedUserId = $derived.by(() => {
		if (!selectedUser) {
			return '';
		}
		return selectedUser.id;
	});
	const selectedResourceId = $derived.by(() => {
		if (!selectedResource) {
			return '';
		}
		return selectedResource.id;
	});

	// Clears the search boxes after a reservation is made
	function handleSubmit() {
		return async ({ result, update }) => {
			await update();
			if (result.type === 'success') {
				userSearch = '';
				resourceSearch = '';
			}
		};
	}
</script>

<div class="card shadow-sm mt-4">
	<div class="card-header">
		<h4 class="mb-0">Make Reservation</h4>
	</div>

	<div class="card-body">
		<!-- Success and error messages -->
		{#if form?.reservationSuccess}
			<div class="alert alert-success" role="status">
				{form.reservationSuccess}
			</div>
		{/if}
		{#if form?.reservationError}
			<div class="alert alert-danger" role="alert">
				{form.reservationError}
			</div>
		{/if}

		<form method="POST" action="?/makeReservation" use:enhance={handleSubmit}>
			<div class="row g-3">
				<!-- User search -->
				<div class="col-md-6">
					<label for="userSearch" class="form-label">Reserve for *</label>
					<input
						id="userSearch"
						type="search"
						class="form-control"
						list="userOptions"
						placeholder="Search by name or email"
						autocomplete="off"
						bind:value={userSearch}
						required
					/>
					<datalist id="userOptions">
						{#each data.users as user (user.id)}
							<option value={getUserLabel(user)}></option>
						{/each}
					</datalist>
					<input type="hidden" name="userId" value={selectedUserId} />
					{#if userSearch && !selectedUser}
						<div class="form-text">Choose a user from the suggestions.</div>
					{/if}
				</div>

				<!-- Resource search -->
				<div class="col-md-6">
					<label for="resourceSearch" class="form-label">Resource *</label>
					<input
						id="resourceSearch"
						type="search"
						class="form-control"
						list="resourceOptions"
						placeholder="Search by name or building"
						autocomplete="off"
						bind:value={resourceSearch}
						required
					/>
					<datalist id="resourceOptions">
						{#each data.resources as resource (resource.id)}
							<option value={getResourceLabel(resource)}></option>
						{/each}
					</datalist>
					<input type="hidden" name="resourceId" value={selectedResourceId} />
					{#if resourceSearch && !selectedResource}
						<div class="form-text">Choose a resource from the suggestions.</div>
					{/if}
				</div>

				<!-- Date -->
				<div class="col-md-6">
					<label for="date" class="form-label">Date *</label>
					<input
						id="date"
						name="date"
						type="date"
						class="form-control"
						value={data.bookingWindow.firstDate}
						min={data.bookingWindow.firstDate}
						max={data.bookingWindow.lastDate}
						required
					/>
				</div>

				<!-- Start hour -->
				<div class="col-md-6">
					<label for="startHour" class="form-label">Time *</label>
					<select id="startHour" name="startHour" class="form-select" required>
						<option value="" disabled selected>Select a time</option>
						{#each hours as hour (hour.value)}
							<option value={hour.value}>
								{hour.label}
							</option>
						{/each}
					</select>
				</div>

				<div class="col-12">
					<button
						type="submit"
						class="btn add-button"
					>
						Make Reservation
					</button>
				</div>
			</div>
		</form>
	</div>
</div>
