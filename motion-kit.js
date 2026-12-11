/* motion-kit.js · crear-web
 * Efectos de scroll tipo Babaus, manejados por atributos data-*.
 * Requiere, en este orden y antes de este archivo:
 *   https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js
 *   https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js
 *   https://cdn.jsdelivr.net/npm/lenis@1.1.13/dist/lenis.min.js
 * El momento estrella de cada sitio va en main.js, DESPUÉS de este archivo,
 * usando window.MK (ver references/efectos.md).
 */
(() => {
  gsap.registerPlugin(ScrollTrigger);
  // En el celular la barra del navegador cambia el alto al scrollear: que no recalcule los pins por eso
  ScrollTrigger.config({ ignoreMobileResize: true });

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const isMobile = () => window.innerWidth < 768;
  let finished = false;
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => gsap.utils.toArray(root.querySelectorAll(s));

  /* ---------- Scroll suave ---------- */
  let lenis = null;
  if (!reduceMotion && typeof Lenis !== 'undefined') {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  $$('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      const target = id.length > 1 && document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      lenis ? lenis.scrollTo(target, { offset: 0 }) : target.scrollIntoView();
    });
  });

  /* ---------- Nav: se esconde al bajar, vuelve al subir ---------- */
  const nav = $('[data-autohide]');
  if (nav) {
    ScrollTrigger.create({
      start: 120, end: 'max',
      onUpdate: (self) => nav.classList.toggle('is-hidden', self.direction === 1),
      onLeaveBack: () => nav.classList.remove('is-hidden'),
    });
  }

  window.MK = { reduceMotion, finePointer, isMobile, lenis, $, $$ };
  if (reduceMotion) {
    finish();
    return;
  }
  document.documentElement.classList.add('js-motion');

  /* ---------- Cursor propio + ráfaga al hacer clic ---------- */
  const cursor = $('.mk-cursor');
  if (cursor && finePointer) {
    const xTo = gsap.quickTo(cursor, 'x', { duration: 0.35, ease: 'power3' });
    const yTo = gsap.quickTo(cursor, 'y', { duration: 0.35, ease: 'power3' });
    window.addEventListener('pointermove', (e) => { cursor.classList.add('is-on'); xTo(e.clientX); yTo(e.clientY); });
    $$('a, button').forEach((el) => {
      el.addEventListener('pointerenter', () => cursor.classList.add('is-big'));
      el.addEventListener('pointerleave', () => cursor.classList.remove('is-big'));
    });
  }
  if (document.body.hasAttribute('data-click-burst')) {
    window.addEventListener('click', (e) => {
      for (let i = 0; i < 7; i++) {
        const b = document.createElement('span');
        const s = gsap.utils.random(8, 26);
        b.className = 'mk-pop';
        Object.assign(b.style, { width: s + 'px', height: s + 'px', left: e.clientX - s / 2 + 'px', top: e.clientY - s / 2 + 'px' });
        document.body.appendChild(b);
        gsap.fromTo(b, { scale: 0 }, {
          scale: 1, x: gsap.utils.random(-70, 70), y: gsap.utils.random(-140, -40),
          duration: gsap.utils.random(0.7, 1.2), ease: 'power2.out',
          onComplete: () => gsap.to(b, { scale: 1.4, opacity: 0, duration: 0.15, onComplete: () => b.remove() }),
        });
      }
    });
  }

  /* ---------- Título por letras: entrada + las letras se dispersan al scrollear ---------- */
  $$('[data-split-chars]').forEach((title) => {
    const word = title.textContent.trim();
    const host = title.closest('h1, h2') || title;
    host.setAttribute('aria-label', host.textContent.trim().replace(/\s+/g, ' '));
    title.setAttribute('aria-hidden', 'true');
    title.innerHTML = word.split('').map((c) => `<span class="mk-ch">${c === ' ' ? '&nbsp;' : c}</span>`).join('');
    const chars = $$('.mk-ch', title);
    const section = title.closest('section') || title;

    const intro = gsap.timeline({ delay: 0.15 });
    intro.from(chars, { yPercent: 115, rotate: 12, duration: 1.1, ease: 'back.out(1.6)', stagger: 0.06 })
      .add(() => gsap.set(title, { clipPath: 'none' }));

    if (title.dataset.splitChars !== 'static') {
      chars.forEach((ch, i) => {
        gsap.to(ch, {
          y: () => -window.innerHeight * gsap.utils.random(0.35, 0.9),
          rotate: gsap.utils.random(-25, 25), scale: gsap.utils.random(0.8, 1.15), ease: 'none',
          scrollTrigger: { trigger: section, start: 'top top', end: 'bottom top', scrub: 0.6 + i * 0.12 },
        });
      });
    }
  });
  const introEls = $$('[data-intro]');
  if (introEls.length) gsap.from(introEls, { y: 30, opacity: 0, duration: 0.8, ease: 'expo.out', stagger: 0.1, delay: 0.65 });

  /* ---------- Sello / logo que entra girando y rueda con el scroll ---------- */
  $$('[data-spin]').forEach((el) => {
    gsap.from(el, { scale: 0, rotate: -120, duration: 1.2, ease: 'elastic.out(1, .5)', delay: 0.75 });
    gsap.to(el, {
      rotate: 260, y: 220, ease: 'none',
      scrollTrigger: { trigger: el.closest('section'), start: 'top top', end: 'bottom top', scrub: true },
    });
  });

  /* ---------- Bloque que se va al bajar (pie del hero) ---------- */
  $$('[data-fade-out]').forEach((el) => {
    gsap.to(el, {
      y: -80, opacity: 0, ease: 'none',
      scrollTrigger: { trigger: el.closest('section'), start: '40% top', end: 'bottom top', scrub: true },
    });
  });

  /* ---------- Partículas que flotan y suben a distinta velocidad ----------
   * <div class="mk-particles" data-particles="16"></div>. La forma la da el CSS del sitio (.mk-particle). */
  $$('[data-particles]').forEach((box) => {
    const n = parseInt(box.dataset.particles, 10) || 14;
    const section = box.closest('section');
    for (let i = 0; i < n; i++) {
      const p = document.createElement('span');
      const s = gsap.utils.random(18, 120, 1);
      p.className = 'mk-particle';
      Object.assign(p.style, { width: s + 'px', height: s + 'px', left: gsap.utils.random(0, 96) + '%', top: gsap.utils.random(10, 95) + '%' });
      box.appendChild(p);
      gsap.from(p, { scale: 0, duration: 0.8, delay: 0.8 + i * 0.05, ease: 'back.out(3)' });
      gsap.to(p, { y: gsap.utils.random(-30, -12), x: gsap.utils.random(-10, 10), duration: gsap.utils.random(2, 4), repeat: -1, yoyo: true, ease: 'sine.inOut' });
      gsap.to(p, {
        yPercent: -gsap.utils.random(150, 700) * (s / 80), ease: 'none',
        scrollTrigger: { trigger: section, start: 'top top', end: 'bottom top', scrub: true },
      });
    }
  });

  /* ---------- Marquesina que acelera con la velocidad del scroll y cambia de sentido ---------- */
  $$('[data-marquee]').forEach((m) => {
    const inner = $('.mk-marquee-inner', m);
    if (!inner) return;
    const loop = gsap.to(inner, { xPercent: -50, ease: 'none', duration: parseFloat(m.dataset.marquee) || 28, repeat: -1 });
    ScrollTrigger.create({
      onUpdate: (self) => {
        const boost = 1 + Math.min(Math.abs(self.getVelocity()) / 250, 4);
        gsap.timeline()
          .to(loop, { timeScale: self.direction * boost, duration: 0.2, overwrite: true })
          .to(loop, { timeScale: self.direction, duration: 1 });
      },
    });
  });

  /* ---------- Párrafo que se enciende palabra por palabra ---------- */
  $$('[data-reveal-words]').forEach((el) => {
    const words = el.textContent.trim().split(/\s+/);
    el.innerHTML = words.map((w) => `<span class="mk-w">${w}</span>`).join(' ');
    gsap.fromTo($$('.mk-w', el), { opacity: 0.12 }, {
      opacity: 1, stagger: 0.05, ease: 'none',
      scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 45%', scrub: true },
    });
  });

  /* ---------- Fotos sueltas: caen girando y después flotan a distinta velocidad ---------- */
  $$('[data-scatter]').forEach((group) => {
    gsap.from(group.children, {
      scale: 0.4, opacity: 0, rotate: () => gsap.utils.random(-30, 30), duration: 1, ease: 'back.out(1.8)', stagger: 0.15,
      scrollTrigger: { trigger: group, start: 'top 75%' },
    });
  });
  $$('[data-speed]').forEach((el) => {
    gsap.to(el, {
      yPercent: parseFloat(el.dataset.speed) * 100, ease: 'none',
      scrollTrigger: { trigger: el.closest('section') || el, start: 'top bottom', end: 'bottom top', scrub: true },
    });
  });

  /* ---------- Contadores (solo con números reales y con fuente) ---------- */
  $$('[data-count]').forEach((el) => {
    const end = parseFloat(el.dataset.count);
    const obj = { v: 0 };
    el.textContent = '0';
    gsap.to(obj, {
      v: end, duration: 2.2, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 88%' },
      onUpdate: () => { el.textContent = Math.round(obj.v).toLocaleString('es-AR'); },
    });
  });

  /* ---------- Paneles apilados: el de abajo tapa al de arriba, que se achica y se ladea ----------
   * <div data-stack> con hijos .mk-stack-card; la foto de cada uno en .mk-stack-img */
  $$('[data-stack]').forEach((stack) => {
    const cards = gsap.utils.toArray(stack.children);
    cards.forEach((card, i) => {
      card.style.setProperty('--i', i);
      const img = $('.mk-stack-img > *', card);
      if (img) gsap.from(img, { scale: 1.35, ease: 'none', scrollTrigger: { trigger: card, start: 'top bottom', end: 'top 15%', scrub: true } });
      if (i === cards.length - 1) return;
      gsap.to(card, {
        scale: 0.9, rotate: i % 2 ? 1.5 : -1.5, ease: 'none',
        scrollTrigger: { trigger: cards[i + 1], start: 'top bottom', end: 'top 15%', scrub: true },
      });
    });
  });

  /* ---------- Galería horizontal pineada ----------
   * <section data-hscroll><div class="mk-h-track"> ... <figure class="mk-h-item"><div class="mk-h-img"><img></div></figure> */
  $$('[data-hscroll]').forEach((sec) => {
    // data-hscroll="desktop": en el celular queda como carrusel nativo que se desliza con el dedo
    if (sec.dataset.hscroll === 'desktop' && isMobile()) { sec.classList.add('mk-h-native'); return; }
    const track = $('.mk-h-track', sec);
    const getDistance = () => track.scrollWidth - window.innerWidth;
    const hTween = gsap.to(track, {
      x: () => -getDistance(), ease: 'none',
      scrollTrigger: { trigger: sec, start: 'top top', end: () => '+=' + getDistance(), pin: true, scrub: 1, invalidateOnRefresh: true },
    });
    $$('.mk-h-img img', sec).forEach((img) => {
      gsap.fromTo(img, { xPercent: -8 }, {
        xPercent: 8, ease: 'none',
        scrollTrigger: { trigger: img.closest('.mk-h-item'), containerAnimation: hTween, start: 'left right', end: 'right left', scrub: true },
      });
    });
    $$('.mk-h-item', sec).forEach((item, i) => {
      const k = isMobile() ? 0.5 : 1;
      gsap.fromTo(item, { rotate: i % 2 ? 6 : -6, y: (i % 2 ? 60 : -40) * k }, {
        rotate: 0, y: 0, ease: 'none',
        scrollTrigger: { trigger: item, containerAnimation: hTween, start: 'left right', end: 'center center', scrub: true },
      });
    });
  });

  /* ---------- Foto que se abre desde un círculo, pineada, con dato encima ----------
   * <section data-zoom><div class="mk-zoom-media"><img></div><div class="mk-zoom-copy">...[data-zoom-count="365"]...</div> */
  $$('[data-zoom]').forEach((sec) => {
    const tl = gsap.timeline({ scrollTrigger: { trigger: sec, start: 'top top', end: '+=160%', pin: true, scrub: 1 } })
      .fromTo($('.mk-zoom-media', sec), { clipPath: 'circle(13% at 50% 50%)' }, { clipPath: 'circle(75% at 50% 50%)', ease: 'power2.inOut', duration: 1 })
      .from($('.mk-zoom-media img', sec), { scale: 1.5, ease: 'power2.inOut', duration: 1 }, 0);
    const big = $('[data-zoom-count]', sec);
    if (big) {
      const c = { v: 0 };
      const end = parseFloat(big.dataset.zoomCount);
      tl.fromTo(c, { v: 0 }, { v: end, duration: 0.8, ease: 'power1.out', onUpdate: () => { big.textContent = Math.round(c.v).toLocaleString('es-AR'); } }, 0.2)
        .from(big, { scale: 0.5, duration: 0.8 }, 0.2);
    }
    const rest = $$('[data-zoom-after]', sec);
    if (rest.length) tl.from(rest, { y: 50, opacity: 0, duration: 0.4 }, 0.7);
  });

  /* ---------- Entrada elástica desde una esquina (mensajes, sellos, notas) ---------- */
  $$('[data-pop]').forEach((el) => {
    gsap.from(el, {
      scale: 0, opacity: 0, duration: 0.9, ease: 'elastic.out(1, .6)',
      transformOrigin: el.dataset.pop === 'right' ? '100% 100%' : '0% 100%',
      scrollTrigger: { trigger: el, start: 'top 85%' },
    });
  });

  /* ---------- Máscara circular que se abre (mapa, foto) ---------- */
  $$('[data-mask]').forEach((el) => {
    gsap.fromTo(el, { clipPath: 'circle(0% at 50% 50%)' }, {
      clipPath: 'circle(50% at 50% 50%)', duration: 1.4, ease: 'power4.inOut',
      scrollTrigger: { trigger: el, start: 'top 80%' },
    });
  });

  /* ---------- Entra deslizando de costado ---------- */
  $$('[data-slide]').forEach((el) => {
    gsap.from(el, {
      xPercent: el.dataset.slide === 'right' ? 30 : -30, opacity: 0, duration: 1, ease: 'expo.out',
      scrollTrigger: { trigger: el, start: 'top 85%' },
    });
  });

  /* ---------- Líneas grandes que se acomodan al llegar (cierre / footer) ---------- */
  $$('[data-lines]').forEach((box) => {
    gsap.from(box.children, {
      yPercent: 80, rotate: (i) => (i % 2 ? 6 : -6), opacity: 0, ease: 'none', stagger: 0.15,
      scrollTrigger: { trigger: box, start: 'top bottom', end: 'top 30%', scrub: true },
    });
  });

  // El fondo por sección se arma en finish(), después de que main.js cree sus pins.
  document.addEventListener('DOMContentLoaded', finish, { once: true });
  if (document.readyState !== 'loading') queueMicrotask(finish);

  /* ---------- Fondo y texto cambian de color según la sección ---------- */
  function finish() {
    if (finished) return;
    finished = true;
    // Se espera un frame para que el momento estrella de main.js ya haya creado su pin
    requestAnimationFrame(() => {
      // Manda la sección que está en el centro de la pantalla; al llegar al fondo, la última (el footer suele ser bajo)
      const bgs = $$('[data-bg]');
      let current = null;
      const paint = () => {
        if (!bgs.length) return;
        const mid = window.innerHeight / 2;
        const atEnd = window.scrollY >= ScrollTrigger.maxScroll(window) - 4;
        const sec = atEnd ? bgs[bgs.length - 1]
          : bgs.find((el) => { const r = el.getBoundingClientRect(); return r.top <= mid && r.bottom > mid; });
        if (!sec || sec === current) return;
        const first = current === null;
        current = sec;
        gsap.to('body', { backgroundColor: sec.dataset.bg, color: sec.dataset.fg, duration: first || reduceMotion ? 0 : 0.7, overwrite: 'auto' });
      };
      ScrollTrigger.create({ start: 0, end: 'max', onUpdate: paint, onRefresh: paint });
      paint();
      // Los pins del momento estrella (main.js) se crean después que los del kit: se ordenan por posición en la página
      // antes de calcular, si no la galería se pinea antes de tiempo y se monta sobre las secciones de arriba
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    });
    window.addEventListener('load', () => ScrollTrigger.refresh());
  }
})();
