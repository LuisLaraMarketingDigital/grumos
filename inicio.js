// Instalación y arranque.
/* ---------- instalar en iPhone desde Safari ----------
   La app instalada no comparte datos con Safari: el personaje se crea después de instalar. */
const deWeb = location.protocol === 'https:' && window.top === window;
if (deWeb && navigator.serviceWorker) {
  const habia = navigator.serviceWorker.controller; // al llegar una versión nueva se recarga sola, si no hay nada a medias
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (habia && yo && donde === 'casa' && !T && modal.hidden) location.reload(); });
  navigator.serviceWorker.register('sw.js').catch(() => { });
}
if (navigator.standalone) navigator.storage?.persist?.().catch(() => { }); // pide a iOS que no borre el personaje
const faltaInstalar = () => deWeb && !navigator.standalone && (/iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
function instalar() {
  nav.hidden = true;
  view.innerHTML = `<div class="crear"><h1>Instala Grumos</h1><div id="prev">${bicho({ look: { ...lookAzar(), barba: 0 } }, 'feliz', true)}</div></div><div class="pad">
  <ol class="pasos"><li>Pulsa Compartir en Safari: el cuadrado con una flecha hacia arriba. Si no lo ves, está en el menú de los tres puntos.</li><li>Elige «Añadir a pantalla de inicio» y luego «Añadir».</li><li>Abre Grumos desde su icono y crea allí tu personaje.</li></ol>
  <button class="link" id="sin">Jugar aquí sin instalar</button></div>`;
  click('#sin', () => crear());
}

/* ---------- arranque ---------- */
// Botón de volver de Android. Devuelve true si ya no hay nada que cerrar.
function atras() {
  if (window.cerrarPrueba) { cerrarPrueba(); return false; }
  if (!modal.hidden) { cerrar(); return false; }
  if (T) { ($('#salir') || $('#mapa'))?.click(); return false; }
  if (yo && donde !== 'casa') { ir('casa'); return false; }
  return true;
}
setInterval(() => { tiempo(); if (yo && donde === 'casa' && !T && modal.hidden && $('#stage').hidden && !document.hidden && $('#pet')) { regaloDiario(); casa(); } }, 30000);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) return;
  tiempo(); if (T?.red) { pantalla(true); if (!T.p2p) leer(T); } else if (yo && donde === 'casa' && !T && modal.hidden && $('#pet')) { regaloDiario(); casa(); }
});
(async () => {
  try { yo = JSON.parse(localStorage.getItem(CLAVE)); if (yo) yo = completar(yo); } catch { yo = null; }
  try { // solo responde dentro de las apps
    const copia = await api('personaje'); nativa = true;
    if (!yo && copia?.look) yo = completar(copia);
  } catch { }
  if (yo) { const nueva = !yo.ayuda; guardar(); ir('casa'); regaloDiario(); if (nueva && yo.pod) ayuda(); } else if (faltaInstalar()) instalar(); else crear();
})();
