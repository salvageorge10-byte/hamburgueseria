/* Carrito: compartido entre la carta y las páginas de producto (localStorage).
   El pedido se manda armado por WhatsApp; los precios se confirman ahí. */
(() => {
  const P = window.NEGOCIO;
  const slug = P.nombre.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const CLAVE = slug + '-carrito';
  const CLAVE_DATOS = slug + '-datos';
  const leer = (k, def) => { try { return JSON.parse(localStorage.getItem(k)) || def; } catch (e) { return def; } };
  const guardarEn = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  let items = leer(CLAVE, []).filter((i) => P.buscar(i.id));

  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const chica = (p) => p.foto.replace('.webp', '-sm.webp');
  const enIndex = !!document.getElementById('carta');

  // Horarios para «¿Para cuándo?» (datos.js → pedidos)
  const aMin = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
  const horas = [];
  for (let m = aMin(P.pedidos.desde); m <= aMin(P.pedidos.hasta); m += P.pedidos.cadaMin) horas.push(`${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`);
  const conPrecio = () => items.length && items.every((i) => P.buscar(i.id).precio);
  const total = () => items.reduce((t, i) => t + P.precioDe(P.buscar(i.id), i.variante) * i.cant, 0);

  const ico = {
    envio: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="17" r="3"/><circle cx="18" cy="17" r="3"/><path d="M9 17h6l-2-7H8m5 0h3l2 7M4 10h5"/></svg>',
    retiro: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10 5.5 4h13L20 10M4 10h16v10H4zM9 20v-5h6v5"/></svg>',
    basura: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6m4-6v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
    wsp: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Z"/></svg>',
  };

  document.body.insertAdjacentHTML('beforeend', `
    <div class="carrito__fondo" hidden></div>
    <aside class="carrito" id="carrito" data-lenis-prevent role="dialog" aria-modal="true" aria-labelledby="carrito-titulo" hidden>
      <header class="carrito__cabeza">
        <div><h2 id="carrito-titulo">Tu carrito</h2><p class="carrito__cuenta"></p></div>
        <button class="carrito__cerrar" type="button" aria-label="Cerrar carrito">✕</button>
      </header>

      <div class="carrito__cuerpo">
        <div class="carrito__vacio">
          <img src="${P.hero.foto.replace('.webp', '-sm.webp')}" width="560" height="404" alt="">
          <p><b>Tu carrito está vacío</b>Elegí tus burgers y te armamos el pedido por WhatsApp.</p>
          <a class="btn btn--chico carrito__a-carta" href="index.html#carta">Ver la carta</a>
        </div>

        <ul class="carrito__lista"></ul>
        <button class="carrito__vaciar" type="button">Vaciar carrito</button>

        <form class="carrito__datos" novalidate>
          <h3>Entrega</h3>
          <fieldset class="entrega">
            <legend class="vh">¿Cómo lo querés?</legend>
            <label><input type="radio" name="entrega" value="Envío a domicilio" checked><span>${ico.envio}Envío</span></label>
            <label><input type="radio" name="entrega" value="Retiro en el local"><span>${ico.retiro}Retiro</span></label>
          </fieldset>
          <p class="entrega__dato" data-para="Retiro en el local">Pasás a buscarlo por ${P.direccion}.</p>
          <label class="campo campo--direccion"><span>Dirección</span><input name="direccion" autocomplete="street-address" placeholder="Calle, número y entre calles"></label>
          <div class="campos-dos">
            <label class="campo"><span>Tu nombre</span><input name="nombre" autocomplete="given-name"></label>
            <label class="campo"><span>¿Para cuándo?</span>
              <select name="hora"><option value="">Lo antes posible</option>${horas.map((h) => `<option>${h}</option>`).join('')}</select>
            </label>
          </div>
          <label class="campo"><span>Nota para el local <small>(opcional)</small></span><textarea name="nota" rows="2" placeholder="Ej.: tocar timbre, sin sal en las papas"></textarea></label>
          <p class="carrito__error" role="alert"></p>
        </form>
      </div>

      <footer class="carrito__pie">
        <div class="carrito__resumen"><span class="carrito__total"></span><span>Precio a confirmar</span></div>
        <button class="carrito__enviar" type="button">${ico.wsp}Enviar pedido por WhatsApp</button>
        <p>Te respondemos con el total y el tiempo de entrega.</p>
      </footer>
    </aside>
    <button class="carrito-flota carrito-btn" type="button" data-abrir-carrito aria-label="Ver carrito">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h2.2l2.3 11h10.8l2-8H6.4"/><circle cx="9.5" cy="19.5" r="1.4"/><circle cx="17" cy="19.5" r="1.4"/></svg>
      <span>Ver carrito</span><span class="carrito-n" hidden>0</span>
    </button>`);

  const $ = (s) => document.querySelector(s);
  const panel = $('#carrito');
  const fondo = $('.carrito__fondo');
  const lista = $('.carrito__lista');
  const form = $('.carrito__datos');
  const error = $('.carrito__error');
  let ultimoFoco = null;
  const flota = $('.carrito-flota');
  // El botón flotante aparece cuando el header ya no está a la vista
  const pie = document.querySelector('.pie');
  const verFlota = () => {
    const llegoAlPie = pie && pie.getBoundingClientRect().top < window.innerHeight - 120;
    flota.classList.toggle('a-la-vista', window.scrollY > 500 && !llegoAlPie);
  };
  verFlota();
  window.addEventListener('scroll', verFlota, { passive: true });

  // Datos de la persona: se recuerdan para el próximo pedido
  const datos = leer(CLAVE_DATOS, {});
  ['direccion', 'nombre'].forEach((k) => { if (datos[k]) form[k].value = datos[k]; });
  if (datos.entrega === 'Envío a domicilio' || datos.entrega === 'Retiro en el local') form.querySelectorAll('[name=entrega]').forEach((r) => { r.checked = r.value === datos.entrega; });

  const abrir = () => {
    ultimoFoco = document.activeElement;
    panel.hidden = false; fondo.hidden = false;
    requestAnimationFrame(() => { panel.classList.add('is-abierto'); fondo.classList.add('is-abierto'); });
    document.documentElement.classList.add('sin-scroll');
    if (window.MK && window.MK.lenis) window.MK.lenis.stop();
    $('.carrito__cerrar').focus();
  };
  const cerrar = () => {
    panel.classList.remove('is-abierto'); fondo.classList.remove('is-abierto');
    document.documentElement.classList.remove('sin-scroll');
    if (window.MK && window.MK.lenis) window.MK.lenis.start();
    setTimeout(() => { panel.hidden = true; fondo.hidden = true; }, 380);
    if (ultimoFoco) ultimoFoco.focus();
  };
  $('.carrito__cerrar').addEventListener('click', cerrar);
  fondo.addEventListener('click', cerrar);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden) cerrar(); });
  document.querySelectorAll('[data-abrir-carrito]').forEach((b) => b.addEventListener('click', abrir));
  $('.carrito__a-carta').addEventListener('click', (e) => { if (enIndex) { e.preventDefault(); cerrar(); setTimeout(() => (window.MK && MK.lenis ? MK.lenis.scrollTo('#carta') : $('#carta').scrollIntoView()), 400); } });

  const contar = () => items.reduce((n, i) => n + i.cant, 0);
  const plural = (n) => `${n} ${n === 1 ? 'producto' : 'productos'}`;

  const lineaHTML = (i, k) => {
    const p = P.buscar(i.id);
    const v = P.varianteDe(p);
    const opciones = v && v.opciones.length <= 3
      ? `<div class="linea__vars" role="group" aria-label="${esc(v.nombre)}">${v.opciones.map((o) => `<button type="button" data-var="${k}" data-op="${esc(o)}" aria-pressed="${o === i.variante}">${esc(o)}</button>`).join('')}</div>`
      : (i.variante ? `<span class="linea__var">${esc(i.variante)}</span>` : '');
    return `<li class="linea" data-k="${k}">
      <a class="linea__foto" href="producto.html?id=${p.id}" tabindex="-1"><img src="${chica(p)}" alt="" width="80" height="96" loading="lazy"></a>
      <div class="linea__info">
        <div class="linea__fila"><a class="linea__nombre" href="producto.html?id=${p.id}">${esc(p.nombre)}</a>
          <button type="button" class="linea__quitar" data-quitar="${k}" aria-label="Quitar ${esc(p.nombre)}">${ico.basura}</button></div>
        ${opciones}
        ${i.nota ? `<span class="linea__nota">«${esc(i.nota)}»</span>` : ''}
        <div class="cantidad cantidad--chica">
          <button type="button" data-menos="${k}" aria-label="Uno menos de ${esc(p.nombre)}">−</button>
          <output>${i.cant}</output>
          <button type="button" data-mas="${k}" aria-label="Uno más de ${esc(p.nombre)}">+</button>
        </div>
      </div>
    </li>`;
  };

  const pintar = () => {
    const n = contar();
    document.querySelectorAll('.carrito-n').forEach((el) => { el.textContent = n; el.hidden = n === 0; });
    document.querySelectorAll('[data-abrir-carrito]').forEach((b) => b.setAttribute('aria-label', `Ver carrito, ${plural(n)}`));
    panel.classList.toggle('is-vacio', n === 0);
    flota.classList.toggle('tiene', n > 0);
    $('.carrito__cuenta').textContent = n ? plural(n) : '';
    $('.carrito__total').textContent = conPrecio() ? P.precio(total()) : plural(n);
    $('.carrito__resumen span:last-child').textContent = conPrecio() ? 'Total aproximado, sin envío' : 'Precio a confirmar';
    lista.innerHTML = items.map(lineaHTML).join('');


    guardarEn(CLAVE, items);
  };

  const sumar = (id, variante = '', cant = 1, nota = '') => {
    const igual = items.find((i) => i.id === id && i.variante === variante && i.nota === nota);
    if (igual) igual.cant += cant; else items.push({ id, variante, cant, nota });
  };

  panel.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const d = b.dataset;
    if (d.mas) items[d.mas].cant++;
    else if (d.menos) { const i = items[d.menos]; i.cant--; if (i.cant < 1) items.splice(d.menos, 1); }
    else if (d.quitar) items.splice(d.quitar, 1);
    else if (d.var) {
      const i = items[d.var];
      if (i.variante === d.op) return;
      items.splice(d.var, 1);
      sumar(i.id, d.op, i.cant, i.nota);
    } else if (b.classList.contains('carrito__vaciar')) items = [];
    else return;
    pintar();
  });

  window.Carrito = {
    agregar(id, variante = '', cant = 1, nota = '') {
      const p = P.buscar(id);
      if (!p) return;
      sumar(id, variante, cant, nota);
      pintar();
      document.querySelectorAll('.carrito-btn').forEach((b) => { b.classList.remove('is-pop'); void b.offsetWidth; b.classList.add('is-pop'); });
    },
    abrir,
  };

  // Botón + de las cards: suma la primera opción (simple, carne…)
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-agregar]');
    if (!b) return;
    e.preventDefault();
    const p = P.buscar(b.dataset.agregar);
    const v = P.varianteDe(p);
    window.Carrito.agregar(p.id, v ? v.opciones[0] : '');
    b.classList.remove('is-ok'); void b.offsetWidth; b.classList.add('is-ok');
  });

  // Entrega: muestra lo que corresponde a cada opción
  const verEntrega = () => {
    const e = form.entrega.value;
    form.querySelector('.campo--direccion').hidden = e !== 'Envío a domicilio';
    form.querySelectorAll('.entrega__dato').forEach((p) => { p.hidden = p.dataset.para !== e; });
  };
  form.addEventListener('change', verEntrega);
  verEntrega();

  $('.carrito__enviar').addEventListener('click', () => {
    error.textContent = '';
    if (!items.length) { error.textContent = 'Tu carrito está vacío.'; return; }
    const entrega = form.entrega.value;
    const dir = form.direccion.value.trim();
    const nombre = form.nombre.value.trim();
    if (entrega === 'Envío a domicilio' && !dir) { error.textContent = 'Poné la dirección para el envío.'; form.direccion.focus(); return; }
    guardarEn(CLAVE_DATOS, { direccion: dir, nombre, entrega });
    const lineas = items.map((i) => {
      const p = P.buscar(i.id);
      return `• ${i.cant} × *${p.nombre}*${i.variante ? ' (' + i.variante + ')' : ''}${i.nota ? ' — ' + i.nota : ''}${p.precio ? ' — ' + P.precio(P.precioDe(p, i.variante) * i.cant) : ''}`;
    });
    const texto = [
      `Hola, ${P.nombre}. Quiero hacer este pedido:`, '',
      ...lineas, '',
      conPrecio() ? `*Total aproximado:* ${P.precio(total())} (sin envío)` : null,
      `*Entrega:* ${entrega}${entrega === 'Envío a domicilio' ? ' — ' + dir : ''}`,
      `*Para:* ${form.hora.value || 'lo antes posible'}`,
      nombre ? `*Nombre:* ${nombre}` : null,
      form.nota.value.trim() ? `*Nota:* ${form.nota.value.trim()}` : null,
      '', '¿Me confirman el total y el tiempo de entrega? Muchas gracias.',
    ].filter((l) => l !== null).join('\n');
    window.open(P.wa(texto), '_blank', 'noopener');
  });

  pintar();
})();
