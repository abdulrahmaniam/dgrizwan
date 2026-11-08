const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = window.matchMedia('(pointer: fine)');
const body = document.body;

body.classList.add('js-enabled');
requestAnimationFrame(() => body.classList.add('is-loaded'));

const reveals = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window && !reduceMotion.matches) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.14, rootMargin: '0px 0px -24px 0px' });
  reveals.forEach((item) => revealObserver.observe(item));
} else {
  reveals.forEach((item) => item.classList.add('is-visible'));
}

const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.site-header nav');
const smallScreen = window.matchMedia('(max-width: 720px)');
function setMenu(open) {
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  nav.classList.toggle('is-open', open);
  nav.inert = smallScreen.matches && !open;
  nav.setAttribute('aria-hidden', String(smallScreen.matches && !open));
}
setMenu(false);
menuButton.addEventListener('click', () => setMenu(menuButton.getAttribute('aria-expanded') !== 'true'));
nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setMenu(false)));
smallScreen.addEventListener('change', () => setMenu(false));

const navLinks = [...nav.querySelectorAll('a')];
const observedSections = navLinks
  .map((link) => document.querySelector(link.getAttribute('href')))
  .filter(Boolean);
if ('IntersectionObserver' in window) {
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((link) => {
        const active = link.hash === `#${entry.target.id}`;
        link.classList.toggle('is-active', active);
        if (active) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-22% 0px -64% 0px' });
  observedSections.forEach((section) => sectionObserver.observe(section));
}

const year = document.getElementById('year');
if (year) year.textContent = String(new Date().getFullYear());

function initCursor() {
  if (!finePointer.matches || reduceMotion.matches) return;
  const dot = document.querySelector('.cursor-dot');
  const ring = document.querySelector('.cursor-ring');
  const label = ring.querySelector('span');
  body.classList.add('has-custom-cursor');
  let pointerX = -100;
  let pointerY = -100;
  let ringX = pointerX;
  let ringY = pointerY;
  let frame = 0;

  function move(event) {
    pointerX = event.clientX;
    pointerY = event.clientY;
    const target = event.target instanceof Element ? event.target.closest('[data-cursor]') : null;
    const text = target?.getAttribute('data-cursor') || '';
    ring.classList.toggle('is-active', Boolean(target));
    label.textContent = text;
    dot.style.opacity = '1';
    ring.style.opacity = '1';
  }
  function leave() {
    dot.style.opacity = '0';
    ring.style.opacity = '0';
  }
  function animate() {
    ringX += (pointerX - ringX) * .17;
    ringY += (pointerY - ringY) * .17;
    dot.style.transform = `translate3d(${pointerX}px,${pointerY}px,0)`;
    ring.style.transform = `translate3d(${ringX}px,${ringY}px,0)`;
    frame = requestAnimationFrame(animate);
  }
  window.addEventListener('pointermove', move, { passive: true });
  document.documentElement.addEventListener('mouseleave', leave);
  animate();
}
initCursor();

function initBackground() {
  const canvas = document.querySelector('.background-canvas');
  const context = canvas.getContext('2d', { alpha: true });
  if (!context) return;

  const pointer = { x: -1000, y: -1000 };
  let points = [];
  let width = 0;
  let height = 0;
  let frame = 0;
  let dpr = 1;

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 1.35);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    const spacing = width < 680 ? 145 : 164;
    const columns = Math.max(4, Math.ceil(width / spacing));
    const rows = Math.max(4, Math.ceil(height / spacing));
    points = Array.from({ length: Math.min(columns * rows, 88) }, (_, index) => {
      const column = index % columns;
      const row = Math.floor(index / columns);
      const offset = row % 2 ? spacing * .44 : 0;
      const x = column * spacing + offset - spacing * .4;
      const y = row * spacing - spacing * .3;
      return { x, y, phase: Math.random() * Math.PI * 2, speed: .12 + Math.random() * .12, radius: .7 + Math.random() * .7 };
    });
    draw(0);
  }

  function draw(time = 0) {
    context.clearRect(0, 0, width, height);
    const seconds = time * .001;
    const motion = reduceMotion.matches ? 0 : 1;
    const positions = points.map((point) => {
      const baseX = point.x + Math.sin(seconds * point.speed + point.phase) * 9 * motion;
      const baseY = point.y + Math.cos(seconds * point.speed * .8 + point.phase) * 8 * motion;
      const dx = pointer.x - baseX;
      const dy = pointer.y - baseY;
      const distance = Math.hypot(dx, dy);
      const pull = distance < 185 ? (1 - distance / 185) * 10 : 0;
      return { x: baseX + (distance ? dx / distance * pull : 0), y: baseY + (distance ? dy / distance * pull : 0), radius: point.radius, distance };
    });
    for (let i = 0; i < positions.length; i += 1) {
      for (let j = i + 1; j < positions.length; j += 1) {
        const a = positions[i];
        const b = positions[j];
        const distance = Math.hypot(a.x - b.x, a.y - b.y);
        if (distance > 148) continue;
        const midpointDistance = Math.hypot(pointer.x - (a.x + b.x) / 2, pointer.y - (a.y + b.y) / 2);
        const lift = midpointDistance < 220 ? .075 : 0;
        context.strokeStyle = `rgba(67,230,197,${(1 - distance / 148) * .045 + lift})`;
        context.lineWidth = .65;
        context.beginPath();
        context.moveTo(a.x, a.y);
        context.lineTo(b.x, b.y);
        context.stroke();
      }
    }
    positions.forEach((point) => {
      context.fillStyle = point.distance < 190 ? 'rgba(121,241,219,.55)' : 'rgba(121,241,219,.18)';
      context.beginPath();
      context.arc(point.x, point.y, point.radius, 0, Math.PI * 2);
      context.fill();
    });
  }

  function tick(time) {
    draw(time);
    frame = document.hidden || reduceMotion.matches ? 0 : requestAnimationFrame(tick);
  }
  function start() {
    if (frame || document.hidden || reduceMotion.matches) return;
    frame = requestAnimationFrame(tick);
  }
  function stop() {
    if (!frame) return;
    cancelAnimationFrame(frame);
    frame = 0;
  }
  function setPointer(event) { pointer.x = event.clientX; pointer.y = event.clientY; }
  function clearPointer() { pointer.x = -1000; pointer.y = -1000; }
  function motionChanged() { if (reduceMotion.matches) { stop(); draw(0); } else start(); }

  resize();
  start();
  window.addEventListener('resize', resize, { passive: true });
  if (finePointer.matches) {
    window.addEventListener('pointermove', setPointer, { passive: true });
    document.documentElement.addEventListener('mouseleave', clearPointer);
  }
  document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());
  reduceMotion.addEventListener('change', motionChanged);
}
initBackground();
