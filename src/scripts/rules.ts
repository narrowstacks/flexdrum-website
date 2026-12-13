// Sweeps the amber head along each section rule (`.rule`) once it scrolls into view.
const rules = document.querySelectorAll<HTMLElement>('.rule');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add('is-seen');
          io.unobserve(e.target);
        }
      }
    },
    { threshold: 1 },
  );
  rules.forEach((r) => io.observe(r));
}
