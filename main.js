/* Hamburguesería · efectos propios: header, burger de la entrada, carta, reseñas y el smash */
(() => {
  const { reduceMotion, finePointer, $, $$ } = window.MK;

  // Header: transparente sobre la entrada, con fondo cuando bajás
  const nav = $('.nav');
  const pintarNav = () => nav.classList.toggle('is-solido', window.scrollY > 40);
  pintarNav();
  window.addEventListener('scroll', pintarNav, { passive: true });

  // Menú del celular
  const boton = $('.nav__menu');
  const menu = $('#menu-movil');
  const abrir = (si) => {
    boton.setAttribute('aria-expanded', si);
    boton.setAttribute('aria-label', si ? 'Cerrar menú' : 'Abrir menú');
    menu.hidden = !si;
    document.body.style.overflow = si ? 'hidden' : '';
  };
  boton.addEventListener('click', () => abrir(menu.hidden));
  $$('a', menu).forEach((a) => a.addEventListener('click', () => abrir(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) abrir(false); });

  // ¿Está abierto ahora? (horario de datos.js, hora de Argentina)
  const abierto = $('.hero__abierto');
  const H = window.NEGOCIO.horario;
  if (abierto && H.abre) {
    const ar = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Argentina/Buenos_Aires' }));
    const min = ar.getHours() * 60 + ar.getMinutes();
    const aMin = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
    const si = H.dias.includes(ar.getDay()) && min >= aMin(H.abre) && min <= aMin(H.cierra);
    abierto.classList.toggle('is-abierto', si);
    abierto.lastChild.textContent = si ? `Abierto ahora, hasta las ${H.cierra === '23:59' ? '00:00' : H.cierra}` : (H.dias.includes(ar.getDay()) && min < aMin(H.abre) ? `Hoy abrimos a las ${H.abre}` : H.texto);
  }

  // Burger de la entrada: cae sobre la marca, queda flotando y sigue un poco al mouse
  const burger = $('.hero__burger');
  if (burger && !reduceMotion) {
    gsap.timeline({ delay: 0.35 })
      .from(burger, { y: -120, scale: 0.82, rotation: -8, opacity: 0, duration: 1.1, ease: 'back.out(1.6)' })
      .add(() => gsap.to(burger, { y: -12, duration: 2.6, ease: 'sine.inOut', yoyo: true, repeat: -1 }));
    if (finePointer) {
      const giro = gsap.quickTo(burger, 'rotation', { duration: 0.8, ease: 'power3' });
      const corre = gsap.quickTo(burger, 'x', { duration: 0.8, ease: 'power3' });
      $('.hero').addEventListener('pointermove', (e) => {
        const dx = e.clientX / innerWidth - 0.5;
        giro(dx * 6);
        corre(dx * 24);
      });
    }
  }

  // Entrada sin parpadeo: el CSS esconde estos elementos hasta que sus animaciones ya están armadas
  $$('.hero [data-intro], .hero__marca, .hero__burger').forEach((el) => { el.style.visibility = 'visible'; });

  // Carta: el apartado en pantalla se marca en la barra
  const apartados = $$('.apartados a');
  apartados.forEach((a) => {
    const destino = $(a.getAttribute('href'));
    ScrollTrigger.create({
      trigger: destino, start: 'top 45%', end: 'bottom 45%',
      onToggle: (self) => {
        if (!self.isActive) return;
        apartados.forEach((b) => b.classList.toggle('is-activo', b === a));
        const barra = a.parentElement;
        barra.scrollTo({ left: a.offsetLeft - (barra.clientWidth - a.offsetWidth) / 2, behavior: 'smooth' });
      },
    });
  });

  // Reseñas: tira que corre sola (se duplica para el loop) y frena con el mouse
  const tira = $('.resenas__tira');
  const esCelu = window.matchMedia('(max-width: 760px)').matches;
  // En el celular las reseñas se deslizan con el dedo (sin cinta automática)
  if (tira && !reduceMotion && !esCelu) {
    $$('.resena', tira).forEach((r) => {
      const copia = r.cloneNode(true);
      copia.setAttribute('aria-hidden', 'true');
      tira.appendChild(copia);
    });
    tira.style.setProperty('--dur', ($$('.resena', tira).length * 5) + 's');
    tira.classList.add('is-andando');
  }

  // Fotos bajo el smash: en el celular van pasando solas, en bucle continuo
  const fotos = $('.smash__fotos');
  if (fotos && esCelu && !reduceMotion) {
    const pista = document.createElement('div');
    pista.className = 'fotos__pista';
    const figs = [...fotos.children];
    figs.forEach((f) => pista.appendChild(f));
    figs.forEach((f) => { const c = f.cloneNode(true); c.setAttribute('aria-hidden', 'true'); pista.appendChild(c); });
    fotos.appendChild(pista);
    fotos.classList.add('pasando');
    pista.style.setProperty('--dur', figs.length * 7 + 's');
  }

  // ---------- Momento estrella: el smash, en una sola pantalla ----------
  const escena = $('.smash__escena');
  if (!escena) return;
  const svg = $('.smash__svg', escena);
  const q = (s) => $(s, svg);
  const pasos = $$('.paso', escena);

  const tl = gsap.timeline({ paused: true, repeat: -1, repeatDelay: 0.4 });
  tl.addLabel('p0')
    .set([q('.s-cheddar'), q('.s-pan-arriba'), q('.s-pan-abajo')], { opacity: 0, y: 0 })
    .set([q('.s-carne'), q('.s-cheddar')], { y: 0 })
    .set(q('.s-bola'), { attr: { cx: 300, cy: 276, rx: 44, ry: 42 } })
    .set(q('.s-espatula'), { y: 0 })
    .set([q('.s-humo'), q('.s-tsss')], { opacity: 0, y: 0 })
    .from(q('.s-carne'), { y: -220, duration: 0.7, ease: 'bounce.out' })
    .fromTo(q('.s-calor'), { opacity: 0.2 }, { opacity: 0.7, duration: 0.5, yoyo: true, repeat: 3 }, '<')
    .addLabel('p1', '+=0.2')
    .to(q('.s-espatula'), { y: 126, duration: 0.35, ease: 'power4.in' }, 'p1')
    .to(q('.s-bola'), { attr: { cy: 304, rx: 84, ry: 14 }, duration: 0.18, ease: 'power2.out' }, 'p1+=0.27')
    .to(q('.s-humo'), { opacity: 0.85, y: -30, duration: 0.9, ease: 'power1.out' }, 'p1+=0.3')
    .to(q('.s-tsss'), { opacity: 1, y: -10, duration: 0.3 }, 'p1+=0.35')
    .to(q('.s-espatula'), { y: -40, duration: 0.6, ease: 'power2.out' }, 'p1+=0.9')
    .to([q('.s-humo'), q('.s-tsss')], { opacity: 0, duration: 0.5 }, 'p1+=1.3')
    .addLabel('p2', 'p1+=1.8')
    .fromTo(q('.s-cheddar'), { y: -180, opacity: 1 }, { y: 0, duration: 0.55, ease: 'power3.in' }, 'p2')
    .to(q('.s-cheddar'), { scaleY: 1.25, transformOrigin: '50% 0%', duration: 0.6, ease: 'power1.inOut', yoyo: true, repeat: 1 }, 'p2+=0.6')
    .addLabel('p3', 'p2+=2')
    .fromTo(q('.s-pan-abajo'), { y: -24, opacity: 0 }, { opacity: 1, duration: 0.3 }, 'p3')
    .to([q('.s-carne'), q('.s-cheddar')], { y: -24, duration: 0.35, ease: 'power2.out' }, 'p3')
    .fromTo(q('.s-pan-arriba'), { y: -200, opacity: 1 }, { y: -24, duration: 0.55, ease: 'bounce.out' }, 'p3+=0.3')
    .to([q('.s-pan-abajo'), q('.s-carne'), q('.s-cheddar'), q('.s-pan-arriba')], { y: -60, duration: 0.5, ease: 'power2.inOut' }, 'p3+=1.5')
    .to([q('.s-pan-abajo'), q('.s-carne'), q('.s-cheddar'), q('.s-pan-arriba')], { opacity: 0, duration: 0.4 }, 'p3+=2.3')
    .addLabel('fin', 'p3+=2.7');

  const marcas = ['p0', 'p1', 'p2', 'p3', 'fin'].map((l) => tl.labels[l]);
  const marcar = () => {
    const t = tl.time();
    pasos.forEach((p, i) => {
      const activo = t >= marcas[i] && t < marcas[i + 1];
      p.classList.toggle('is-activo', activo);
      p.style.setProperty('--p', activo ? (t - marcas[i]) / (marcas[i + 1] - marcas[i]) : 0);
    });
  };
  tl.eventCallback('onUpdate', marcar);

  pasos.forEach((p, i) => p.addEventListener('click', () => {
    if (reduceMotion) { tl.seek(marcas[i + 1] - 0.01).pause(); marcar(); return; }
    tl.seek(marcas[i]).play();
  }));

  if (reduceMotion) {
    tl.seek(tl.labels.p3 + 1.4).pause();
    marcar();
  } else {
    ScrollTrigger.create({
      trigger: escena, start: 'top 75%', end: 'bottom 20%',
      onToggle: (self) => (self.isActive ? tl.play() : tl.pause()),
    });
  }
})();
