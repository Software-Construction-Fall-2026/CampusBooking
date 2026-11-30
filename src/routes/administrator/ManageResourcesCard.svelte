
<script>
    let { resources = [], form = null } = $props();

    let selectedResourceId = $state('');

    let selectedResource = $derived(
        resources.find((resource) => resource.id === selectedResourceId)
    );

    function confirmRemoval(event) {
        const confirmed = window.confirm(
            'Are you sure you want to remove this resource? All upcoming reservations for this resource will be cancelled.'
        );

        if (!confirmed) {
            event.preventDefault();
        }
    }
</script>

<div class="card shadow-sm mt-4">
    <div class="card-header">
        <h4 class="mb-0">Manage Existing Resources</h4>
    </div>

    <div class="card-body">
        {#if form?.resourceSuccess}
            <div class="alert alert-success" role="status">
                {form.resourceSuccess}
            </div>
        {/if}

        {#if form?.resourceError}
            <div class="alert alert-danger" role="alert">
                {form.resourceError}
            </div>
        {/if}

        {#if resources.length === 0}
            <p class="text-muted">No resources available to manage.</p>
        {:else}
            <div class="mb-3">
                <label for="manage-resource" class="form-label">
                    Select Resource
                </label>

                <select
                    id="manage-resource"
                    class="form-select"
                    bind:value={selectedResourceId}
                >
                    <option value="">Select a resource</option>

                    {#each resources as resource (resource.id)}
                        <option value={resource.id}>
                            {resource.name} - {resource.building}
                        </option>
                    {/each}
                </select>
            </div>

            {#if selectedResource}
                {#key selectedResource}
                    <form method="POST" action="?/editResource">
                        <input
                            type="hidden"
                            name="resourceId"
                            value={selectedResourceId}
                        />

                        <div class="row">
                            <div class="col-md-6 mb-3">
                                <label for="edit-name" class="form-label">
                                    Resource Name *
                                </label>
                                <input
                                    id="edit-name"
                                    name="name"
                                    class="form-control"
                                    value={selectedResource.name}
                                    required
                                />
                            </div>

                            <div class="col-md-6 mb-3">
                                <label for="edit-type" class="form-label">
                                    Resource Type *
                                </label>
                                <input
                                    id="edit-type"
                                    name="type"
                                    class="form-control"
                                    value={selectedResource.type}
                                    required
                                />
                            </div>

                            <div class="col-md-6 mb-3">
                                <label for="edit-building" class="form-label">
                                    Building *
                                </label>
                                <input
                                    id="edit-building"
                                    name="building"
                                    class="form-control"
                                    value={selectedResource.building}
                                    required
                                />
                            </div>

                            <div class="col-md-6 mb-3">
                                <label for="edit-room" class="form-label">
                                    Room
                                </label>
                                <input
                                    id="edit-room"
                                    name="room"
                                    class="form-control"
                                    value={selectedResource.room ?? ''}
                                />
                            </div>

                            <div class="col-md-6 mb-3">
                                <label for="edit-capacity" class="form-label">
                                    Capacity
                                </label>
                                <input
                                    id="edit-capacity"
                                    name="capacity"
                                    type="number"
                                    min="1"
                                    step="1"
                                    class="form-control"
                                    value={selectedResource.capacity ?? ''}
                                />
                            </div>
                        </div>

                        <div class="mb-3">
                            <label for="edit-description" class="form-label">
                                Description
                            </label>
                            <textarea
                                id="edit-description"
                                name="description"
                                class="form-control"
                                rows="3"
                                value={selectedResource.description ?? ''}
                            ></textarea>
                        </div>

                        <button type="submit" class="btn btn-primary">
                            Save Changes
                        </button>
                    </form>

                    <hr />

                    <form
                        method="POST"
                        action="?/removeResource"
                        onsubmit={confirmRemoval}
                    >
                        <input
                            type="hidden"
                            name="resourceId"
                            value={selectedResourceId}
                        />

                        <button type="submit" class="btn btn-danger">
                            Remove Resource
                        </button>
                    </form>
                {/key}
            {/if}
        {/if}
    </div>
</div>

<style>
    .card-header {
        background-color: #0a2342;
        color: white;
    }

    .btn-primary {
        background-color: #ff8200;
        border-color: #ff8200;
        color: white;
    }

    .btn-primary:hover {
        background-color: #e67300;
        border-color: #e67300;
    }
</style>
