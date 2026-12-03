(() => {
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  if (preference.matches || !('IntersectionObserver' in window) || !Element.prototype.animate) return;

  const animation = { duration: 540, easing: 'cubic-bezier(.22, 1, .36, 1)' };
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      if (preference.matches) continue;
      entry.target.animate([
        { opacity: .64, transform: 'translateY(14px)' },
        { opacity: 1, transform: 'translateY(0)' },
      ], animation);
    }
  }, { rootMargin: '0px 0px -25px 0px', threshold: .04 });

  document.querySelectorAll('.project-card, .case-section, .gallery-group, .about-grid, .history')
    .forEach(element => observer.observe(element));
  preference.addEventListener?.('change', () => {
    if (preference.matches) {
      observer.disconnect();
      document.getAnimations?.().forEach(effect => effect.cancel());
    }
  });
})();
