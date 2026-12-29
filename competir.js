// Aventura, competiciones y cómo se conectan los móviles.
/* ---------- transporte ----------
   La partida es una lista de mensajes; de ella sale todo lo demás (torneo.js).
   local: vive en este móvil · red: en el servidor de la app o del ordenador · p2p: en el móvil que organiza, por internet (red.js) */
let T = null;   // { red, p2p, sala, log, mios:Set, host, timer, av }
let info = null, ocupado = false, cerrojo = null;
async function pantalla(si) { // que no se apague a media partida
  try { if (si) cerrojo = await navigator.wakeLock?.request('screen'); else { cerrojo?.release(); cerrojo = null; } } catch { }
}
// base: dirección del móvil que tiene la sala, o vacío si es este mismo
async function api(ruta, cuerpo, base = '') {
  const r = await fetch(base + 'api/' + ruta, cuerpo === undefined ? { cache: 'no-store' } : { method: 'POST', body: JSON.stringify(cuerpo) });
  if (!r.ok) throw Error(r.status); return r.json();
}
async function buscarSala() { try { const i = await api('info'); info = i && i.grumos ? i : null; } catch { info = null; } return info; }
async function manda(m) {
  if (!T) return;
  if (m.k === 'join') m.v = REGLAS;
  if (T.p2p) return T.p2p.manda(m);
  if (!T.red) { T.log.push(m); return pintar(); }
  const t = T;
  for (let i = 0; i < 6; i++) { // la Wi-Fi puede fallar un momento: se reintenta
    try { await api('send?sala=' + t.sala, m, t.base); return leer(t); } catch { await espera(500 + i * 400); if (T !== t) return; }
  }
  aviso('No llego a la sala. Revisa la Wi-Fi.');
}
async function leer(t) {
  if (T !== t || t.leyendo) return;
  t.leyendo = true;
  try {
    const n = t.log.length, r = await api(`log?sala=${t.sala}&n=${n}`, undefined, t.base);
    if (T !== t) return;
    t.fallos = 0;
    if (r.cerrada) { salirTorneo(); return aviso('La sala se ha cerrado'); }
    if (r.msgs.length) { t.log.push(...r.msgs); pintar(); }
  } catch { if (++t.fallos === 5) aviso('Sin conexión con la sala. Reintentando…'); }
  finally { t.leyendo = false; }
}
function soltar() { clearInterval(T?.timer); T?.p2p?.cierra(); T = null; pantalla(false); }
function salirTorneo() { const a = T?.av !== undefined || T?.torre; soltar(); nav.hidden = false; ir(a ? 'aventura' : 'competir'); }
const mio = () => limpiar(yo);
const NOMBRES = ['Morcón', 'Pelusa', 'Tuerca', 'Garbanzo', 'Chufa', 'Ñoqui', 'Croqueta', 'Zapatilla', 'Bizcocho', 'Turrón', 'Pompón', 'Alcachofa'];
function rival() {
  const m = (yo.stats.fue + yo.stats.int + yo.stats.mot) / 3, v = () => entre(Math.round(m + (Math.random() - .5) * 16), 3, 95);
  const puesto = {}; for (const z of ['cabeza', 'cara', 'cuerpo']) if (Math.random() < .4) puesto[z] = uno(ROPA.filter(r => r.z === z && !r.t && r.a === undefined)).id;
  return limpiar({ id: 'bot' + uid(), nombre: uno(NOMBRES), look: lookAzar(), stats: { fue: v(), int: v(), mot: v() }, puesto, obj: Math.random() < .4 ? uno(Object.keys(OBJETOS)) : null, pod: { t: uno(TIPOS), n: nivPod(), a: uno(TIPOS) } });
}
function duelo(c, av, vida, torre) {
  T = { log: [], mios: new Set([yo.id]), host: true, sala: uid(), av, torre };
  T.log.push({ k: 'join', v: REGLAS, c: mio() }, { k: 'join', v: REGLAS, c, bot: 1 }, { k: 'start', modo: 'duelo', seed: uid(), solo: 1, vida, mia: torre?.vida }); pintar();
}

/* ---------- aventura ---------- */
const COSTE_AV = 6;
function aventura() {
  if (T) return pintar();
  tiempo();
  const van = yo.av.length, st = yo.av.reduce((a, b) => a + b, 0);
  const estrella = si => `<svg class="est" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2L15 9L22 9.500L16.500 14L18.500 21L12 17L5.500 21L7.500 14L2 9.500L9 9Z" fill="${si ? '#ffe14a' : '#0004'}"/></svg>`;
  view.innerHTML = `<div class="head"><h1>Aventura</h1><p>${st} de 75 estrellas. Cada combate gasta ${COSTE_AV} de energía.</p></div><div class="zonas">${ZONAS.map((z, i) => {
    const abierta = van >= i * 5;
    return `<section class="zona ${abierta ? '' : 'cerrada'}" style="--z1:${z.c[0]};--z2:${z.c[1]}"><svg class="paisaje" viewBox="0 0 400 200" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${z.f}</svg><div class="rotulo"><h2>${z.n}</h2><p>${abierta ? z.d : `Se abre al vencer a ${ZONAS[i - 1].r[4][0]}`}</p></div>
    ${abierta ? `<div class="camino">${RIVALES.slice(i * 5, i * 5 + 5).map(r => { const c = rivalAventura(r), hecho = r.i < van; return `<button data-a="${r.i}" class="${r.jefe ? 'jefe' : ''} ${r.i === van ? 'toca' : ''}" ${r.i > van ? 'disabled' : ''} aria-label="${r.n}">${r.i > van ? '<b>?</b>' : bicho(c, hecho ? 'triste' : 'normal', false, true)}<span>${hecho ? [1, 2, 3].map(x => estrella(yo.av[r.i] >= x)).join('') : r.i === van ? '¡Tú!' : ''}</span></button>`; }).join('')}</div>` : ''}</section>`;
  }).join('')}<section class="zona ${van >= 5 ? '' : 'cerrada'}" style="--z1:${TORRE.c[0]}"><svg class="paisaje" viewBox="0 0 400 200" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${TORRE.f}</svg><div class="rotulo"><h2>${TORRE.n}</h2><p>${van >= 5 ? `Pisos sin fin y sin ascensor. Tu récord: ${yo.torre}.` : `Se abre al vencer a ${ZONAS[0].r[4][0]}`}</p></div>${van >= 5 ? '<button class="main" id="torre" style="color:var(--ink);position:relative">Subir</button>' : ''}</section></div>`;
  click('#torre', torre);
  view.querySelector('.toca')?.scrollIntoView({ block: 'center' });
  click('[data-a]', b => retar(RIVALES[+b.dataset.a]));
}
// Aviso de si el poder propio va bien o mal contra ese rival
const cara = c => { const a = eficacia(yo.pod.t, c.pod.t); return a === 1 ? '' : `<p class="note"><b>${a > 1 ? `Tu poder le gana: ${PODERES[yo.pod.t].n} contra ${PODERES[c.pod.t].n}.` : `Cuidado: ${PODERES[c.pod.t].n} gana a ${PODERES[yo.pod.t].n}. ${yo.pod.a && nivPod() >= NIVEL_APR ? 'Tira de tu segundo poder y del porrazo.' : 'Tira del porrazo y cúbrete.'}`}</b></p>`; };
function retar(r) {
  const c = rivalAventura(r), hecho = r.i < yo.av.length;
  abrir(`<div class="reto" style="--z1:${ZONAS[r.zona].c[0]}"><div style="width:130px">${bicho(c, 'normal', true)}</div><p class="dice">«${r.frase}»</p></div><h2>${r.n}${r.jefe ? ', jefe de zona' : ''}</h2><p>${chapa(c.pod.t, c.pod.n)}</p><p>Fuerza ${c.stats.fue} · Inteligencia ${c.stats.int} · Velocidad ${c.stats.mot}</p>${cara(c)}<p class="warn">${PATRONES[r.pat]}${r.jefe ? ` Lleva ${OBJETOS[c.obj].n.toLowerCase()} y ${HABILIDADES[c.hab].n.toLowerCase()}.` : ''}</p>${r.jefe && !hecho ? `<p class="note">Guarda una prenda que solo se consigue aquí.</p>` : ''}<button class="main" id="ya">Pelear</button><button data-x>Mejor luego</button>`);
  $('#ya').onclick = () => {
    if (yo.duerme) return aviso('Está dormido. Despiértalo en Casa.');
    if (yo.need.energia < COSTE_AV) return aviso('Está agotado. Déjalo dormir o dale un zumo.');
    yo.need.energia -= COSTE_AV; da('limpio', -3); guardar(); cerrar(); duelo(c, r.i, vidaRival(r));
  };
}
// La Torre: se sube piso a piso y las heridas se arrastran. Entre piso y piso solo se cura una parte.
function torre() {
  abrir(`<h2>${TORRE.n}</h2><p>Cada piso tiene un vecino más fuerte que el anterior. Tu vida no se rellena: entre piso y piso recuperas un poco. ¿Hasta dónde llegas?</p><p class="warn">Tu récord es el piso ${yo.torre}. Subir gasta ${COSTE_AV * 2} de energía, llegues donde llegues.</p><button class="main" id="ya">Subir</button><button data-x>Mejor luego</button>`);
  $('#ya').onclick = () => {
    if (yo.duerme) return aviso('Está dormido. Despiértalo en Casa.');
    if (yo.need.energia < COSTE_AV * 2) return aviso('Está agotado. Déjalo dormir o dale un zumo.');
    yo.need.energia -= COSTE_AV * 2; da('limpio', -5); guardar(); cerrar(); piso({ n: 1, vida: 0, sem: uid(), m: 0 });
  };
}
function piso(t) { const c = inquilino(t.n, t.sem); duelo(c, undefined, c.vida, { ...t, c }); }
// Qué elige una máquina en cada asalto
function piensa(s, j) {
  const d = s.d, c = j.c, p = c.id, q = p === d.a ? d.b : d.a, el = s.jugador(q).c, l = posibles(d, c), puede = m => l.includes(m), v = d.vida[p] / d.max[p], ve = d.vida[q] / d.max[q];
  const pat = T.av !== undefined ? RIVALES[T.av].pat : T.torre ? T.torre.c.pat : 'normal', R = Math.random();
  if (puede('obj') && (c.obj === 'bocata' ? v < .55 : v < .8) && R < .35) return 'obj';
  if (pat === 'loco') return uno(l);
  if (pat === 'terco') return puede('sup') && R < .5 ? 'sup' : puede('pod') ? 'pod' : 'gol';
  if (pat === 'ciclo') return [puede('efe') ? 'efe' : 'pod', 'gol', 'pod', 'def'].map(m => puede(m) ? m : 'gol')[d.t % 4];
  if (pat === 'copion') { const u = d.hist.at(-1)?.[q]; return u && u !== 'obj' && puede(u) ? u : 'gol'; }
  if (R < (pat === 'listo' ? .1 : .3)) return uno(l.filter(m => m !== 'obj'));
  // Piensa: el mejor daño que puede hacer, sin olvidar la maña ni cubrirse
  const suya = c.pod.t === 'ped' ? d.est[p].coraza : d.est[q][EFECTO[c.pod.t]] || el.pod.t === c.pod.t;
  if (d.ener[q] >= COSTE.sup && el.pod.n >= NIVEL_SUP && !d.cubre[p] && R < .55) return 'def';
  if (puede('efe') && !suya && ve > .35 && R < .6) return 'efe';
  const f = c.stats.fue, i = c.stats.int, val = { gol: 15 + f * .2, pod: (20 + i * .22) * eficacia(c.pod.t, el.pod.t), apr: c.pod.a ? (18 + i * .19) * eficacia(c.pod.a, el.pod.t) : 0, sup: (35 + (f + i) * .18) * eficacia(c.pod.t, el.pod.t) };
  if (pat === 'listo' && d.ener[p] >= 3 && c.pod.n >= NIVEL_SUP && !puede('sup') && R < .5) return 'gol'; // ahorra para el ataque final
  return ['gol', 'pod', 'apr', 'sup'].filter(puede).reduce((a, b) => val[b] > val[a] ? b : a);
}

/* ---------- competir: menú ---------- */
async function competir() {
  if (T) return pintar();
  view.innerHTML = `<div class="head"><h1>Competir</h1><p>Minijuegos: gana quien mejor los haga. Duelo: poder contra poder. Con 4 personas o más hay torneo con premios.</p></div><div class="pad">
  <div id="red" style="display:grid;gap:12px"></div>
  ${puedeInternet() ? `<button class="stat mot" id="abreInt">${ICO.mot}<h2>Crear sala</h2><span>Cada uno con su móvil, con un código</span></button><button class="main" id="entraInt">Entrar con un código</button>` : ''}
  <button class="stat int" id="mismo">${ICO.int}<h2>En este móvil</h2><span>Os lo vais pasando, hasta 8 jugadores</span></button>
  <button class="stat fue" id="duelo">${ICO.fue}<h2>Duelo rápido</h2><span>Contra una máquina, a ver esos poderes</span></button></div>`;
  click('#duelo', () => duelo(rival()));
  click('#mismo', () => { T = { log: [{ k: 'join', v: REGLAS, c: mio() }], mios: new Set([yo.id]), host: true, sala: uid() }; pintar(); });
  click('#abreInt', abrirInternet); click('#entraInt', entrarInternet);
  const red = $('#red'); await buscarSala();
  if (!red.isConnected || !info) return;
  red.innerHTML = `${info.abrir === false ? '' : `<button class="stat mot" id="crearsala">${ICO.mot}<h2>${info.sala ? 'Abrir otra sala' : 'Conectar cerca'}</h2><span>En la misma Wi-Fi, sin internet</span></button>`}${info.sala ? '<button class="main" id="unirme">Entrar en la sala abierta</button>' : ''}<div id="cerca" style="display:grid;gap:12px"></div><button class="link" id="dire">Entrar con la dirección</button>`;
  click('#crearsala', async () => { try { entrar((await api('open', { nombre: yo.nombre })).sala, true); } catch { aviso('No he podido abrir la sala'); } });
  click('#unirme', () => entrar(info.sala, false)); click('#dire', porDireccion);
  // Salas de móviles cercanos: se actualiza solo mientras se mira esta pantalla
  let antes = '';
  while (red.isConnected && info) {
    const l = info.cerca || [], ahora = JSON.stringify(l);
    if (ahora !== antes) {
      antes = ahora;
      red.querySelector('#cerca').innerHTML = l.map((x, i) => `<button class="main" data-cerca="${i}">Entrar en la sala de ${esc(x.nombre || 'alguien')}</button>`).join('');
      click('[data-cerca]', b => visitar(l[+b.dataset.cerca].url));
    }
    await espera(2000);
    if (red.isConnected) await buscarSala();
  }
}
// Entra en la sala que tiene abierta otro aparato
async function visitar(base) {
  try { const i = await api('info', undefined, base); if (!i.sala) return aviso('Ahí no hay ninguna sala abierta'); entrar(i.sala, false, base); }
  catch { aviso('No encuentro esa sala. Comprobad que estáis en la misma Wi-Fi.'); }
}
function porDireccion() {
  abrir(`<h2>Entrar con la dirección</h2><label for="dir">La que sale bajo el QR del otro móvil</label><input id="dir" inputmode="url" autocapitalize="off" autocomplete="off" placeholder="192.168.1.34:8765"><button class="main" id="si">Entrar</button><button data-x>Cancelar</button>`);
  $('#si').onclick = () => {
    const m = $('#dir').value.trim().match(/^(?:https?:\/\/)?(\d{1,3}(?:\.\d{1,3}){3})(?::(\d{2,5}))?\/?$/);
    if (!m) return aviso('Escríbela así: 192.168.1.34:8765');
    cerrar(); visitar(`http://${m[1]}:${m[2] || 8765}/`);
  };
}
function entrar(sala, host, base = '') {
  T = { red: 1, base, sala, log: [], mios: new Set([yo.id]), host, fallos: 0, gen: 0 };
  try { if (host) sessionStorage.setItem('host', sala); else T.host = sessionStorage.getItem('host') === sala; } catch { }
  const t = T; t.timer = setInterval(() => leer(t), 900); pantalla(true);
  leer(t).then(() => { if (T === t) { manda({ k: 'join', c: mio() }); pintar(); } });
}

/* ---------- competir: pantallas ---------- */
const lista = (js, s, extra) => `<ul class="gente">${js.map((j, i) => `<li class="${extra && i === 0 ? 'first' : ''}">${bicho(j.c, 'normal', false, true)}<span>${esc(j.c.nombre)}${j.c.id === yo.id ? ' (tú)' : ''}<small>${j.bot ? 'Máquina · ' : ''}${PODERES[j.c.pod.t].n} ${j.c.pod.n} · F ${j.c.stats.fue} · I ${j.c.stats.int} · V ${j.c.stats.mot}</small></span><b>${extra ? extra(j) : ''}</b></li>`).join('')}</ul>`;
const cabecera = (h, p) => `<div class="head"><h1>${h}</h1><p>${p}</p></div>`;
const salirBtn = '<button class="link" id="salir">Salir</button>';

function pintar() {
  if (!T || ocupado) return;
  const s = T.s = calcular(T.log);
  donde = T.av !== undefined || T.torre ? 'aventura' : 'competir';
  nav.hidden = s.fase !== 'sala' && s.fase !== 'fin';
  if (T.red && s.gen !== T.gen) { T.gen = s.gen; manda({ k: 'join', c: mio() }); }
  if (T.host && maquinas(s)) return;
  if (s.d) { if (T.visto?.gen !== s.gen) T.visto = { gen: s.gen, n: 0 }; if (T.visto.n < s.d.hist.length) { nav.hidden = true; return reproduce(s); } }
  ({ sala: pSala, prueba: pPrueba, duelo: pDuelo, fin: pFin })[s.fase](s);
  const b = $('#salir');
  if (b) b.onclick = () => s.fase === 'sala' || s.fase === 'fin' || s.solo ? dejar(s) : (abrir('<h2>¿Salir de la partida?</h2><p>Los demás seguirán sin ti.</p><button class="main" id="si">Salir</button><button data-x>Seguir jugando</button>'), $('#si').onclick = () => { cerrar(); dejar(s); });
}
async function dejar(s) { if (T.red && s.fase === 'sala') { manda({ k: 'quit', pid: yo.id }); if (T.p2p) await espera(150); } if (T) salirTorneo(); }
// Las máquinas juegan solas; lo decide el móvil que organiza
function maquinas(s) {
  const f = s.faltan.filter(j => j.bot), clave = j => [s.gen, s.fase, s.r, s.d?.t ?? '', j.c.id].join();
  T.bots ??= new Set();
  const ms = f.filter(j => !T.bots.has(clave(j))).map(j => { T.bots.add(clave(j)); return s.fase === 'prueba' ? { k: 'score', r: s.r, pid: j.c.id, raw: Math.round(35 + Math.random() * 45) } : { k: 'move', t: s.d.t, pid: j.c.id, m: piensa(s, j) }; });
  if (!ms.length) return false;
  if (T.red) { ms.forEach(manda); return !!T.p2p; }
  T.log.push(...ms); pintar(); return true;
}

function pSala(s) {
  const dentro = s.jugador(yo.id), url = T.red && !T.p2p && T.host && !T.base && info?.ips[0] ? `http://${/^(localhost|127\.)/.test(location.hostname) ? info.ips[0] : location.hostname}:${info.port}` : '';
  view.innerHTML = cabecera(s.gente >= MIN_TORNEO ? '¡Torneo!' : 'Competitivo', `${s.jug.length} de ${MAX_JUGADORES} dentro. ${s.gente >= MIN_TORNEO ? 'Cinco minijuegos, y premio para el primero y el segundo.' : `Con ${MIN_TORNEO - s.gente} ${MIN_TORNEO - s.gente === 1 ? 'persona' : 'personas'} más será un torneo con premios.`}`) + `<div class="pad">
  ${T.p2p && T.host ? `<p class="codigo">${T.sala}</p><p class="note">Diles este código. Tienen que abrir Grumos, ir a Competir y pulsar «Entrar con un código». No cierres el juego: la sala vive en tu móvil.</p><button id="comparte">Enviar el código</button>` : ''}
  ${url ? `<div class="qr" id="qr"></div><p class="addr">${url}</p><p class="note">En la misma Wi-Fi, a quien tenga la app le sale esta sala en Competir. Los demás escanean el código con la cámara y van a Competir.</p>` : ''}
  ${s.vieja ? '<p class="warn">Alguien intenta entrar con otra versión del juego. Tenéis que actualizarlo todos.</p>' : ''}${lista(s.jug, s)}
  ${T.host ? `<div class="row">${T.red ? '' : '<button id="amigo">Añadir amigo</button>'}<button id="bot">Añadir máquina</button></div><button class="main" id="start" ${s.jug.length < 2 ? 'disabled' : ''}>${s.gente >= MIN_TORNEO ? 'Empezar el torneo' : 'Competir en minijuegos'}</button>${s.gente >= MIN_TORNEO ? '' : `<button class="main" id="aduelo" ${s.jug.length === 2 ? '' : 'disabled'}>Duelo de poderes</button>${s.jug.length > 2 ? '<p class="note">El duelo es solo para dos.</p>' : ''}`}` : `<p class="warn">${dentro ? 'Estás dentro. Espera a que empiece quien ha abierto la sala.' : 'Entrando…'}</p>`}${salirBtn}</div>`;
  if (url) { const q = qrcode(0, 'M'); q.addData(url); q.make(); $('#qr').innerHTML = q.createSvgTag({ scalable: true, margin: 2 }); }
  click('#comparte', () => compartir(`¡Te reto en Grumos! Entra en Competir > Entrar con un código: ${T.sala}${deWeb ? `\n${location.origin}${location.pathname}` : ''}`));
  click('#bot', () => s.jug.length >= MAX_JUGADORES ? aviso('Ya sois ocho') : manda({ k: 'join', c: rival(), bot: 1 }));
  click('#amigo', () => s.jug.length >= MAX_JUGADORES ? aviso('Ya sois ocho') : amigo());
  click('#aduelo', () => manda({ k: 'start', modo: 'duelo', seed: uid() }));
  click('#start', () => {
    const toca = t => { const b = ROPA.filter(r => r.t === t), l = b.filter(r => !yo.ropa.includes(r.id)); return uno(l.length ? l : b).id; };
    manda({ k: 'start', seed: uid(), p1: toca(1), p2: toca(2) });
  });
}
async function compartir(t) { if (navigator.share) try { return await navigator.share({ text: t }); } catch (e) { if (e.name === 'AbortError') return; } copiar(t); }
function amigo() {
  abrir(`<h2>Añadir amigo</h2><label for="gn">Si no tiene personaje, solo su nombre</label><input id="gn" maxlength="12" autocomplete="off"><label for="cod">Si ya tiene, su código</label><textarea id="cod" rows="3"></textarea><button class="main" id="si">Añadir</button><button data-x>Cancelar</button>`);
  $('#si').onclick = () => {
    const t = $('#cod').value.trim(), n = $('#gn').value.trim(); let c;
    if (t) { c = leerCodigo(t); if (!c) return aviso('Ese código no vale'); c = limpiar(c); if (T.s.jugador(c.id)) return aviso('Ese personaje ya está dentro'); }
    else { if (!n) return aviso('Escribe un nombre o pega un código'); c = { ...rival(), id: 'inv' + uid(), nombre: n }; }
    T.mios.add(limpiar(c).id); cerrar(); manda({ k: 'join', c });
  };
}

const ficha = (id, t) => `<div class="premio">${verRopa(ropa(id))}<div>${t}<h2>${ropa(id).n}</h2></div></div>`;
function pPrueba(s) {
  const j = s.juegos[s.r], n = s.juegos.length, ult = s.r === n - 1, hechos = s.notas[s.r], toca = s.faltan.find(x => T.mios.has(x.c.id) && !x.bot), todos = !s.faltan.length;
  const de = s.jug.filter(x => x.c.id in hechos), sitio = x => s.orden.indexOf(x) + 1;
  view.innerHTML = cabecera(TXT[j][0], `Prueba ${s.r + 1} de ${n}${ult ? ', y vale doble' : ''}. ${todos ? 'Así queda la clasificación.' : `Faltan ${s.faltan.length}.`}`) + `<div class="pad">
  <div class="ronda" aria-hidden="true">${s.juegos.map((x, i) => `<i class="${statDe(x)} ${i < s.r || i === s.r && todos ? 'ya' : i === s.r ? 'es' : ''}">${ICO[statDe(x)]}${i === n - 1 ? '<b>×2</b>' : ''}</i>`).join('')}</div>
  ${s.torneo && s.r === 0 && !todos ? ficha(s.p1, 'Primer premio') + ficha(s.p2, 'Segundo premio') : ''}
  ${toca ? `<p class="note">${TXT[j][1]}</p><button class="main" id="jugar">${T.mios.size > 1 ? `Le toca a ${esc(toca.c.nombre)}` : '¡A jugar!'}</button>` : ''}
  ${todos && T.host ? `<button class="main" id="go">${ult ? 'Ver quién gana' : s.r === n - 2 ? 'Última prueba: vale doble' : 'Siguiente prueba'}</button>` : ''}
  ${!toca && !todos ? '<p class="warn">Esperando a los demás…</p>' : ''}${todos && !T.host ? '<p class="warn">Espera a que continúe quien organiza.</p>' : ''}
  ${todos ? `<ul class="gente">${s.orden.map(x => `<li class="${sitio(x) === 1 ? 'first' : ''}">${bicho(x.c, sitio(x) === 1 ? 'feliz' : 'normal', false, true)}<span>${sitio(x)}. ${esc(x.c.nombre)}${x.c.id === yo.id ? ' (tú)' : ''}<small>${ult ? `Ha sacado ${hechos[x.c.id]}, por dos` : `Ha sacado ${hechos[x.c.id]}`}</small></span><b>${s.puntos[x.c.id] || 0}</b></li>`).join('')}</ul>` : lista(s.jug, s, x => de.includes(x) ? 'Listo' : '…')}
  ${!todos && T.host && T.red && !toca ? '<button id="go">Seguir sin los que faltan</button>' : ''}${salirBtn}</div>`;
  click('#go', () => manda({ k: 'go', r: s.r }));
  click('#jugar', async () => {
    ocupado = true; const t = T; // todos juegan la misma partida: misma semilla y misma dificultad
    const raw = await jugar(j, toca.c, s.seed + s.r, { salir: false, dif: Math.min(9, 3 + s.r), titulo: `${TXT[j][0]} · ${esc(toca.c.nombre)}` });
    ocupado = false; if (T !== t) return;
    manda({ k: 'score', r: s.r, pid: toca.c.id, raw }); pintar();
  });
}

/* ---------- duelo ---------- */
let RITMO = 1050; // milisegundos entre una acción y la siguiente
const OBJ_HACE = { bocata: 'se come el bocadillo', cafe: 'se bebe el café triple: su próximo ataque pega el doble', petardo: 'lanza el petardo', escudo: 'levanta la tapa de olla', espejo: 'saca el espejo', platano: 'tira la piel de plátano' };
const nomAtaque = (c, m) => m === 'gol' ? 'Porrazo' : m === 'def' ? 'Cubrirse' : m === 'obj' ? OBJETOS[c.obj].n : m === 'apr' ? PODERES[c.pod.a].pod : m === 'efe' ? PODERES[c.pod.t].efe[0] : PODERES[c.pod.t][m];
const SUFRE = { quema: 'se quema', frio: 'se pone a temblar', raiz: 'queda enraizado', mojado: 'queda empapado', pitido: 'se marea' };
const PARA = { def: 'se cubre y para buena parte', escudo: 'lo para con la tapa de olla', platano: 'hace que resbale y casi no le da', espejo: 'enseña el espejo' };
// Cuenta con palabras lo que ha pasado en un paso del asalto
function narra(e, s, d) {
  const c = s.jugador(e.p).c, r = s.jugador(e.p === d.a ? d.b : d.a).c, y = esc(c.nombre), o = esc(r.nombre), usa = e.m ? `${y} usa <b>${nomAtaque(c, e.m)}</b>` : '';
  return {
    cubre: () => `${y} se cubre y coge fuerzas.`, nocubre: () => `${y} intenta cubrirse otra vez, pero no le sale.`, obj: () => `${y} ${OBJ_HACE[c.obj]}.`,
    tieso: () => `${y} se ha quedado tieso de frío. No puede moverse.`, coraza: () => `${usa}. Ahora recibe menos daño.`, falla: () => `${usa}, pero falla.`,
    pega: () => `${usa}. ${[e.para ? `${o} ${PARA[e.para]}.` : e.ef > 1 ? '<b>¡Ahí le duele!</b>' : e.ef < 1 ? 'No le hace gran cosa.' : '', e.crit && !e.para ? '¡Golpe redondo!' : '', e.pega && e.pega !== 'inmune' ? `${o} ${SUFRE[e.pega]}.` : ''].filter(Boolean).join(' ')}`,
    espejo: () => `El espejo de ${y} devuelve el golpe.`, quema: () => `${o} sigue quemándose.`, raiz: () => `Las raíces le quitan vida a ${o} y se la dan a ${y}.`
  }[e.k]();
}
function campo(s, d, v, ev, texto) {
  const z = T.av !== undefined ? ZONAS[RIVALES[T.av].zona] : T.torre ? { ...TORRE, n: `Piso ${T.torre.n}` } : null;
  const lado = (p, dir) => {
    const c = s.jugador(p).c, pc = v.vida[p] / d.max[p], est = v.est[p], ataca = ev && ev.p === p && ev.m, ay = ev && ev.dano && (ev.k === 'espejo' || ev.k === 'quema' || ev.k === 'raiz' || ev.m) && ev.p !== p, cu = ev && ev.cura && ev.p === p;
    return `<div class="lado"><div class="${ataca && ev.k !== 'tieso' ? (['pega', 'falla'].includes(ev.k) ? dir : 'saca') : ''}"><div class="${ay ? 'hit' : ''} ${est.map(e => 'e-' + e).join(' ')}">${bicho(c, !v.vida[p] ? 'duerme' : pc < .3 ? 'triste' : 'esfuerzo')}</div></div>
    ${ay ? `<b class="dano ${ev.ef > 1 ? 'gordo' : ''}">−${ev.dano}</b>` : ''}${cu ? `<b class="dano cura">+${ev.cura}</b>` : ''}${ay && ev.m && ev.m !== 'obj' && ev.m !== 'gol' ? `<svg class="impacto" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="31" fill="${PODERES[ev.m === 'apr' ? s.jugador(ev.p).c.pod.a : s.jugador(ev.p).c.pod.t].c}"/>${PODERES[ev.m === 'apr' ? s.jugador(ev.p).c.pod.a : s.jugador(ev.p).c.pod.t].s}</svg>` : ''}
    <h3>${esc(c.nombre)}</h3>${chapa(c.pod.t, c.pod.n)}<div class="hp${pc < .3 ? ' poca' : ''}"><i style="width:${pc * 100}%"></i></div><small>${v.vida[p]} de ${d.max[p]}</small><div class="carga" aria-label="Energía ${v.ener[p]} de ${ENERGIA}"><span>Energía</span>${Array.from({ length: ENERGIA }, (_, i) => `<i class="${i < v.ener[p] ? 'si' : ''}"></i>`).join('')}</div><p class="est">${est.map(e => ESTADOS[e]).join(', ') || '&nbsp;'}</p></div>`;
  };
  return `<div class="ring" style="${z ? `--z1:${z.c[0]}` : ''}">${z ? `<svg class="paisaje" viewBox="0 0 400 200" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${z.f}</svg>` : ''}<p class="asalto">${z ? z.n : 'Duelo'} · asalto ${v.t + 1}</p>${lado(d.a, 'embiste')}${lado(d.b, 'embiste2')}</div><div class="pad junto"><p class="log" aria-live="polite">${texto}</p>`;
}
// Enseña los asaltos que aún no se han visto, paso a paso. Tocar la pantalla lo acelera
async function reproduce(s) {
  const t = T, d = s.d; ocupado = true; let prisa = false, sigue = null;
  view.onpointerdown = () => { prisa = true; sigue?.(); };
  for (; T === t && t.visto.n < d.hist.length; t.visto.n++) for (const e of d.hist[t.visto.n].ev) {
    if (T !== t) break;
    const c = s.jugador(e.p).c, sup = e.m === 'sup' && e.k === 'pega'; view.innerHTML = campo(s, d, { ...e, t: t.visto.n }, e, narra(e, s, d)) + '</div>';
    pita(sup ? 70 : e.k === 'pega' ? (e.ef > 1 ? 110 : 150) : e.k === 'falla' ? 300 : 420, sup ? .4 : .16, e.dano ? 'square' : 'triangle'); if (e.dano && c.id !== yo.id) vibra(sup ? 120 : 30);
    if (RITMO) await new Promise(r => { sigue = r; setTimeout(r, prisa ? 260 : sup || e.ef > 1 ? RITMO * 1.35 : RITMO); });
  }
  view.onpointerdown = null; ocupado = false; if (T === t) pintar();
}
function pDuelo(s) {
  const d = s.d, toca = s.faltan.find(j => T.mios.has(j.c.id) && !j.bot), varios = s.jug.filter(j => T.mios.has(j.c.id) && !j.bot).length > 1;
  const v = { vida: d.vida, ener: d.ener, est: { [d.a]: Object.keys(d.est[d.a]), [d.b]: Object.keys(d.est[d.b]) }, t: d.t }, B = s.jugador(d.b).c;
  const inicio = T.torre ? `${esc(B.nombre)} ${T.torre.c.mote} abre la puerta. ${PATRONES[T.torre.c.pat]}` : T.av !== undefined ? `«${RIVALES[T.av].frase}»` : 'Elegid a la vez. Actúa antes el más veloz.';
  let html = campo(s, d, v, null, d.t ? narra(d.hist.at(-1).ev.at(-1), s, d) : inicio);
  if (toca) {
    const c = toca.c, id = c.id, el = s.jugador(id === d.a ? d.b : d.a).c, ok = posibles(d, c), P = PODERES[c.pod.t];
    const pista = t => { const e = eficacia(t, el.pod.t); return e > 1 ? '<em class="bien1">Muy eficaz</em>' : e < 1 ? '<em>Poco eficaz</em>' : ''; };
    const b = (m, nom, txt, col, ico, extra = '') => `<button class="${extra}" data-m="${m}" style="--c:${col}" ${ok.includes(m) ? '' : 'disabled'}>${ico}<span>${nom}<small>${txt}</small></span><i class="coste" aria-label="Cuesta ${COSTE[m]} de energía">${'<u></u>'.repeat(COSTE[m])}</i></button>`;
    html += `${varios ? `<p class="warn">Elige ${esc(c.nombre)}. Que no mire nadie.</p>` : ''}<div class="moves cuatro">
    ${b('gol', 'Porrazo', 'Pega con su fuerza', 'var(--fue)', ICO.fue)}${b('pod', P.pod, pista(c.pod.t) || 'Pega con su inteligencia', P.c, icoPoder(c.pod.t))}
    ${c.pod.n >= NIVEL_EFE ? b('efe', P.efe[0], P.efe[1], P.c, icoPoder(c.pod.t)) : ''}${c.pod.a ? b('apr', PODERES[c.pod.a].pod, pista(c.pod.a) || 'Tu segundo poder', PODERES[c.pod.a].c, icoPoder(c.pod.a)) : ''}
    ${b('def', 'Cubrirse', d.cubre[id] ? 'Dos veces seguidas suele fallar' : 'Para dos tercios y da energía', '#4a515c', icono(OBJETOS.escudo.s))}${c.obj && !d.usado[id] ? b('obj', OBJETOS[c.obj].n, OBJETOS[c.obj].d, '#2a0f1c', icono(OBJETOS[c.obj].s)) : ''}
    ${c.pod.n >= NIVEL_SUP ? b('sup', `¡${P.sup}!`, pista(c.pod.t) || 'Ataque final', P.c, icoPoder(c.pod.t), 'super' + (ok.includes('sup') ? ' lista' : '')) : ''}</div>`;
  } else html += '<p class="warn">Esperando a que elija el rival…</p>';
  view.innerHTML = html + `<button class="link" id="tabla">Quién gana a quién</button>${T.host && T.red && !toca ? '<button id="skip">Que dé un porrazo quien falta</button>' : ''}${salirBtn}</div>`;
  click('[data-m]', b => { const m = b.dataset.m; if (m === 'sup' && toca.c.id === yo.id) { suma('supers'); guardar(); } manda({ k: 'move', t: d.t, pid: toca.c.id, m }); });
  click('#skip', () => manda({ k: 'skip', t: d.t })); click('#tabla', () => tablaPoderes());
}

function pFin(s) {
  if (T.torre) return pPiso(s);
  const g = s.jugador(s.ganador), seg = s.jugador(s.segundo), soy = g.c.id === yo.id, soy2 = seg.c.id === yo.id, id = T.sala + ':' + s.gen, av = T.av !== undefined ? RIVALES[T.av] : null;
  const premio = s.torneo ? soy ? s.p1 : soy2 ? s.p2 : null : null;
  if (!yo.premios.includes(id)) { // el resultado se apunta una sola vez
    yo.premios = [...yo.premios, id].slice(-40); const R = T.res = { m: 0 };
    if (s.jugador(yo.id)) {
      da('animo', soy ? 15 : 5);
      if (s.d) practica(soy ? 3 : 1);
      if (soy) { yo.victorias++; if (s.d) suma('duelos'); if (s.torneo) yo.copas++; }
      const otros = s.jug.filter(j => !j.bot && j.c.id !== yo.id);
      if (otros.length) {
        suma('amigos'); R.m = cobrar(soy ? (s.torneo ? 60 : 30) : soy2 ? (s.torneo ? 40 : 15) : 12);
        const mi = s.orden.findIndex(j => j.c.id === yo.id), gane = o => soy || (g.c.id !== o.c.id && (soy2 || (seg.c.id !== o.c.id && mi < s.orden.indexOf(o))));
        for (const o of otros) if (!o.c.id.startsWith('inv')) { const a = yo.amigos[o.c.id] ??= { n: o.c.nombre, g: 0, p: 0 }; a.n = o.c.nombre; if (gane(o)) a.g++; else a.p++; }
      } else if (soy && !av) R.m = cobrar(8);
      if (soy && !s.torneo && !av && yo.need.energia >= 8) { const k = PRUEBAS.reduce((a, b) => yo.stats[b] < yo.stats[a] ? b : a); yo.need.energia -= 8; yo.stats[k] = Math.min(99, yo.stats[k] + 1); R.sube = NOMBRE[k]; }
      if (av && soy) {
        const v = s.d.vida[yo.id] / s.d.max[yo.id], e = R.est = v >= .5 ? 3 : v >= .2 ? 2 : 1, primera = av.i >= yo.av.length, antes = primera ? 0 : yo.av[av.i];
        suma('aventura'); if (e === 3) suma('perfectos'); if (primera) yo.av.push(e); else yo.av[av.i] = Math.max(antes, e);
        R.m = cobrar(primera ? 14 + av.i * 2 + (av.jefe ? 40 : 0) : 5 + Math.max(0, e - antes) * 6);
        if (primera) { const k = uno(PRUEBAS); yo.stats[k] = Math.min(99, yo.stats[k] + 1); R.sube = NOMBRE[k]; if (av.jefe && !yo.ropa.includes(ZONAS[av.zona].premio)) yo.ropa.push(R.prenda = ZONAS[av.zona].premio); }
      }
    }
    if (premio && !yo.ropa.includes(premio)) yo.ropa.push(premio);
    revisar(); pita(soy ? 880 : 300, .3); if (soy) vibra([50, 60, 50, 60, 120]);
  }
  const R = T.res || { m: 0 }, prenda = premio || R.prenda;
  // Amigos que juegan en este móvil con su propio código: reciben un vale para el suyo
  const vales = s.torneo ? [[g, s.p1], [seg, s.p2]].filter(([j]) => j.c.id !== yo.id && T.mios.has(j.c.id) && !j.c.id.startsWith('inv')) : [];
  view.innerHTML = `<div class="crear fiesta">${soy || !s.solo ? '<div class="confeti" aria-hidden="true">' + Array.from({ length: 22 }, (_, i) => `<i style="left:${i * 4.6}%;--d:${(i * 37 % 20) / 10}s;--k:${uno(['#ffe14a', '#2450e0', '#fff', '#4fd6a5'])}"></i>`).join('') + '</div>' : ''}<h1>${s.solo && !soy ? 'Esta vez no' : `¡Gana ${esc(g.c.nombre)}!`}</h1><div class="jump" id="prev">${bicho(s.torneo ? { ...g.c, puesto: { ...g.c.puesto, [ropa(s.p1).z]: s.p1 } } : g.c, 'feliz', true)}</div>${R.est ? `<div class="estrellas">${[1, 2, 3].map(x => `<svg viewBox="0 0 24 24"><path d="M12 2L15 9L22 9.500L16.500 14L18.500 21L12 17L5.500 21L7.500 14L2 9.500L9 9Z" fill="${R.est >= x ? '#ffe14a' : '#0003'}"/></svg>`).join('')}</div>` : ''}</div><div class="pad">
  ${s.torneo ? ficha(s.p1, `Primer premio, para ${esc(g.c.nombre)}`) + ficha(s.p2, `Segundo premio, para ${esc(seg.c.nombre)}`) : ''}${R.prenda ? ficha(R.prenda, 'Le has quitado esto') : ''}
  ${R.m || R.sube ? `<p class="warn">${[R.m ? `+${R.m} monedas` : '', R.sube ? `+1 en ${R.sube.toLowerCase()}` : ''].filter(Boolean).join(' y ')}.</p>` : ''}
  ${prenda ? '<button class="main" id="arm">Ponérmelo</button>' : ''}
  ${s.solo && !soy ? `<p class="note">${av ? PATRONES[av.pat] + ' Úsalo a tu favor, o entrena un poco más.' : 'Mira qué poder tiene el rival antes de gastar energía, y cúbrete cuando vaya a soltar el ataque final.'}</p>` : ''}
  ${vales.map(([j, p]) => `<p>Código de ${esc(j.c.nombre)}. En su móvil: Ajustes y luego «Tengo un código».</p><button data-vale="${vale(j.c.id, p)}">Copiar ${vale(j.c.id, p)}</button>`).join('')}
  ${av ? `<button class="main" id="mapa">Volver al mapa</button>${soy ? '' : '<button id="revancha">Revancha</button>'}` : s.solo ? '<button class="main" id="otra">Otro duelo</button>' : (s.d ? '' : lista(s.orden, s, j => s.puntos[j.c.id] || 0)) + (T.host ? '<button id="reset">Otra vez con los mismos</button>' : '')}${av ? '' : '<button class="link" id="salir">Terminar</button>'}</div>`;
  click('#arm', () => { yo.puesto[ropa(prenda).z] = prenda; guardar(); soltar(); ir('armario'); });
  click('[data-vale]', b => copiar(b.dataset.vale));
  click('#otra', () => { soltar(); duelo(rival()); });
  click('#mapa', () => { soltar(); ir('aventura'); }); click('#revancha', () => { soltar(); ir('aventura'); retar(av); });
  click('#reset', () => { T.res = null; if (T.red) manda({ k: 'reset' }); else { T.log.push({ k: 'reset' }, { k: 'join', v: REGLAS, c: mio() }); pintar(); } });
}

function pPiso(s) {
  const t = T.torre, soy = s.ganador === yo.id, d = s.d, id = T.sala;
  if (!yo.premios.includes(id)) {
    yo.premios = [...yo.premios, id].slice(-40); da('animo', soy ? 5 : 2); practica(soy ? 2 : 1);
    if (soy) { suma('duelos'); yo.victorias++; t.record = t.n > yo.torre; yo.torre = Math.max(yo.torre, t.n); t.m += cobrar(3 + t.n * 2); t.sigue = Math.min(d.max[yo.id], d.vida[yo.id] + Math.round(d.max[yo.id] * .35)); }
    revisar(); pita(soy ? 880 : 300, .3); if (soy) vibra([50, 60, 90]);
  }
  view.innerHTML = `<div class="crear" style="background:${TORRE.c[0]}"><h1>${soy ? `Piso ${t.n} superado` : `Hasta el piso ${t.n}`}</h1><div class="jump" id="prev">${bicho(yo, soy ? 'feliz' : 'triste', true)}</div></div><div class="pad">
  <p class="warn">${t.record && soy ? '¡Récord nuevo! ' : ''}Llevas +${t.m} monedas en esta subida.</p>
  ${soy ? `<p>Recuperas el aliento: ${t.sigue} de ${d.max[yo.id]} de vida.</p><button class="main" id="sube">Subir al piso ${t.n + 1}</button><button id="mapa">Bajar</button>` : `<p class="note">${esc(t.c.nombre)} ${t.c.mote} te ha cerrado la puerta en las narices. Tu récord: piso ${yo.torre}.</p><button class="main" id="mapa">Bajar</button>`}</div>`;
  click('#sube', () => { const { n, m, sem, sigue } = t; soltar(); piso({ n: n + 1, vida: sigue, sem, m }); });
  click('#mapa', () => { soltar(); ir('aventura'); });
}
