<script lang="ts">
	import { onMount } from 'svelte';
	import Footer from './Footer.svelte';
	import Header from './Header.svelte';
	import Main from './Main.svelte';
	import type { PageProps } from './$types';
	import {
		CRT_SOUND_PROFILE_LABELS,
		CRT_SOUND_PROFILE_ORDER,
		type CRTPulseVariant,
		type CRTSoundProfile
	} from '#lib/utilities/sound-presets.ts';

	type SoundModule = typeof import('#lib/utilities/sound.ts');

	let sound: SoundModule | null = null;
	let loading: Promise<void> | null = null;
	let soundToggle = 0;

	const enableAudio = (): Promise<void> => {
		if (loading) return loading;

		loading = (async () => {
			if (sound) return;

			// Static fallback: browsers cache a failed dynamic import by URL.
			const module = await import('#lib/utilities/sound.ts').catch(
				// @ts-expect-error Vite resolves the query-suffixed module at build time
				() => import('#lib/utilities/sound.ts?retry=1')
			);
			await module.enableCRTAudio();
			sound = module;
		})().finally(() => {
			loading = null;
		});

		return loading;
	};

	const ANIMATIONS_STORAGE_KEY = 'resume:animations-disabled';

	let crtReady = $state(false);
	let crtPulseActive = $state(false);
	let contentReady = $state(false);
	let animationsDisabled = $state(false);
	let hasMounted = $state(false);
	let crtPulseVariant = $state<CRTPulseVariant>('single');
	let soundEnabled = $state(false);
	let soundProfile = $state<CRTSoundProfile>(CRT_SOUND_PROFILE_ORDER[1]);
	let { form }: PageProps = $props();
	let formRef = $state<HTMLFormElement>();

	const shouldReduceMotion = () =>
		animationsDisabled || window.matchMedia('(prefers-reduced-motion: reduce)').matches;

	const handleGetInTouchButton = () => {
		formRef?.scrollIntoView?.({
			behavior: shouldReduceMotion() ? 'auto' : 'smooth',
			block: 'center',
			inline: 'start'
		});
		formRef?.querySelector<HTMLInputElement>('#from')?.focus({ preventScroll: true });
	};

	const handleBackToTop = () => {
		window.scrollTo({ top: 0, behavior: shouldReduceMotion() ? 'auto' : 'smooth' });
		document.querySelector<HTMLButtonElement>('header button')?.focus({ preventScroll: true });
	};

	const setAnimationsDisabled = (value: boolean) => {
		animationsDisabled = value;

		if (value) document.documentElement.dataset.animations = 'off';
		else delete document.documentElement.dataset.animations;

		try {
			localStorage.setItem(ANIMATIONS_STORAGE_KEY, value ? 'off' : 'on');
		} catch {
			// Storage can be denied; keep the preference for this session.
		}
	};

	const getNextSoundProfile = (profile: CRTSoundProfile): CRTSoundProfile => {
		const currentIndex = CRT_SOUND_PROFILE_ORDER.indexOf(profile);
		const nextIndex = (currentIndex + 1) % CRT_SOUND_PROFILE_ORDER.length;

		return CRT_SOUND_PROFILE_ORDER[nextIndex];
	};

	let soundProfileLabel = $derived(CRT_SOUND_PROFILE_LABELS[soundProfile]);

	const getRandomPulseVariant = (): CRTPulseVariant => {
		const randomValue = Math.random();

		if (randomValue < 0.22) return 'wobble';
		if (randomValue < 0.48) return 'double';

		return 'single';
	};

	let nextPulseTimeout = 0;
	let contentReadyTimeout = 0;
	let pulseTimeout = 0;

	const clearPulseTimers = () => {
		window.clearTimeout(nextPulseTimeout);
		window.clearTimeout(pulseTimeout);
	};

	const triggerCRTPulse = () => {
		crtPulseVariant = getRandomPulseVariant();
		crtPulseActive = true;

		if (soundEnabled) {
			sound?.triggerCRTPulseSound(crtPulseVariant, soundProfile);
		}

		window.clearTimeout(pulseTimeout);
		pulseTimeout = window.setTimeout(
			() => {
				crtPulseActive = false;
			},
			crtPulseVariant === 'double' ? 340 : 260
		);
	};

	const scheduleNextPulse = () => {
		const nextDelay = 11000 + Math.random() * 11000;

		nextPulseTimeout = window.setTimeout(() => {
			triggerCRTPulse();
			scheduleNextPulse();
		}, nextDelay);
	};

	$effect(() => {
		if (hasMounted) {
			const reduceMotion = shouldReduceMotion();

			clearPulseTimers();
			crtPulseActive = false;

			if (!reduceMotion) {
				scheduleNextPulse();
			}
		}
	});

	$effect(() => {
		if (!hasMounted || !soundEnabled) {
			sound?.stopCRTAmbience();
			return;
		}

		sound?.startCRTAmbience(soundProfile);

		return () => {
			sound?.stopCRTAmbience();
		};
	});

	const handleSoundToggle = async () => {
		const toggle = ++soundToggle;

		if (soundEnabled) {
			soundEnabled = false;
			return;
		}

		try {
			await enableAudio();
		} catch {
			return;
		}

		if (toggle === soundToggle && hasMounted) soundEnabled = true;
	};

	const handleSoundProfileToggle = () => {
		const nextSoundProfile = getNextSoundProfile(soundProfile);

		soundProfile = nextSoundProfile;

		if (!soundEnabled) return;

		sound?.resumeCRTAudio();
		sound?.triggerCRTPulseSound('single', nextSoundProfile);
	};

	onMount(() => {
		animationsDisabled = document.documentElement.dataset.animations === 'off';
		hasMounted = true;

		requestAnimationFrame(() => {
			crtReady = true;
		});

		contentReadyTimeout = window.setTimeout(() => {
			contentReady = true;
		}, 120);

		return () => {
			hasMounted = false;
			delete document.documentElement.dataset.animations;
			window.clearTimeout(contentReadyTimeout);
			clearPulseTimers();
			sound?.stopCRTAmbience();
		};
	});
</script>

<svelte:head>
	<script>
		try {
			if (localStorage.getItem('resume:animations-disabled') === 'off') {
				document.documentElement.dataset.animations = 'off';
			}
		} catch {}
	</script>
</svelte:head>

<div class="container">
	<div class="screen-content">
		<Header {handleGetInTouchButton} />
		<Main />
		<Footer bind:formRef {form} {handleBackToTop} />
	</div>

	<div
		class={[
			'crt-effects',
			{
				'crt-ready': crtReady,
				'crt-pulse-active': crtPulseActive,
				'crt-pulse-double': crtPulseVariant === 'double',
				'crt-pulse-wobble': crtPulseVariant === 'wobble'
			}
		]}
		aria-hidden="true"
	>
		<div class="crt-sweep"></div>
	</div>

	<div class="crt-bezel" aria-hidden="true"></div>
</div>

<div class={['crt-readout', { 'content-ready': contentReady }]}>
	<button
		type="button"
		class={[
			'readout-toggle-button',
			soundEnabled ? 'readout-toggle-enabled' : 'readout-toggle-disabled'
		]}
		aria-pressed={soundEnabled}
		onclick={handleSoundToggle}
	>
		<span class="readout-led"></span>
		Audio
	</button>
	<button
		type="button"
		class={[
			'readout-toggle-button',
			soundEnabled ? 'readout-toggle-enabled' : 'readout-toggle-disabled'
		]}
		onclick={handleSoundProfileToggle}
	>
		<span class="readout-led"></span>
		Tone: {soundProfileLabel}
	</button>
	<button
		type="button"
		class={[
			'readout-toggle-button',
			animationsDisabled ? 'readout-toggle-disabled' : 'readout-toggle-enabled'
		]}
		aria-pressed={!animationsDisabled}
		onclick={() => setAnimationsDisabled(!animationsDisabled)}
	>
		<span class="readout-led"></span>
		{animationsDisabled ? 'Enable animations' : 'Disable animations'}
	</button>
	<form class="readout-form" method="get" action="/raw" data-sveltekit-reload>
		<button
			type="submit"
			class="readout-toggle-button readout-toggle-enabled"
			title="Switch to the raw HTML version"
		>
			<span class="readout-led"></span>
			Input: web
			<span class="visually-hidden">— switch to the raw HTML version</span>
		</button>
	</form>
	<a
		class="readout-pill readout-pill-link"
		href="https://www.openstreetmap.org/#map=12/-34.9011/-56.1645"
		target="_blank"
		rel="external noopener noreferrer"
	>
		Montevideo UTC-3
		<span class="visually-hidden">— open map in a new tab</span>
	</a>
</div>

<style>
	.container {
		transition:
			background-color 500ms ease,
			color 500ms ease;
		background-color: hsl(0, 0%, 9%);
		color: #fff;
		min-height: 100vh;
		position: relative;
		padding: 2rem clamp(1rem, 5vw, 5rem);
	}

	.screen-content {
		position: relative;
		z-index: 1;
		padding: 0 1rem 0 1rem;
	}

	.crt-readout {
		position: fixed;
		left: 3.25rem;
		bottom: 3.25rem;
		z-index: 3;
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		max-width: calc(100vw - 6.5rem);
		pointer-events: none;
		opacity: 0;
		transform: translateY(4px);
		transition:
			opacity 180ms steps(3, end),
			transform 180ms steps(3, end);
	}

	.crt-readout.content-ready {
		opacity: 1;
		transform: translateY(0);
	}

	.readout-pill,
	.readout-toggle-button {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		padding: 0.25rem 0.5rem;
		border: 1px solid rgba(255, 255, 255, 0.22);
		background: rgba(10, 10, 10, 0.55);
		color: rgba(255, 255, 255, 0.86);
		font-family: NeueBit, 'NeueBit Fallback', sans-serif;
		font-size: 1rem;
		line-height: 0.714;
		letter-spacing: 0.08rem;
		text-transform: uppercase;
		text-shadow: 0 0 6px rgba(255, 255, 255, 0.14);
		backdrop-filter: blur(2px);
	}

	.readout-toggle-button {
		pointer-events: auto;
		justify-content: center;
		cursor: pointer;
		transition:
			border-color 180ms steps(3, end),
			color 180ms steps(3, end),
			background-color 180ms steps(3, end),
			box-shadow 180ms steps(3, end);
	}

	.readout-form {
		display: contents;
	}

	.readout-pill-link {
		pointer-events: auto;
		text-decoration: none;
		cursor: pointer;
		transition:
			border-color 180ms steps(3, end),
			color 180ms steps(3, end),
			background-color 180ms steps(3, end),
			box-shadow 180ms steps(3, end);
	}

	.readout-pill-link:hover {
		color: #aaff9b;
		border-color: rgba(104, 254, 101, 0.34);
		background: rgba(20, 20, 20, 0.68);
		box-shadow: 0 0 0 1px rgba(104, 254, 101, 0.14);
	}

	.readout-pill-link:focus-visible {
		outline: 2px solid rgba(170, 255, 155, 0.8);
		outline-offset: 2px;
		color: #aaff9b;
		border-color: rgba(104, 254, 101, 0.34);
		background: rgba(20, 20, 20, 0.68);
	}

	.visually-hidden {
		clip: rect(1px, 1px, 1px, 1px);
		height: 1px;
		overflow: hidden;
		position: absolute;
		white-space: nowrap;
		width: 1px;
	}

	.readout-toggle-enabled {
		color: #aaff9b;
		border-color: rgba(104, 254, 101, 0.34);
	}

	.readout-toggle-disabled {
		color: #ff8b87;
		border-color: rgba(254, 104, 101, 0.34);
	}

	.readout-toggle-button:hover,
	.readout-toggle-button:focus-visible {
		background: rgba(20, 20, 20, 0.68);
	}

	.readout-toggle-enabled:hover,
	.readout-toggle-enabled:focus-visible {
		box-shadow: 0 0 0 1px rgba(104, 254, 101, 0.14);
	}

	.readout-toggle-disabled:hover,
	.readout-toggle-disabled:focus-visible {
		box-shadow: 0 0 0 1px rgba(254, 104, 101, 0.14);
	}

	.readout-toggle-button:focus-visible {
		outline: 2px solid rgba(170, 255, 155, 0.9);
		outline-offset: 2px;
	}

	.readout-led {
		width: 0.45rem;
		height: 0.45rem;
		flex-shrink: 0;
		background: currentColor;
		animation: readout-led-blink 3.4s steps(2, end) infinite;
	}

	.readout-toggle-enabled .readout-led {
		box-shadow: 0 0 6px rgba(104, 254, 101, 0.55);
	}

	.readout-toggle-disabled .readout-led {
		box-shadow: 0 0 6px rgba(254, 104, 101, 0.55);
	}

	@keyframes readout-led-blink {
		0%,
		88%,
		100% {
			opacity: 1;
		}

		89%,
		94% {
			opacity: 0.45;
		}
	}

	@media (max-width: 780px) {
		.container {
			padding: 2rem 1rem;
		}

		.crt-readout {
			position: static;
			left: auto;
			right: auto;
			bottom: auto;
			max-width: none;
			padding: 0 1rem 2rem;
			justify-content: center;
		}

		.readout-pill,
		.readout-toggle-button {
			min-height: 2.75rem;
			padding: 0.5rem 0.75rem;
		}

		.readout-pill {
			font-size: 0.875rem;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.crt-readout,
		.readout-toggle-button,
		.readout-pill-link,
		.readout-led {
			animation: none;
			transition: none;
		}

		.crt-readout {
			opacity: 1;
			transform: none;
		}
	}

	:global(html[data-animations='off']) .crt-readout,
	:global(html[data-animations='off']) .readout-toggle-button,
	:global(html[data-animations='off']) .readout-pill-link,
	:global(html[data-animations='off']) .readout-led {
		animation: none;
		transition: none;
	}

	:global(html[data-animations='off']) .crt-readout {
		opacity: 1;
		transform: none;
	}
</style>
