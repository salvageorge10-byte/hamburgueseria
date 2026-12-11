/* Arma la página con los datos de datos.js. Corre antes que las animaciones (motion-kit, main). */
(() => {
  const N = window.NEGOCIO;
  const C = N.colores;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const chica = (f) => f.replace(/\.webp$/, '-sm.webp');
  const flecha = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m0 0-6-6m6 6-6 6"/></svg>';
  const mas = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';

  // Colores: variables del CSS y fondos de cada sección
  const raiz = document.documentElement.style;
  [['--noche', C.fondo], ['--noche-2', C.fondo2], ['--naranja', C.acento], ['--naranja-texto', C.boton], ['--naranja-btn', C.boton],
    ['--naranja-hover', C.botonHover], ['--amarillo', C.amarillo], ['--rosa', C.neon], ['--rosa-texto', C.boton], ['--blanco', C.claro]]
    .forEach(([k, v]) => v && raiz.setProperty(k, v));
  $$('[data-bg], [data-fg]').forEach((el) => {
    if (C[el.dataset.bg]) el.dataset.bg = C[el.dataset.bg];
    if (C[el.dataset.fg]) el.dataset.fg = C[el.dataset.fg];
  });
  $('meta[name="theme-color"]').content = C.fondo;

  // Textos simples: data-n="clave" o "clave.subclave"
  const extra = { direccionCompleta: `${N.direccion}, ${N.barrio}`, horario: N.horario.texto };
  const valor = (k) => (k in extra ? extra[k] : k.split('.').reduce((o, p) => (o == null ? o : o[p]), N));
  $$('[data-n]').forEach((el) => {
    const v = valor(el.dataset.n);
    if (el.tagName === 'IMG') el.src = v; else el.textContent = v ?? '';
  });
  $$('[data-n-href]').forEach((el) => { el.href = valor(el.dataset.nHref); });

  // WhatsApp
  const msj = { pedido: `Hola, ${N.nombre}. Quiero hacer un pedido.`, consulta: `Hola, ${N.nombre}. Quería hacerles una consulta sobre la carta.` };
  $$('[data-wa]').forEach((a) => { a.href = N.wa(msj[a.dataset.wa] || ''); });

  // Título y descripción
  const nombreLargo = `${N.nombre} ${N.apellido}`.trim();
  document.title = `${nombreLargo} — ${N.queVende}`;
  const desc = `${N.queVende}. ${N.direccion}, ${N.barrio}. ${N.horario.texto}. Pedí por WhatsApp.`;
  $('meta[name="description"]').content = desc;
  $('meta[property="og:title"]').content = `${nombreLargo} · ${N.frase}`;
  $('meta[property="og:description"]').content = desc;
  $('link[rel="icon"]').href = N.logo;
  $('.nav__marca').setAttribute('aria-label', `${nombreLargo}, inicio`);
  $('.pie__datos img').alt = `Logo de ${nombreLargo}`;
  $('.wsp').setAttribute('aria-label', `Escribir a ${N.nombre} por WhatsApp`);
  const ig = $('.pie__ig');
  if (N.instagram) { ig.href = `https://www.instagram.com/${N.instagram}/`; ig.textContent = '@' + N.instagram; } else ig.remove();
  if (!N.frase2) $$('[data-n="frase2"]').forEach((e) => e.remove());

  // Portada
  const h = $('.hero__burger');
  h.src = N.hero.foto; h.srcset = `${chica(N.hero.foto)} 560w, ${N.hero.foto} ${N.hero.w}w`; h.sizes = '(max-width: 760px) 96vw, 42vw';
  h.width = N.hero.w; h.height = N.hero.h; h.alt = `${N.hero.nombre} de ${N.nombre}`;

  // Cinta con los nombres de la carta (dos vueltas para el loop)
  const nombres = N.productos.filter((p) => p.cat === Object.keys(N.categorias)[0]).map((p) => `<span>${esc(p.nombre)}</span>`).join('');
  $('.cinta .mk-marquee-inner').innerHTML = nombres + nombres;

  // Carta
  const tags = ['', 'card__tag--amarilla', 'card__tag--rosa'];
  const cardHTML = (p, i) => `
    <li class="card"><figure><img src="${chica(p.foto)}" srcset="${chica(p.foto)} 560w, ${p.foto} 1100w" sizes="(max-width: 760px) 46vw, (max-width: 1100px) 31vw, 24vw" decoding="async" width="800" height="1000" alt="${esc(p.nombre)}" loading="lazy">${p.tag ? `<span class="card__tag ${tags[i % 3]}">${esc(p.tag)}</span>` : ''}</figure>
      <button class="card__mas" type="button" data-agregar="${p.id}" aria-label="Agregar ${esc(p.nombre)} al carrito">${mas}</button>
      <h4><a class="card__link" href="producto.html?id=${p.id}">${esc(p.nombre)}</a></h4>
      <p>${esc(p.desc)}</p>${p.precio ? `<p class="card__precio">${(N.varianteDe(p) || {}).recargo ? 'Desde ' : ''}${N.precio(p.precio)}</p>` : ''}</li>`;
  const cats = Object.entries(N.categorias).map(([id, c]) => ({ id, ...c, items: N.productos.filter((p) => p.cat === id) })).filter((c) => c.items.length);
  $('.apartados').innerHTML = cats.map((c, i) => `<a href="#c-${c.id}"${i ? '' : ' class="is-activo"'}>${esc(c.nombre)} <small>${c.items.length}</small></a>`).join('');
  let n = 0;
  $('.carta__apartados').innerHTML = cats.map((c) => {
    const cabeza = c.banner
      ? `<div class="apartado__banner"><img src="${c.banner.foto}" srcset="${chica(c.banner.foto)} 560w, ${c.banner.foto} 1100w" sizes="(max-width: 760px) 92vw, 45vw" decoding="async" width="1100" height="733" alt="${esc(c.banner.alt)}" loading="lazy">
          <div><h3>${esc(c.nombre)}</h3><p>${esc(c.bajada)}</p>${c.banner.marca ? `<span class="marcador">${esc(c.banner.marca)}</span>` : ''}</div></div>`
      : `<div class="apartado__cabeza"><h3>${esc(c.nombre)}</h3><p>${esc(c.bajada)}</p></div>`;
    const clase = c.items.length >= 4 ? 'cards' : c.items.length === 3 ? 'cards cards--tres' : 'cards cards--dos';
    return `<div class="apartado" id="c-${c.id}">${cabeza}<ul class="${clase}">${c.items.map((p) => cardHTML(p, n++)).join('')}</ul></div>`;
  }).join('');

  // Momento smash
  $('.pasos').innerHTML = N.smash.pasos.map(([t, d], i) => `<li><button class="paso${i ? '' : ' is-activo'}" data-paso="${i}"><b>${esc(t)}</b><span>${esc(d)}</span></button></li>`).join('');
  const fotosSmash = $('.smash__fotos');
  if (N.smash.fotos && N.smash.fotos.length) {
    fotosSmash.innerHTML = N.smash.fotos.map((f) => `<figure><img src="${f.foto}" srcset="${chica(f.foto)} 560w, ${f.foto} 1100w" sizes="(max-width: 760px) 72vw, 30vw" width="620" height="1100" alt="${esc(f.texto)}" loading="lazy"><figcaption>${esc(f.texto)}</figcaption></figure>`).join('');
  } else fotosSmash.remove();

  // Reseñas
  if (N.resenas && N.resenas.length) {
    const g = N.google;
    const res = $('.resumen');
    if (g.link) res.href = g.link; else res.removeAttribute('href');
    if (g.ejemplo) $('.resumen__base').insertAdjacentHTML('afterend', '<span class="resumen__ejemplo">Reseñas de ejemplo</span>');
    const nota = parseFloat(String(g.nota).replace(',', '.')) || 5;
    $$('.estrellas--parcial').forEach((e) => e.style.setProperty('--llenas', (nota / 5) * 100 + '%'));
    $('.resenas__tira').innerHTML = N.resenas.map((r) => `
      <li class="resena"><header><span class="resena__inicial" aria-hidden="true">${esc(r.nombre[0])}</span><span><b>${esc(r.nombre)}</b><small>${esc(r.cuando)}</small></span><i class="g" aria-label="Publicado en Google">G</i></header>
        <span class="estrellas" aria-label="${r.estrellas} estrellas">${'★'.repeat(r.estrellas)}${r.estrellas < 5 ? `<s>${'★'.repeat(5 - r.estrellas)}</s>` : ''}</span><p>${esc(r.texto)}</p></li>`).join('');
  } else $$('[data-si="resenas"]').forEach((e) => e.remove());

  // El local
  const fl = $('.local__fotos');
  if (N.local.fotos && N.local.fotos.length) {
    fl.innerHTML = N.local.fotos.slice(0, 2).map((f, i) => `<figure class="${i ? 'f-mesa' : 'f-mural'}"><img src="${f.foto}" srcset="${chica(f.foto)} 560w, ${f.foto} 1100w" sizes="(max-width: 760px) 92vw, 30vw" width="1100" height="733" alt="${esc(f.alt)}" loading="lazy"><figcaption>${esc(f.texto)}</figcaption></figure>`).join('');
  } else fl.remove();

  // Cierre
  const ci = $('.pie__vaso img');
  if (N.cierre.foto) { ci.src = N.cierre.foto; ci.srcset = `${chica(N.cierre.foto)} 560w, ${N.cierre.foto} 1100w`; ci.sizes = '(max-width: 760px) 70vw, 28vw'; ci.alt = N.cierre.alt; ci.width = 1100; ci.height = 733; }
  else $('.pie__vaso').remove();

  // Datos estructurados para Google
  const ld = { '@context': 'https://schema.org', '@type': 'Restaurant', name: nombreLargo, servesCuisine: 'Hamburguesas', telephone: '+' + N.wsp,
    address: { '@type': 'PostalAddress', streetAddress: N.direccion, addressLocality: N.barrio, addressCountry: 'AR' } };
  if (N.instagram) ld.sameAs = [`https://www.instagram.com/${N.instagram}/`];
  const s = document.createElement('script'); s.type = 'application/ld+json'; s.textContent = JSON.stringify(ld); document.head.appendChild(s);
})();
