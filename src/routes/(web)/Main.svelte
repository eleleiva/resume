<script lang="ts">
	import { onMount } from 'svelte';
	import About from '#lib/ui/About.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import Link from '#lib/ui/Link.svelte';
	import Project from '#lib/ui/Project.svelte';
	import { projects } from '#lib/utilities/constants.ts';
	import { observeReveals } from '#lib/utilities/reveal.ts';

	let main: HTMLElement;

	onMount(() =>
		observeReveals(main.querySelectorAll<HTMLElement>('[data-reveal]'), {
			threshold: 0.18,
			rootMargin: '0px 0px -8% 0px'
		})
	);
</script>

<main bind:this={main}>
	<section class="about-me-header" data-reveal>
		<span class="about-me-header-icon"><Icon name="mapMarker" /></span>
		<h3>Born and based in Montevideo, Uruguay</h3>
		<p>But open for gigs all around the globe</p>
	</section>
	<article class="about-me-container" data-reveal style:--reveal-delay="80ms">
		<section class="about-me-aside">
			<img width="216" height="216" src="/images/illustration.png" alt="Pixelated avatar" />
			<div class="about-me-aside-links-container">
				<Link href="https://www.linkedin.com/in/luca-leiva-gonzalez/">linkedin</Link>
				<Link href="https://github.com/eleleiva/">github</Link>
				<Link href="https://github.com/eleleiva/resume">source code</Link>
			</div>
		</section>
		<section class="about-me-main">
			<h4 class="about-me-title">About<Icon name="happyFace" /></h4>
			<div class="about-me-text-container"><About /></div>
		</section>
	</article>

	<article class="projects-section-container">
		<div class="projects-header-container" data-reveal>
			<span class="projects-header-icon"><Icon name="box" /></span>
			<h3>My experiments</h3>
			<h4>Ideas I've built and explored</h4>
		</div>
		<div class="projects-container">
			{#each projects as project, index (project.title)}
				<Project {...project} {index} />
			{/each}
		</div>
	</article>
</main>

<style>
	:global([data-reveal][data-reveal-init='true']) {
		opacity: 0;
		transform: translateY(16px);
		transition:
			opacity 280ms steps(4, end),
			transform 280ms steps(4, end);
		transition-delay: var(--reveal-delay, 0ms);
	}

	:global([data-reveal][data-visible='true']) {
		opacity: 1;
		transform: translateY(0);
	}

	.projects-container {
		display: grid;
		gap: clamp(2.5rem, 5vw, 4rem) clamp(2rem, 5vw, 5rem);
		grid-template-columns: repeat(3, 1fr);
		max-width: 100%;
	}

	.projects-section-container {
		display: flex;
		flex-direction: column;
		justify-content: center;
		align-items: center;
		gap: clamp(2.5rem, 5vh, 5rem);
	}

	.projects-header-container {
		display: flex;
		gap: 1.5rem;
		flex-direction: column;
		align-items: center;
	}

	:global(.projects-header-container[data-visible='true']) .projects-header-icon {
		animation: box-pop 320ms steps(2, end) 120ms 1 both;
	}

	.projects-header-container h4 {
		font-family: NeueBit, 'NeueBit Fallback', sans-serif;
		text-transform: uppercase;
	}

	.about-me-header {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 1.5rem;
	}

	:global(.about-me-header[data-visible='true']) .about-me-header-icon {
		animation: marker-pulse 360ms steps(2, end) 120ms 1 both;
	}

	.about-me-header p {
		font-family: NeueBit, 'NeueBit Fallback', sans-serif;

		text-align: center;
		font-size: 1.25rem;
		font-style: normal;
		font-weight: 700;
		line-height: 0.714;
		letter-spacing: 0.1rem;

		text-transform: uppercase;
	}

	.about-me-title {
		display: inline-flex;
		align-items: center;
		margin: 0;
		text-transform: uppercase;
	}

	.about-me-text-container {
		display: flex;
		flex-direction: column;
		gap: 1.25rem;
	}

	.about-me-main {
		display: flex;
		flex-direction: column;
		gap: 2.5rem;
	}

	.about-me-aside {
		display: flex;
		flex-direction: column;
		gap: 1.25rem;
	}

	.about-me-aside-links-container {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}

	.about-me-container {
		display: flex;
		gap: clamp(2.5rem, 6vw, 6rem);
		justify-content: center;
		flex-wrap: wrap;
	}

	@keyframes marker-pulse {
		0% {
			transform: scale(0.94);
			opacity: 0.6;
		}

		50% {
			transform: scale(1.08);
			opacity: 1;
		}

		100% {
			transform: scale(1);
			opacity: 1;
		}
	}

	@keyframes box-pop {
		0% {
			transform: translateY(2px) scale(0.96);
			opacity: 0.65;
		}

		50% {
			transform: translateY(-2px) scale(1.04);
			opacity: 1;
		}

		100% {
			transform: translateY(0) scale(1);
			opacity: 1;
		}
	}

	@media (max-width: 1280px) {
		.projects-container {
			grid-template-columns: repeat(2, 1fr);
		}
	}

	@media (max-width: 780px) {
		.about-me-title {
			justify-content: center;
		}

		.projects-container {
			grid-template-columns: 1fr;
			max-width: 65ch;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		:global([data-reveal][data-reveal-init='true']) {
			opacity: 1;
			transform: none;
		}
	}

	:global(html[data-animations='off']) :global([data-reveal][data-reveal-init='true']) {
		opacity: 1;
		transform: none;
		transition: none;
	}
</style>
