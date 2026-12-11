/* Página de cada producto: producto.html?id=<slug> */
(() => {
  const P = window.NEGOCIO;
  const id = new URLSearchParams(location.search).get('id');
  const p = P.buscar(id) || P.productos[0];
  const cat = P.categorias[p.cat];
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const nombreLargo = `${P.nombre} ${P.apellido}`.trim();
  const C = P.colores;
  [['--noche', C.fondo], ['--noche-2', C.fondo2], ['--naranja', C.acento], ['--naranja-texto', C.boton], ['--naranja-btn', C.boton], ['--naranja-hover', C.botonHover], ['--amarillo', C.amarillo], ['--rosa', C.neon], ['--rosa-texto', C.boton], ['--blanco', C.claro]]
    .forEach(([k, v]) => v && document.documentElement.style.setProperty(k, v));
  $('meta[name="theme-color"]').content = C.fondo;
  $$('[data-n]').forEach((el) => { const v = el.dataset.n.split('.').reduce((o, k) => (o == null ? o : o[k]), P); if (el.tagName === 'IMG') el.src = v; else el.textContent = v ?? ''; });
  $$('[data-wa]').forEach((a) => { a.href = P.wa(a.dataset.wa ? `Hola, ${P.nombre}. Quiero hacer un pedido.` : ''); });
  $('.nav__marca').setAttribute('aria-label', `${nombreLargo}, inicio`);
  $('link[rel="icon"]').href = P.logo;
  const ig = $('.pie__ig');
  if (P.instagram) { ig.href = `https://www.instagram.com/${P.instagram}/`; ig.textContent = '@' + P.instagram; } else ig.remove();

  document.title = `${p.nombre} — ${nombreLargo}`;
  const meta = (sel, v) => { const m = document.querySelector(sel); if (m) m.setAttribute('content', v); };
  meta('meta[name="description"]', `${p.nombre} de ${nombreLargo}: ${p.desc} Pedí por WhatsApp.`);
  meta('meta[property="og:title"]', `${p.nombre} · ${nombreLargo}`);
  meta('meta[property="og:description"]', p.desc);
  meta('meta[property="og:image"]', p.foto);

  // Volver a la carta, al mismo apartado
  $('.prod__volver').href = `index.html#c-${p.cat}`;

  const foto = $('.prod__foto img');
  foto.src = p.foto; foto.srcset = `${p.foto.replace('.webp', '-sm.webp')} 560w, ${p.foto} 1100w`; foto.sizes = '(max-width: 760px) 100vw, 50vw'; foto.width = 800; foto.height = 1000; foto.alt = `${p.nombre} de ${P.nombre}`;
  if (p.tag) foto.insertAdjacentHTML('afterend', `<span class="card__tag">${p.tag}</span>`);
  $('.prod__cat').textContent = cat.nombre;
  $('.prod__info h1').textContent = p.nombre;
  $('.prod__desc').textContent = p.desc;
    $('.prod__datos').innerHTML = cat.datos.map((d) => `<li>${d}</li>`).join('');

  // Variantes reales (medallón, relleno, estilo…)
  const v = P.varianteDe(p);
  const caja = $('.prod__opciones');
  if (v) {
    caja.hidden = false;
    caja.querySelector('legend').textContent = v.nombre;
    caja.querySelector('div').innerHTML = v.opciones.map((o, i) =>
      `<label><input type="radio" name="variante" value="${o}"${i === 0 ? ' checked' : ''}><span>${o}</span></label>`).join('');
  }

  const form = $('.prod__form');
  const out = form.querySelector('output');
  let cant = 1;
  form.querySelectorAll('[data-cant]').forEach((b) => b.addEventListener('click', () => {
    cant = Math.max(1, cant + Number(b.dataset.cant));
    out.textContent = cant;
  }));
  const elegida = () => (v ? form.variante.value : '');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    window.Carrito.agregar(p.id, elegida(), cant, form.nota.value.trim());
    cant = 1; out.textContent = 1; form.nota.value = '';
  });

  // Pedir solo este producto
  const wsp = $('.prod__wsp');
  const armar = () => {
    const nota = form.nota.value.trim();
    const t = `Hola, ${P.nombre}. Quiero ${cant} × *${p.nombre}*${elegida() ? ' (' + elegida() + ')' : ''}${nota ? ' — ' + nota : ''}. ¿Me confirman el precio y la demora? Muchas gracias.`;
    wsp.href = P.wa(t);
  };
  const verPrecio = () => { if (p.precio) $('.prod__precio span').innerHTML = `<b>${P.precio(P.precioDe(p, elegida()) * cant)}</b>`; };
  form.addEventListener('input', verPrecio);
  form.addEventListener('click', verPrecio);
  verPrecio();
  form.addEventListener('input', armar);
  form.addEventListener('click', armar);
  armar();

  // Relacionados: otros de la misma categoría (o de burgers si no alcanzan)
  const rel = P.productos.filter((x) => x.cat === p.cat && x.id !== p.id)
    .concat(P.productos.filter((x) => x.cat === Object.keys(P.categorias)[0] && x.id !== p.id && x.cat !== p.cat))
    .slice(0, 4);
  $('.prod__rel .cards').innerHTML = rel.map((x) => `
    <li class="card">
      <figure><img src="${x.foto.replace('.webp', '-sm.webp')}" width="800" height="1000" alt="${x.nombre}" loading="lazy">${x.tag ? `<span class="card__tag">${x.tag}</span>` : ''}</figure>
      <button class="card__mas" type="button" data-agregar="${x.id}" aria-label="Agregar ${x.nombre} al carrito"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>
      <h4><a class="card__link" href="producto.html?id=${x.id}">${x.nombre}</a></h4>
      <p>${x.desc}</p>
    </li>`).join('');
})();
