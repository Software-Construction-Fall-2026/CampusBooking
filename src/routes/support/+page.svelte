<script>
	import '#lib/styles/booking.css';

	let { data } = $props();
</script>

<svelte:head>
	<title>Support : Campus Booking</title>
</svelte:head>

<div class="page bg-body-tertiary min-vh-100">
	<main class="container-xxl px-4 px-lg-5 py-5">
		<!-- Page header -->
		<p class="text-uppercase fw-semibold small text-primary mb-2">Help</p>
		<h1 class="fw-normal text-secondary mb-2">Support Center</h1>
		<p class="text-body-secondary mb-5">
			Answers to common questions and guides for reserving campus resources.
		</p>

		<!-- Frequently asked questions -->
		<h2 class="h5 text-secondary mb-3">Frequently asked questions</h2>
		<div class="d-flex flex-column gap-3">
			{#each data.faqs as faq (faq.question)}
				<details class="panel p-3">
					<summary class="fw-semibold">{faq.question}</summary>
					<p class="text-body-secondary mt-2 mb-0">{faq.answer}</p>
				</details>
			{/each}
		</div>
	</main>
</div>

<style>
	summary {
		cursor: pointer;
	}
</style>
