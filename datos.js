/* ============================================================
   DATOS DEL NEGOCIO — lo único que hay que tocar para adaptar la web.
   Cambiás este archivo, reemplazás las fotos en /img y listo.
   - Fotos: cada una en dos tamaños, nombre.webp (1100 px) y nombre-sm.webp (560 px).
   - Si un dato no existe (reseñas, precios, fotos del local), dejalo vacío y esa parte se esconde sola.
   ============================================================ */
window.NEGOCIO = {
  // Identidad
  nombre: 'Chato',                 // la palabra grande de la portada
  apellido: 'Burgers',             // va chiquito al lado del nombre en el header
  frase: 'Aplastada contra el fierro', // frase en neón de la portada y el cierre
  frase2: 'y servida al toque',    // segunda línea de la frase en el cierre (opcional)
  queVende: 'Burgers smash, papas y tragos en Vicente López',
  logo: 'img/logo.svg',            // cuadrado; puede ser .svg, .png o .webp
  instagram: 'chato.burgers',      // sin @ (vacío = no se muestra)

  // Contacto y local
  wsp: '5492216715279',            // WhatsApp con 549 + característica + número, sin espacios
  telefono: '221 671-5279',        // como se lee
  direccion: 'Av. Maipú 2150',
  barrio: 'Vicente López',
  mapa: 'https://www.google.com/maps/search/?api=1&query=Av.+Maip%C3%BA+2150+Vicente+L%C3%B3pez',
  horario: { texto: 'Martes a domingo, 19:30 a 00:00', dias: [0, 2, 3, 4, 5, 6], abre: '19:30', cierra: '23:59' }, // dias: 0 = domingo
  modos: 'Salón, retiro o envío',

  // Colores (la web entera se pinta con estos)
  colores: {
    fondo: '#14100E',      // fondo oscuro (portada, reseñas, footer)
    fondo2: '#2A1F1A',     // un tono más claro del fondo
    acento: '#E8401C',     // fondo del momento «smash»
    boton: '#C9300F',      // botones (texto blanco encima: que sea oscuro)
    botonHover: '#A82708',
    amarillo: '#F7B500',   // fondo de «El local» y etiquetas
    neon: '#FF7A45',       // brillo de las frases en neón
    claro: '#FFF6EE',      // texto claro
  },

  // Portada
  hero: { foto: 'img/hero.webp', w: 945, h: 681, nombre: 'La Chato', detalle: 'la más pedida' }, // foto recortada sin fondo

  // Carta
  carta: {
    titulo: 'La carta',
    bajada: 'Todas smash, en simple, doble o triple. Pan de papa tostado en la plancha.',
    pie: '¿Dudas con algún gusto? Escribinos y te ayudamos a elegir.',
  },
  categorias: {
    burgers: {
      nombre: 'Burgers', bajada: 'Bolita de carne aplastada en la plancha hasta que hace costra. Pedila simple, doble o triple.',
      banner: { foto: 'img/banner-burgers.webp', alt: 'Burger con cheddar sobre una tabla de madera', marca: 'recién salida' },
      datos: ['Medallón smash de 90 g', 'Simple, doble o triple', 'Pan de papa tostado'],
      variante: { nombre: 'Medallón', opciones: ['Simple', 'Doble', 'Triple'], recargo: [0, 2500, 5000] }, // recargo: lo que suma cada opción al precio
    },
    compartir: { nombre: 'Para compartir', bajada: 'Papas cortadas acá todos los días.', datos: ['Papas cortadas en el local', 'Salen calentitas en el envío'] },
    tomar: { nombre: 'Para tomar', bajada: 'Tragos de la barra, también para llevar.', datos: ['Los tragos también van con el envío'] },
  },
  // precio: número sin puntos (vacío = «Precio a confirmar por WhatsApp»)
  productos: [
    { id: 'chato-doble', nombre: 'La Chato', cat: 'burgers', tag: 'La más pedida', foto: 'img/chato-doble.webp', precio: 12900, desc: 'Doble medallón smash, doble cheddar, pepinos y salsa Chato.' },
    { id: 'triple-ahumada', nombre: 'Triple Ahumada', cat: 'burgers', tag: 'Para valientes', foto: 'img/triple-ahumada.webp', precio: 15900, desc: 'Tres medallones, cheddar, pastrami ahumado y cebolla a la plancha.' },
    { id: 'bacon-crunch', nombre: 'Bacon Crunch', cat: 'burgers', foto: 'img/bacon-crunch.webp', precio: 13400, desc: 'Cheddar, panceta crocante, lechuga, tomate y mayo de ajo.' },
    { id: 'fundida', nombre: 'Fundida', cat: 'burgers', tag: 'Bañada', foto: 'img/fundida.webp', precio: 13900, desc: 'Baño de cheddar caliente, panceta y huevo a la plancha.' },
    { id: 'americana', nombre: 'Americana', cat: 'burgers', foto: 'img/americana.webp', precio: 12900, desc: 'Cheddar, lechuga, tomate, cebolla, pepinos y salsa americana.' },
    { id: 'barbacoa', nombre: 'Barbacoa', cat: 'burgers', foto: 'img/barbacoa.webp', precio: 13400, desc: 'Cheddar, barbacoa ahumada y cebolla crispy.' },
    { id: 'rucula', nombre: 'Rúcula y alioli', cat: 'burgers', foto: 'img/rucula.webp', precio: 12900, desc: 'Queso tybo, rúcula, cebolla morada y alioli de la casa.' },
    { id: 'clasica', nombre: 'Clásica', cat: 'burgers', foto: 'img/clasica.webp', precio: 11400, desc: 'Queso, lechuga, tomate y cebolla. La que nunca falla.' },
    { id: 'pollo-crispy', nombre: 'Pollo crispy', cat: 'burgers', tag: 'Nueva', foto: 'img/pollo-crispy.webp', precio: 12400, desc: 'Pollo rebozado crocante, coleslaw y salsa picante suave.', sinVariante: true },

    { id: 'papas-parmesano', nombre: 'Papas con parmesano', cat: 'compartir', foto: 'img/papas-parmesano.webp', precio: 7200, desc: 'Papas fritas con parmesano, ajo y perejil.' },
    { id: 'papas-bandeja', nombre: 'Bandeja de papas', cat: 'compartir', tag: 'Para 2', foto: 'img/papas-bandeja.webp', precio: 9800, desc: 'Bandeja grande con dos salsas a elección.',
      variante: { nombre: 'Salsas', opciones: ['Cheddar y panceta', 'Alioli y barbacoa', 'Ketchup y mayo'] } },
    { id: 'papas-clasicas', nombre: 'Papas clásicas', cat: 'compartir', foto: 'img/papas-clasicas.webp', precio: 5900, desc: 'Las de siempre, con sal y nada más.' },

    { id: 'tragos', nombre: 'Tragos', cat: 'tomar', foto: 'img/tragos.webp', precio: 7500, desc: 'Tragos de la barra, servidos en el momento.',
      variante: { nombre: 'Trago', opciones: ['Fernet con coca', 'Gin tonic', 'Mojito', 'Negroni', 'Frutos rojos'] } },
  ],

  // Momento «smash» (la animación)
  smash: {
    titulo: 'El ruido de la felicidad',
    bajada: 'Así sale cada burger de la plancha.',
    pasos: [
      ['Bolita a la plancha', 'La plancha, prendida fuego.'],
      ['Smash', 'Aplastada contra el hierro: costra.'],
      ['Cheddar', 'Hasta que chorrea.'],
      ['Al pan, y sale', 'Directo a tu mesa o a tu casa.'],
    ],
    fotos: [], // opcional: [{ foto: 'img/plancha.webp', texto: 'La plancha, a pleno.' }, …]
  },

  // Reseñas de Google (vacío = la sección no aparece). En la demo son de ejemplo.
  google: { nota: '4,8', cantidad: 126, titulo: 'Excelente', link: '', ejemplo: true },
  resenas: [
    { nombre: 'Martina G.', cuando: 'Hace 2 semanas', estrellas: 5, texto: 'La Chato es de otro planeta. Llegó caliente y las papas crocantes, cosa rara en un envío.' },
    { nombre: 'Lucas R.', cuando: 'Hace un mes', estrellas: 5, texto: 'Pedimos por WhatsApp desde la web y en 35 minutos estaba en casa. Ya es nuestro lugar de los viernes.' },
    { nombre: 'Sofía P.', cuando: 'Hace 3 semanas', estrellas: 5, texto: 'El salón está buenísimo y la atención es un diez. La Fundida, imperdible.' },
    { nombre: 'Nicolás F.', cuando: 'Hace 2 meses', estrellas: 4, texto: 'Muy buenas burgers, bien jugosas. La bandeja de papas alcanza para dos tranquilo.' },
    { nombre: 'Camila T.', cuando: 'Hace una semana', estrellas: 5, texto: 'Las mejores smash de la zona, sin dudas. El pan tostado hace la diferencia.' },
    { nombre: 'Julián M.', cuando: 'Hace 5 meses', estrellas: 5, texto: 'Fui por recomendación y no me arrepiento. Precio justo y porciones grandes.' },
  ],

  // El local
  local: {
    titulo: 'Un salón para quedarse',
    voz: '«Abrimos con cuatro mesas y una plancha. Hoy los viernes hay que esperar lugar, y eso nos encanta.»',
    fotos: [
      { foto: 'img/salon.webp', alt: 'El salón con mesas de madera y luces cálidas', texto: 'El salón.' },
      { foto: 'img/salon-barra.webp', alt: 'La barra y las mesas del fondo', texto: 'La barra, de noche.' },
    ],
  },

  // Cierre (footer)
  cierre: { texto: 'Pedí por WhatsApp y te lo llevamos. O vení al salón, de martes a domingo desde las 19:30.', foto: 'img/cierre.webp', alt: 'Burger doble con papas sobre una tabla' },

  // Carrito: horarios que se pueden elegir en «¿Para cuándo?»
  pedidos: { desde: '20:00', hasta: '23:30', cadaMin: 30 },
};

/* ---- Ayudas (no hace falta tocarlas) ---- */
window.NEGOCIO.buscar = (id) => window.NEGOCIO.productos.find((p) => p.id === id);
window.NEGOCIO.varianteDe = (p) => {
  if (p.variante) return p.variante;
  if (p.sinVariante) return null;
  const c = window.NEGOCIO.categorias[p.cat];
  return c && c.variante ? c.variante : null;
};
window.NEGOCIO.precioDe = (p, variante) => {
  if (!p.precio) return 0;
  const v = window.NEGOCIO.varianteDe(p);
  const i = v && v.recargo ? v.opciones.indexOf(variante) : -1;
  return p.precio + (i > 0 ? v.recargo[i] : 0);
};
window.NEGOCIO.precio = (n) => (n ? '$' + Number(n).toLocaleString('es-AR') : '');
window.NEGOCIO.wa = (texto) => `https://wa.me/${window.NEGOCIO.wsp}${texto ? '?text=' + encodeURIComponent(texto) : ''}`;
