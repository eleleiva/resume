type RevealOptions = {
	threshold?: number;
	rootMargin?: string;
};

export const observeReveals = (
	targets: Iterable<Element | undefined>,
	{ threshold = 0.18, rootMargin = '0px' }: RevealOptions = {}
) => {
	const observer = new IntersectionObserver(
		(entries) => {
			for (const entry of entries) {
				if (!entry.isIntersecting) continue;

				entry.target.setAttribute('data-visible', 'true');
				entry.target.closest('[data-reveal-group]')?.setAttribute('data-visible', 'true');
				observer.unobserve(entry.target);
			}
		},
		{ threshold, rootMargin }
	);

	for (const target of targets) {
		if (!target) continue;

		if (target.hasAttribute('data-reveal')) target.setAttribute('data-reveal-init', 'true');
		observer.observe(target);
	}

	return () => observer.disconnect();
};
