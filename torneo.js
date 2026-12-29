// Motor de las competiciones. No dibuja nada: convierte una lista de mensajes en un estado.
// Todos los móviles leen la misma lista, así que todos calculan el mismo resultado.
// Minijuegos: gana quien más puntos sume. 2 o 3 personas, tres pruebas; 4 o más, torneo de cinco con dos premios exclusivos.
// Duelo: dos personajes, por asaltos. Los dos eligen a la vez y actúa antes el más veloz.
// Mensajes: join {c,bot,v} · quit {pid} · start {seed,p1,p2,modo,solo} · score {r,pid,raw} · go {r} · move {t,pid,m} · skip {t} · reset
const PRUEBAS = ['fue', 'int', 'mot'];
const NOMBRE = { fue: 'Fuerza', int: 'Inteligencia', mot: 'Velocidad' };
const JUEGOS = { fue: ['saco', 'barra', 'tambor'], int: ['serie', 'intruso', 'cuentas'], mot: ['rayos', 'carrera', 'cesta'] };
const MAX_JUGADORES = 8, MIN_TORNEO = 4, MAX_TURNOS = 30, ENERGIA = 6, REGLAS = 3; // REGLAS: sube al cambiar algo de este archivo o de poderes.js
const COSTE = { gol: 0, def: 0, obj: 0, pod: 2, efe: 2, apr: 2, sup: 5 };
const mejorStat = c => PRUEBAS.reduce((a, b) => c.stats[b] > c.stats[a] ? b : a);
const vidaDe = c => Math.round(130 + (c.stats.fue + c.stats.int + c.stats.mot) * .4 + c.tal.cor * 5);
// Lo que puede hacer un personaje en este asalto
function posibles(d, c) {
  const p = c.id, n = c.pod.n;
  return ['gol', 'pod', 'def', ...(n >= NIVEL_EFE ? ['efe'] : []), ...(c.pod.a ? ['apr'] : []), ...(n >= NIVEL_SUP ? ['sup'] : []), ...(c.obj && !d.usado[p] ? ['obj'] : [])].filter(m => d.ener[p] >= COSTE[m]);
}

function azar(texto) { // generador con semilla
  let h = 1779033703;
  for (const ch of String(texto)) h = Math.imul(h ^ ch.charCodeAt(0), 3432918353), h = h << 13 | h >>> 19;
  return () => {
    h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}
const entre = (v, a, b) => Math.min(b, Math.max(a, Number.isFinite(+v) ? +v : a));

// Quien aún no tiene poder recibe uno que depende de su identificador
function limpiaPoder(c) {
  const p = c.pod && typeof c.pod === 'object' ? c.pod : {}, t = Object.hasOwn(PODERES, p.t) ? p.t : TIPOS[Math.floor(azar('poder' + c.id)() * 6)];
  const n = Math.floor(entre(p.xp ? nivelPoder(entre(p.xp[t], 0, 9999)) : p.n, 1, MAX_PODER));
  return { t, n, a: n >= NIVEL_APR && Object.hasOwn(PODERES, p.a) && p.a !== t ? p.a : null };
}
// Deja un personaje recibido de fuera en un formato seguro
function limpiar(c) {
  c = c && typeof c === 'object' ? c : {};
  const s = c.stats || {}, p = c.puesto || {}, l = c.look || {}, puesto = {}, look = {};
  for (const z of ['cabeza', 'cara', 'cuerpo']) if (ropa(p[z])?.z === z) puesto[z] = p[z];
  for (const k in PARTES) look[k] = Math.floor(entre(l[k], 0, cuantos(k) - 1));
  for (const k in AJUSTES) look[k] = Math.round(entre(l[k] ?? 5, 0, 10));
  return {
    id: String(c.id || '').replace(/[^a-z0-9]/gi, '').slice(0, 12) || 'x', nombre: String(c.nombre || 'Grumo').slice(0, 16), look,
    stats: { fue: Math.round(entre(s.fue, 1, 99)), int: Math.round(entre(s.int, 1, 99)), mot: Math.round(entre(s.mot, 1, 99)) }, puesto,
    obj: Object.hasOwn(OBJETOS, c.obj) ? c.obj : null, hab: Object.hasOwn(HABILIDADES, c.hab) ? c.hab : null,
    tal: { cor: Math.floor(entre(c.tal?.cor, 0, 3)), chi: Math.floor(entre(c.tal?.chi, 0, 3)) }, pod: limpiaPoder(c)
  };
}

function calcular(mensajes) {
  const s = { gen: 0, jug: [] };
  const nuevo = () => Object.assign(s, { fase: 'sala', modo: '', r: 0, notas: [], puntos: {}, d: null, torneo: false, juegos: [], p1: null, p2: null, solo: false, ganador: null, segundo: null });
  nuevo();
  const jug = pid => s.jug.find(j => j.c.id === pid);
  // Empate a puntos: gana quien haya sido mejor en más pruebas; si sigue igual, sorteo
  const primeros = pid => s.notas.filter(n => pid in n && n[pid] === Math.max(...Object.values(n))).length;
  const orden = () => [...s.jug].sort((a, b) => (s.puntos[b.c.id] || 0) - (s.puntos[a.c.id] || 0) || primeros(b.c.id) - primeros(a.c.id) || azar(s.seed + b.c.id)() - azar(s.seed + a.c.id)());
  const pelea = m => {
    const [a, b] = s.jug.map(j => j.c), max = { [a.id]: vidaDe(a), [b.id]: s.solo && m.vida ? Math.round(entre(m.vida, 60, 400)) : vidaDe(b) };
    s.fase = 'duelo'; s.d = { a: a.id, b: b.id, vida: { ...max }, max, ener: { [a.id]: 2 + a.tal.chi, [b.id]: 2 + b.tal.chi }, est: { [a.id]: {}, [b.id]: {} }, cafe: {}, cubre: {}, usado: {}, t: 0, mov: {}, hist: [], gana: null };
    if (s.solo && m.mia) s.d.vida[a.id] = Math.round(entre(m.mia, 1, max[a.id])); // en la torre se arrastran las heridas
  };
  const resolver = () => {
    const d = s.d, rnd = azar(s.seed + 'd' + d.t), ids = [d.a, d.b], C = { [d.a]: jug(d.a).c, [d.b]: jug(d.b).c }, otro = p => p === d.a ? d.b : d.a, ev = [], guarda = {};
    const foto = e => ev.push({ ...e, vida: { ...d.vida }, ener: { ...d.ener }, est: { [d.a]: Object.keys(d.est[d.a]), [d.b]: Object.keys(d.est[d.b]) } });
    const quita = (p, v) => { const q = Math.min(d.vida[p], Math.round(v)); d.vida[p] -= q; return q; };
    const cura = (p, v) => { const q = Math.min(d.max[p] - d.vida[p], Math.round(v)); d.vida[p] += q; return q; };
    const pon = (p, e, quien) => { if (C[p].pod.t === quien && e !== 'coraza') return false; d.est[p][e] = C[p].hab === 'calma' && e !== 'coraza' ? 2 : 3; return true; };
    // Cubrirse y sacar objetos va siempre antes; luego, por velocidad
    const rapidez = {}; for (const p of ids) { const m = d.mov[p]; d.ener[p] -= COSTE[m]; rapidez[p] = (m === 'def' || m === 'obj' ? 1000 : C[p].hab === 'madruga' && d.t === 0 ? 500 : 0) + C[p].stats.mot * (d.est[p].frio ? .5 : 1) * (.85 + rnd() * .3); }
    ids.sort((x, y) => rapidez[y] - rapidez[x]);
    for (const p of ids) {
      const q = otro(p), m = d.mov[p], yo = C[p], el = C[q], t = m === 'apr' ? yo.pod.a : m === 'gol' ? null : yo.pod.t;
      if (!d.vida[p] || !d.vida[q]) break;
      if (m === 'def') { const ok = !d.cubre[p] || rnd() < .35; if (ok) guarda[p] = 'def'; foto({ p, m, k: ok ? 'cubre' : 'nocubre' }); continue; }
      if (m === 'obj') {
        d.usado[p] = 1; let v = 0, c = 0;
        if (yo.obj === 'bocata') c = cura(p, 45); else if (yo.obj === 'petardo') v = quita(q, 32); else if (yo.obj === 'cafe') d.cafe[p] = 1; else guarda[p] = yo.obj;
        foto({ p, m, k: 'obj', dano: v, cura: c }); continue;
      }
      if (d.est[p].frio && rnd() < .22) { foto({ p, m, k: 'tieso' }); continue; }
      if (m === 'efe' && yo.pod.t === 'ped') { pon(p, 'coraza'); foto({ p, m, k: 'coraza' }); continue; }
      const esquiva = entre(.04 + (el.stats.mot * (d.est[q].frio ? .5 : 1) - yo.stats.mot) * .003, .02, .16) + (d.est[p].pitido ? .25 : 0);
      if (rnd() < esquiva) { foto({ p, m, k: 'falla' }); continue; }
      const f = yo.stats.fue, i = yo.stats.int, ef = t ? eficacia(t, el.pod.t) : 1, crit = rnd() < .08;
      let v = { gol: 15 + f * .2, pod: 20 + i * .22, apr: 18 + i * .19, efe: 7 + i * .08, sup: 35 + (f + i) * .18 }[m] * (.92 + rnd() * .16);
      if (t) v *= (ef > 1 && yo.hab === 'ojo' ? 1.4 : ef) * (m === 'apr' ? 1 : 1 + (yo.pod.n - 1) * .025);
      if (crit) v *= 1.5;
      if (d.cafe[p]) { v *= 2; delete d.cafe[p]; }
      if (yo.hab === 'furia' && d.vida[p] < d.max[p] * .33) v *= 1.3;
      if (yo.hab === 'madruga' && d.t === 0) v *= 1.4;
      if (d.est[p].mojado) v *= .65;
      if (d.est[q].coraza) v *= .58;
      if (el.hab === 'piel') v *= .88;
      const g = guarda[q], espejo = g === 'espejo' ? v * .9 : 0;
      if (g === 'def') v *= m === 'sup' ? .5 : .35; else if (g === 'escudo') v = 0; else if (g === 'platano') v *= .2;
      v = quita(q, v);
      const c = yo.hab === 'vampiro' ? cura(p, v / 5) : 0;
      let pega = '';
      if (m === 'efe' && !['def', 'escudo'].includes(g) && d.vida[q]) { pega = pon(q, EFECTO[t], t) ? EFECTO[t] : 'inmune'; if (pega === 'pitido') d.ener[q] = Math.max(0, d.ener[q] - 1); }
      foto({ p, m, k: 'pega', dano: v, cura: c, ef, crit, para: g || '', pega });
      if (espejo) foto({ p: q, k: 'espejo', dano: quita(p, espejo) });
    }
    for (const p of [d.a, d.b]) { // efectos que duran
      const e = d.est[p], q = otro(p);
      if (d.vida[p] && d.vida[q] && e.quema) foto({ p: q, k: 'quema', dano: quita(p, d.max[p] * .05) });
      if (d.vida[p] && d.vida[q] && e.raiz) { const v = quita(p, d.max[p] * .028); foto({ p: q, k: 'raiz', dano: v, cura: cura(q, v) }); }
      for (const k in e) if (--e[k] <= 0) delete e[k];
      d.cubre[p] = guarda[p] === 'def'; d.ener[p] = Math.min(ENERGIA, d.ener[p] + (d.mov[p] === 'def' ? 2 : 1));
    }
    d.hist.push({ [d.a]: d.mov[d.a], [d.b]: d.mov[d.b], ev, ener: { ...d.ener } }); d.t++; d.mov = {};
    if (!d.vida[d.a] || !d.vida[d.b] || d.t >= MAX_TURNOS) {
      const pa = d.vida[d.a] / d.max[d.a], pb = d.vida[d.b] / d.max[d.b];
      d.gana = pb > pa || pb === pa && rnd() < .5 ? d.b : d.a; s.ganador = d.gana; s.segundo = otro(d.gana); s.fase = 'fin';
    }
  };
  for (const m of mensajes) {
    if (!m || typeof m !== 'object') continue;
    const d = s.fase === 'duelo' ? s.d : null;
    if (m.k === 'reset') { s.gen++; nuevo(); }
    else if (m.k === 'join' && s.fase === 'sala' && m.v !== REGLAS) s.vieja = true; // alguien tiene otra versión del juego
    else if (m.k === 'join' && s.fase === 'sala') {
      const c = limpiar(m.c), ya = jug(c.id);
      if (ya) ya.c = c; else if (s.jug.length < MAX_JUGADORES) s.jug.push({ c, bot: !!m.bot });
    }
    else if (m.k === 'quit' && s.fase === 'sala') s.jug = s.jug.filter(j => j.c.id !== m.pid);
    else if (m.k === 'start' && s.fase === 'sala' && s.jug.length > 1 && (m.modo !== 'duelo' || s.jug.length === 2)) {
      s.seed = String(m.seed); s.solo = !!m.solo; s.modo = m.modo === 'duelo' ? 'duelo' : 'juegos';
      if (s.modo === 'duelo') { pelea(m); continue; }
      s.torneo = s.jug.filter(j => !j.bot).length >= MIN_TORNEO;
      if (s.torneo) { s.p1 = ropa(m.p1)?.t === 1 ? m.p1 : 'corona'; s.p2 = ropa(m.p2)?.t === 2 ? m.p2 : 'medalla'; }
      // Una prueba de cada habilidad; en el torneo, dos más de las que quedan
      const rj = azar(s.seed + 'juegos'), saca = l => l.splice(Math.floor(rj() * l.length), 1)[0], bolsas = PRUEBAS.map(k => [...JUEGOS[k]]), l = bolsas.map(saca);
      if (s.torneo) for (let k = 0; k < 2; k++) l.push(saca(saca(bolsas)));
      while (l.length) s.juegos.push(saca(l));
      s.notas = s.juegos.map(() => ({})); s.fase = 'prueba';
    }
    else if (m.k === 'score' && s.fase === 'prueba' && m.r === s.r && jug(m.pid) && !(m.pid in s.notas[s.r])) {
      const v = Math.round(entre(m.raw, 0, 100)); s.notas[s.r][m.pid] = v; // cuenta solo lo bien que se ha jugado
      s.puntos[m.pid] = (s.puntos[m.pid] || 0) + v * (s.r === s.juegos.length - 1 ? 2 : 1); // la última vale doble
    }
    else if (m.k === 'go' && s.fase === 'prueba' && m.r === s.r) { // quien falte se queda con 0
      for (const j of s.jug) s.notas[s.r][j.c.id] ??= 0;
      if (s.r < s.juegos.length - 1) s.r++; else { const o = orden(); s.ganador = o[0].c.id; s.segundo = o[1].c.id; s.fase = 'fin'; }
    }
    else if (m.k === 'move' && d && m.t === d.t && [d.a, d.b].includes(m.pid) && !d.mov[m.pid] && posibles(d, jug(m.pid).c).includes(m.m)) {
      d.mov[m.pid] = m.m; if (d.mov[d.a] && d.mov[d.b]) resolver();
    }
    else if (m.k === 'skip' && d && m.t === d.t) { for (const p of [d.a, d.b]) d.mov[p] ??= 'gol'; resolver(); }
  }
  // Quién tiene algo pendiente
  s.faltan = s.fase === 'prueba' ? s.jug.filter(j => !(j.c.id in s.notas[s.r])) : s.fase === 'duelo' ? s.jug.filter(j => !s.d.mov[j.c.id]) : [];
  s.orden = orden(); s.jugador = jug; s.gente = s.jug.filter(j => !j.bot).length;
  return s;
}
