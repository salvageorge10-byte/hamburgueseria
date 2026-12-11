# Web de ejemplo · hamburguesería (ZEK)

Para adaptarla a un negocio:
1. Editá `datos.js` (nombre, logo, colores, WhatsApp, dirección, horario, carta, reseñas, local).
2. Reemplazá las fotos en `img/` (cada una en `nombre.webp` 1100 px y `nombre-sm.webp` 560 px). La del hero va recortada sin fondo.
3. Probá local: `npx serve .` y abrí el link.
4. Subí: `npx vercel --prod --yes` en esta carpeta.

Si un negocio no tiene reseñas, fotos del local o precios, dejá esa parte vacía en `datos.js` y la sección se esconde sola.
Para el negocio real, sacá el `noindex` de index.html y producto.html, el header `X-Robots-Tag` de vercel.json y la línea «Web de ejemplo hecha por ZEK» del footer.
