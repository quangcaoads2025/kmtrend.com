// The first group stays keyboard accessible. The repeat only fills the loop.
document.querySelectorAll('[data-auto-strip]').forEach(strip => {
  const group = strip.firstElementChild;
  if (!group) return;
  let repeat;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false, active = false, hover = false, frame = 0;
  let written = -1;
  let last = 0, next = 0, offset = 0, period = 0;
  const tick = time => {
    if (time >= next && period > 0) {
      offset += Math.min(time - last, 50) * 0.026;
      offset %= period;
      const pixel = Math.round(offset);
      if (pixel !== written) strip.scrollLeft = written = pixel;
    }
    last = time;
    frame = requestAnimationFrame(tick);
  };
  function update() {
    cancelAnimationFrame(frame);
    if (reduced.matches) {
      repeat?.remove();
      return;
    }
    if (!visible) return;
    if (!repeat) {
      repeat = group.cloneNode(true);
      repeat.setAttribute('aria-hidden','true');
      repeat.querySelectorAll('a').forEach(link => link.tabIndex = -1);
    }
    if (!repeat.isConnected) strip.append(repeat);
    if (active || hover || document.hidden || strip.matches(':focus-visible') || strip.querySelector(':focus-visible')) return;
    written = offset = strip.scrollLeft;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }
  new ResizeObserver(() => { period = group.getBoundingClientRect().width; }).observe(group);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update(); }).observe(strip);
  strip.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && !strip.hasAttribute('data-run-on-hover')) { hover=true; update(); } });
  strip.addEventListener('pointerleave', () => { hover=false; update(); });
  strip.addEventListener('pointerdown', () => { active=true; update(); });
  function release() {
    if (!active) return;
    active=false;
    next=performance.now()+1800;
    update();
  }
  window.addEventListener('pointerup',release);
  window.addEventListener('pointercancel',release);
  strip.addEventListener('scroll', () => {
    if (performance.now() < next || active) offset=strip.scrollLeft;
  },{passive:true});
  strip.addEventListener('wheel', e => {
    if (e.deltaX) next=performance.now()+1800;
  },{passive:true});
  strip.addEventListener('focusin', update);
  strip.addEventListener('focusout', () => requestAnimationFrame(update));
  reduced.addEventListener('change',update);
  document.addEventListener('visibilitychange',update);
  update();
});
