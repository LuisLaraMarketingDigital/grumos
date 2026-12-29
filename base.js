// Guardado, tiempo, monedas y utilidades de pantalla.
const $ = s => document.querySelector(s), view = $('#view'), nav = $('#nav'), modal = $('#modal');
const esc = t => String(t).replace(/[&<>"']/g, x => '&#' + x.charCodeAt(0) + ';');
const uid = () => Math.random().toString(36).slice(2, 10).padEnd(8, '0');
const uno = l => l[Math.floor(Math.random() * l.length)];
const CLAVE = 'grumos2', NIVELES = 10;
const hoy = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;

/* ---------- guardado ----------
   Las partidas de versiones anteriores pasan por completar(), que rellena lo que falte. */
let yo = null;
const CUENTAS = ['entrenos', 'nota80', 'nota100', 'duelos', 'comidas', 'banos', 'caricias', 'aventura', 'supers', 'paseos', 'perfectos', 'gasto', 'amigos'];
function completar(d) {
  const c = limpiar(d), n = d.need || {}, num = (v, max = 1e6) => Math.floor(entre(v, 0, max)), lista = (v, ok) => [...new Set(Array.isArray(v) ? v.filter(ok) : [])];
  const niv = {}, tengo = new Set(lista(d.ropa, id => { const r = ropa(id); return r && (r.t || r.p || r.a !== undefined); }));
  for (const k of PRUEBAS) { niv[k] = num(d.niv?.[k], NIVELES); ESCALERA[k].slice(0, niv[k]).filter(ropa).forEach(id => tengo.add(id)); }
  const tot = Object.fromEntries(CUENTAS.map(k => [k, num(d.tot?.[k])]));
  if (!d.tot) { tot.duelos = num(d.victorias); tot.entrenos = niv.fue + niv.int + niv.mot; }
  const casa = { tengo: {} }; for (const k in CASA) { casa.tengo[k] = [...new Set([0, ...lista(d.casa?.tengo?.[k], i => CASA[k].o[i])])]; casa[k] = casa.tengo[k].includes(d.casa?.[k]) ? d.casa[k] : 0; }
  const tal = {}; for (const k in TALENTOS) tal[k] = num(d.tal?.[k], TOPE_TALENTO);
  const dia = d.dia && typeof d.dia === 'object' ? { f: String(d.dia.f), ini: d.dia.ini || {}, hechas: lista(d.dia.hechas, Number.isInteger), extra: !!d.dia.extra } : null;
  // null: todavía no ha elegido poder. La experiencia de cada poder se conserva al cambiar
  const poder = d.pod && Object.hasOwn(PODERES, d.pod.t) ? { t: d.pod.t, xp: Object.fromEntries(TIPOS.filter(t => d.pod.xp?.[t]).map(t => [t, num(d.pod.xp[t], 9999)])), a: Object.hasOwn(PODERES, d.pod.a) && d.pod.a !== d.pod.t ? d.pod.a : null } : null;
  const p = d.paseo, amigos = {}; for (const [id, a] of Object.entries(d.amigos || {}).slice(0, 60)) amigos[id.replace(/\W/g, '').slice(0, 12)] = { n: String(a.n).slice(0, 12), g: num(a.g), p: num(a.p) };
  return {
    ...c, pod: poder, tal, niv, tot, casa, dia, amigos, ropa: [...tengo], need: { hambre: entre(n.hambre ?? 80, 5, 100), energia: entre(n.energia ?? 100, 0, 100), animo: entre(n.animo ?? 80, 5, 100), limpio: entre(n.limpio ?? 90, 5, 100) },
    monedas: num(d.monedas ?? 60), despensa: Object.fromEntries(Object.keys(COMIDAS).map(k => [k, num(d.despensa?.[k], 99)])), av: (Array.isArray(d.av) ? d.av : []).slice(0, 25).map(x => Math.floor(entre(x, 1, 3))),
    trastos: lista(d.trastos, i => TRASTOS[i]), paseo: p && PASEOS[p.k] && Number.isFinite(p.fin) ? { k: p.k, fin: p.fin } : null, logros: lista(d.logros, i => LOGROS[i]), jugados: lista(d.jugados, j => TXT[j]),
    racha: num(d.racha), torre: num(d.torre, 999), ultimo: String(d.ultimo || ''), copas: num(d.copas), victorias: num(d.victorias), visto4: num(d.visto4), ayuda: !!d.ayuda, bonus: num(d.bonus, 50),
    duerme: !!d.duerme, visto: entre(d.visto || Date.now(), 0, Date.now()), sonido: d.sonido !== false, vibra: d.vibra !== false, premios: Array.isArray(d.premios) ? d.premios.slice(-40).map(String) : []
  };
}
// En las apps se guarda además una copia en el móvil, fuera del navegador interno
let nativa = false, tCopia;
function guardar() {
  try { localStorage.setItem(CLAVE, JSON.stringify(yo)); } catch { }
  if (nativa) { clearTimeout(tCopia); tCopia = setTimeout(() => api('personaje', yo).catch(() => { }), 300); }
}
const sonido = () => !yo || yo.sonido;
const nivel = c => Math.floor((c.stats.fue + c.stats.int + c.stats.mot) / 6);
const aB64 = o => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o))));
const deB64 = t => JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t), x => x.charCodeAt(0))));
const codigo = () => 'GRUMO.' + aB64(yo);
const leerCodigo = t => { try { const m = String(t).trim().match(/^GRUMO\.([\w+/=]+)$/), o = m && deB64(m[1]); return o && o.id && o.stats && o.look ? o : null; } catch { return null; } };
const sello = (id, item) => Math.floor(azar('premio' + id + item)() * 1e6).toString(36);
const vale = (id, item) => `PREMIO.${item}.${sello(id, item)}`;

// El tiempo pasa aunque el juego esté cerrado (hasta 12 horas de golpe)
function tiempo() {
  if (!yo) return;
  const min = Math.min(720, Math.max(0, Date.now() - yo.visto) / 60000); yo.visto = Date.now();
  const n = yo.need;
  n.hambre = Math.max(5, n.hambre - min * .17 * (1 - yo.tal.tri * .15)); n.animo = Math.max(5, n.animo - min * .1); n.limpio = Math.max(5, n.limpio - min * .08);
  n.energia = Math.min(100, n.energia + min * (yo.duerme ? 4 : 1));
  if (yo.duerme && n.energia >= 100) yo.duerme = false;
  guardar();
}
const media = () => (yo.need.hambre + yo.need.animo + yo.need.limpio) / 3;
const animo = () => yo.duerme ? 'duerme' : media() > 65 ? 'feliz' : media() > 38 ? 'normal' : 'triste';
const da = (que, v) => { yo.need[que] = entre(yo.need[que] + v, 5, 100); };

// Sube la experiencia del poder que lleva puesto y avisa de lo que aprende
const xpDe = (t = yo.pod.t) => yo.pod.xp[t] || 0, nivPod = t => nivelPoder(xpDe(t));
function practica(v) {
  if (!yo.pod) return;
  const antes = nivPod(); yo.pod.xp[yo.pod.t] = xpDe() + v; const n = nivPod(), P = PODERES[yo.pod.t];
  if (n > antes) cola.push(`${P.n} sube al nivel ${n}${n === NIVEL_EFE ? `: aprende ${P.efe[0]}` : n === NIVEL_SUP ? `: aprende ${P.sup}` : n === NIVEL_APR ? ': ya puede aprender un segundo poder' : ''}`);
}

/* ---------- monedas, misiones y logros ---------- */
const MONEDA = '<svg class="mon" viewBox="0 0 24 24" aria-label="monedas"><circle cx="12" cy="12" r="11" fill="#dc9d00"/><circle cx="12" cy="12" r="8" fill="#ffc72e"/><path d="M9 8H15M12 8V16" stroke="#8f6230" stroke-width="2.500" stroke-linecap="round"/></svg>';
function cobrar(v) { v = Math.round(v * (1 + yo.tal.hor * .1)); yo.monedas += v; return v; }
function pagar(v) { if (yo.monedas < v) { aviso(`Te faltan ${v - yo.monedas} monedas`); return false; } yo.monedas -= v; suma('gasto', v); return true; }
function suma(que, v = 1) { yo.tot[que] += v; }
const cola = []; // avisos de premio que esperan a que la pantalla esté libre
function elegirMisiones(f) { const rnd = azar('mision' + yo.id + f), l = MISIONES.map((_, i) => i).filter(i => i !== 6 && i !== 9 || yo.av.length < 25), r = []; while (r.length < 3) r.push(l.splice(Math.floor(rnd() * l.length), 1)[0]); return r; }
function misiones() {
  if (yo.dia?.f !== hoy()) yo.dia = { f: hoy(), ini: { ...yo.tot }, hechas: [], extra: false };
  return elegirMisiones(yo.dia.f).map(i => { const [k, meta, t] = MISIONES[i]; return { i, t, meta, van: Math.min(meta, yo.tot[k] - (yo.dia.ini[k] || 0)), hecha: yo.dia.hechas.includes(i) }; });
}
// Reparte lo que se haya conseguido. Se llama después de cada acción.
function revisar() {
  if (!yo) return;
  for (const m of misiones()) if (!m.hecha && m.van >= m.meta) { yo.dia.hechas.push(m.i); cola.push(`Misión cumplida: +${cobrar(PAGA_MISION)} monedas`); }
  if (yo.dia.hechas.length === 3 && !yo.dia.extra) { yo.dia.extra = true; cola.push(`¡Las tres misiones! +${cobrar(PAGA_TRES)} monedas`); }
  LOGROS.forEach((l, i) => { if (yo.logros.includes(i)) return; const [v, m] = l[2](yo); if (v >= m) { yo.logros.push(i); cola.push(`Logro «${l[0]}»: +${cobrar(l[3])} monedas`); } });
  guardar();
}
setInterval(() => { if (cola.length && $('#stage').hidden && !['prueba', 'duelo'].includes(typeof T !== 'undefined' && T?.s?.fase) && $('#toast').className !== 'on') { aviso(cola.shift()); pita(880, .12); } }, 400);
const puntosTalento = () => Math.floor(nivel(yo) / NIVELES_POR_TALENTO) - Object.values(yo.tal).reduce((a, b) => a + b, 0);

/* ---------- utilidades de pantalla ---------- */
let tToast;
function aviso(t) { const e = $('#toast'); e.textContent = t; e.className = 'on'; clearTimeout(tToast); tToast = setTimeout(() => e.className = '', 2600); }
function abrir(html, alCerrar) {
  modal.innerHTML = `<div role="dialog" aria-modal="true">${html}</div>`; modal.hidden = false;
  modal.querySelectorAll('[data-x]').forEach(b => b.onclick = () => { cerrar(); alCerrar?.(); });
  modal.scrollTop = 0;
}
function cerrar() { modal.hidden = true; modal.innerHTML = ''; }
const centro = h => `<div class="centro">${h}</div>`;
async function copiar(t) { try { await navigator.clipboard.writeText(t); aviso('Copiado'); } catch { aviso('Mantén pulsado el texto para copiarlo'); } }
const click = (sel, f) => view.querySelectorAll(sel).forEach(b => b.onclick = () => f(b));

const NAV = [['casa', 'Casa', 'M4 14L16 4L28 14V28H19V19H13V28H4Z'], ['entrenar', 'Entrenar', 'M2 11H7V21H2ZM25 11H30V21H25ZM8 8H12V24H8ZM20 8H24V24H20ZM12 14H20V18H12Z'], ['aventura', 'Aventura', 'M3 7L12 3L20 7L29 3V25L20 29L12 25L3 29ZM12 6V22M20 10V26'], ['competir', 'Competir', 'M8 4H24V7H30C30 14 27 17 23 18C21 21 19 22 18 22V25H23V28H9V25H14V22C13 22 11 21 9 18C5 17 2 14 2 7H8Z'], ['armario', 'Armario', 'M11 4C12 8 20 8 21 4L30 9L27 16L23 14V28H9V14L5 16L2 9Z']];
let donde = 'casa';
function ir(p) {
  if (typeof T !== 'undefined' && T?.s?.solo && T.s.fase === 'fin') soltar();
  donde = p; nav.hidden = !yo;
  nav.innerHTML = NAV.map(n => `<button data-p="${n[0]}" ${n[0] === p ? 'aria-current="page"' : ''}><svg viewBox="0 0 32 32" aria-hidden="true"><path d="${n[2]}"/></svg>${n[1]}</button>`).join('');
  nav.querySelectorAll('button').forEach(b => b.onclick = () => ir(b.dataset.p));
  ({ casa, entrenar, aventura, competir, armario, tienda, diario })[p](); view.scrollTop = 0;
}
const vuelve = f => { const y = view.scrollTop; f(); view.scrollTop = y; }; // repinta sin mover la página
const cartera = () => `<span class="cartera">${MONEDA}${yo.monedas}</span>`;
