// Match the CSS view timeline on browsers without scroll-driven animations.
if (!window.CSS?.supports('animation-timeline: view()')) {
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const links = [...document.querySelectorAll('section a')];
  let frame;

  function paint() {
    frame = null;
    const offsets = links.map(link => {
      const progress = (window.scrollY + window.innerHeight - link.offsetTop)
        / (window.innerHeight + link.offsetHeight);
      const distance = (Math.min(1, Math.max(0, progress)) * 2 - 1) * 42;
      return link.matches(':last-child') ? -distance : distance;
    });
    links.forEach((link, index) => {
      link.style.transform = 'translateY(' + offsets[index] + 'px)';
    });
  }

  function schedule() {
    if (frame == null) frame = requestAnimationFrame(paint);
  }

  function syncMotion() {
    if (motion.matches) {
      window.addEventListener('scroll', schedule, { passive: true });
      window.addEventListener('resize', schedule);
      schedule();
    } else {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      cancelAnimationFrame(frame);
      frame = null;
      links.forEach(link => link.style.removeProperty('transform'));
    }
  }

  motion.addEventListener('change', syncMotion);
  syncMotion();
}
