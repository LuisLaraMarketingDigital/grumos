// Editor del personaje, casa, tienda, entrenamiento, armario y diario.
/* ---------- editor de personaje ---------- */
const PESTANAS = [['Cabeza', ['cab', 'piel']], ['Ojos', ['ojo', 'cojo', 'tojo', 'sojo', 'aojo']], ['Cejas', ['ceja']], ['Boca', ['boca', 'tboca', 'aboca']], ['Nariz', ['nar', 'tnar']], ['Pelo', ['pelo', 'cpelo']], ['Orejas', ['ore', 'tore']], ['Barba', ['barba', 'cpelo']], ['Marcas', ['marca']], ['Extras', ['extra']], ['Cuerpo', ['cuerpo', 'tela']]];
function editor(look, alAcabar, cancelar) {
  nav.hidden = true;
  let l = { ...look }, tab = 0;
  view.innerHTML = `<div class="taller"><div id="prev"></div><div class="estilos">${['Al azar', ...Object.keys(ESTILOS)].map(e => `<button data-e="${e}">${e}</button>`).join('')}</div></div>
  <div class="tabs" id="tabs">${PESTANAS.map((p, i) => `<button data-i="${i}">${p[0]}</button>`).join('')}</div><div class="opciones" id="ops"></div>
  <div class="pie">${cancelar ? '<button id="no">Cancelar</button>' : '<button id="traer">Ya tengo uno</button>'}<button class="main" id="listo">${cancelar ? 'Guardar' : 'Siguiente'}</button></div>`;
  const ver = () => { $('#prev').innerHTML = bicho({ look: l }, 'normal', true); };
  const ops = () => {
    view.querySelectorAll('#tabs button').forEach((b, i) => b.setAttribute('aria-pressed', i === tab));
    $('#ops').innerHTML = PESTANAS[tab][1].map(k => {
      if (AJUSTES[k]) return `<label for="s-${k}">${AJUSTES[k]}</label><input type="range" id="s-${k}" data-k="${k}" min="0" max="10" value="${l[k]}">`;
      const [t, v] = PARTES[k];
      return `<label>${t}</label>` + (Array.isArray(v)
        ? `<div class="opts">${v.map((c, i) => `<button class="col" data-k="${k}" data-v="${i}" style="--k:${c}" aria-label="${t} ${i + 1}" aria-pressed="${l[k] === i}"></button>`).join('')}</div>`
        : `<div class="caras">${Array.from({ length: v }, (_, i) => `<button data-k="${k}" data-v="${i}" aria-label="${t} ${i + 1}" aria-pressed="${l[k] === i}">${bicho({ look: { ...l, [k]: i } }, 'normal', false, k !== 'cuerpo')}</button>`).join('')}</div>`);
    }).join('');
    click('#ops [data-v]', b => { l[b.dataset.k] = +b.dataset.v; ver(); ops(); pita(520, .05); });
    view.querySelectorAll('#ops input').forEach(i => i.oninput = () => { l[i.dataset.k] = +i.value; ver(); });
  };
  click('#tabs button', b => { tab = +b.dataset.i; ops(); $('#ops').scrollTop = 0; b.scrollIntoView({ inline: 'center', block: 'nearest' }); });
  click('[data-e]', b => { l = b.dataset.e === 'Al azar' ? lookAzar() : { ...l, ...ESTILOS[b.dataset.e]() }; ver(); ops(); });
  click('#no', () => cancelar()); click('#traer', traer); click('#listo', () => alAcabar(l));
  ver(); ops();
}
function crear(look = { ...lookAzar(), extra: 0, barba: 0 }) {
  editor(look, l => {
    view.innerHTML = `<div class="crear"><h1>¿Cómo se llama?</h1><div id="prev">${bicho({ look: l }, 'feliz', true)}</div></div><div class="pad">
    <div><label for="nom">Nombre</label><input id="nom" maxlength="12" autocomplete="off"></div><p class="note">Solo hay un personaje por móvil. Podrás retocar su aspecto, pero no cambiarle el nombre.</p>
    <button class="main" id="listo">¡A la vida!</button><button class="link" id="atras">Volver al editor</button></div>`;
    view.scrollTop = 0;
    click('#atras', () => crear(l));
    click('#listo', () => {
      const nombre = $('#nom').value.trim();
      if (!nombre) { aviso('Ponle un nombre'); return $('#nom').focus(); }
      yo = completar({ id: uid(), nombre, look: l, stats: { fue: 8, int: 8, mot: 8 } }); guardar(); ir('casa');
    });
  });
}
function traer() {
  abrir(`<h2>Traer mi personaje</h2><p>En el otro móvil, pulsa «Mi código», cópialo y pégalo aquí.</p><textarea id="cod" rows="4" aria-label="Código"></textarea><button class="main" id="si">Traer</button><button data-x>Cancelar</button>`);
  $('#si').onclick = () => { const o = leerCodigo($('#cod').value); if (!o) return aviso('Ese código no vale'); yo = completar(o); guardar(); cerrar(); ir('casa'); };
}

/* ---------- casa ---------- */
function vista(v, noche, tarde) {
  const cielo = v === 3 ? '#141a40' : noche ? '#24306e' : tarde ? '#ff9b52' : '#8fd9f2';
  const astro = v === 3 ? '<circle cx="318" cy="186" r="24" fill="#c8762b"/><ellipse cx="318" cy="186" rx="38" ry="8" fill="none" stroke="#ffc72e" stroke-width="5"/><path d="M240 160h4v4h-4zM262 236h3v3h-3zM290 150h3v3h-3zM240 214h3v3h-3zM350 250h4v4h-4z" fill="#fff"/>'
    : noche ? `<circle cx="326" cy="176" r="18" fill="#fff3c4"/><circle cx="318" cy="170" r="16" fill="${cielo}"/><path d="M244 160h4v4h-4zM270 190h3v3h-3zM290 156h3v3h-3zM240 214h3v3h-3z" fill="#fff"/>`
      : `<circle cx="326" cy="${tarde ? 236 : 176}" r="19" fill="#ffe14a"/><path d="M232 196C232 186 246 184 250 190C254 178 274 180 274 194C284 194 284 206 274 206H238C230 206 228 198 232 196Z" fill="#fff" opacity=".9"/>`;
  const k = noche ? .5 : 1, o = c => k === 1 ? c : oscuro(c, k);
  return `<path d="M218 138H364V284H218Z" fill="${cielo}"/>${astro}` + [
    `<path d="M218 262C246 236 276 252 292 262C312 240 344 240 364 254V284H218Z" fill="${o('#2a9c74')}"/><path d="M218 274C262 256 320 262 364 272V284H218Z" fill="${o('#1c7a59')}"/>`,
    `<path d="M218 236H364V284H218Z" fill="${o('#2f8fb8')}"/><path d="M218 252H250M270 246H310M320 260H356M236 270H280" stroke="${o('#8fd9f2')}" stroke-width="4"/><path d="M246 236L262 210V236Z" fill="#fff"/><path d="M238 236H276L270 244H244Z" fill="${o('#d9361c')}"/>`,
    `<path d="M218 284V220H240V200H262V284ZM270 284V186H292V284ZM298 284V214H326V284ZM334 284V196H364V284Z" fill="${o('#5d6572')}"/><g fill="#ffe14a"><path d="M226 228h6v6h-6zM248 210h6v6h-6zM248 226h6v6h-6zM277 196h6v6h-6zM277 214h6v6h-6zM306 224h6v6h-6zM342 206h6v6h-6zM352 222h6v6h-6zM342 238h6v6h-6z"/></g>`,
    '<path d="M218 268C260 254 320 254 364 268V284H218Z" fill="#c9d0d8"/><ellipse cx="260" cy="272" rx="12" ry="3" fill="#97a1ad"/>'][v];
}
function fondo() {
  const h = new Date().getHours(), noche = h >= 20 || h < 7, tarde = h >= 18 && h < 20, c = yo.casa, [p1, p2] = CASA.pared.o[c.pared].c, [a1, a2] = CASA.suelo.o[c.suelo].c;
  return `<svg class="fondo" viewBox="0 0 400 520" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
  <path d="M0 0H400V520H0Z" fill="${p1}"/><path d="M0 0H50V520H0ZM100 0H150V520H100ZM200 0H250V520H200ZM300 0H350V520H300Z" fill="${p2}"/>
  <path d="M210 130H372V292H210Z" fill="#6e1b2e"/>${vista(c.vista, noche, tarde)}
  <path d="M287 138H295V284H287ZM218 207H364V214H218Z" fill="#6e1b2e"/><path d="M200 288H382V300H200Z" fill="#8f2a3e"/>
  <path d="M34 196H150V208H34Z" fill="#6e1b2e"/><path d="M34 208H150V213H34Z" fill="#2a0f1c" opacity=".25"/>${CASA.estante.o[c.estante].s}
  <path d="M0 392H400V520H0Z" fill="#8f2a3e"/><path d="M0 392H400V402H0Z" fill="#6e1b2e"/><ellipse cx="200" cy="474" rx="168" ry="34" fill="${a1}"/><ellipse cx="200" cy="474" rx="136" ry="25" fill="${a2}"/>${c.suelo === 3 ? '<ellipse cx="200" cy="474" rx="96" ry="17" fill="#fff"/><ellipse cx="200" cy="474" rx="52" ry="9" fill="#d9361c"/>' : ''}</svg>`;
}
const frase = () => yo.duerme ? 'Zzz… Tócame para despertarme' : yo.need.hambre < 35 ? 'Me rugen las tripas' : yo.need.energia < 12 ? 'Estoy que me caigo' : yo.need.limpio < 35 ? 'Huelo a lunes' : yo.need.animo < 35 ? 'Me aburro mucho' : '';
function ocurrencia() {
  const l = [...FRASES.siempre, ...FRASES[mejorStat(yo)]]; if (yo.look.pelo === 0) l.push(...FRASES.calvo); if (yo.av.length === 25) l.push(...FRASES.jefe);
  return uno(l);
}
const falta = ms => { const m = Math.max(1, Math.ceil(ms / 60000)); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`; };
let bocadillo = '', tBoca;
function casa() {
  if (!yo.pod) return elegirPoder(() => { ir('casa'); if (!yo.ayuda) ayuda(); });
  tiempo();
  const n = yo.need, b = (t, v) => `<div>${t}<div class="bar${v < 30 ? ' baja' : ''}" role="meter" aria-label="${t}" aria-valuenow="${Math.round(v)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${v}%"></i></div></div>`;
  const fuera = yo.paseo && yo.paseo.fin > Date.now(), listo = yo.paseo && !fuera, porHacer = misiones().filter(m => !m.hecha).length, txt = frase() || bocadillo, sucio = n.limpio < 45;
  view.innerHTML = `<div class="casa" style="background:${CASA.pared.o[yo.casa.pared].c[0]}">${fondo()}<div class="top"><div><h1>${esc(yo.nombre)}</h1><p>Nivel ${nivel(yo)} · ${yo.copas} ${yo.copas === 1 ? 'copa' : 'copas'}</p><button class="suyo" id="pod">${chapa(yo.pod.t, nivPod())}</button></div><div class="der">${cartera()}<button class="redondo" id="ajustes" aria-label="Ajustes"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7H20M4 12H20M4 17H20" stroke="#2a0f1c" stroke-width="3" stroke-linecap="round"/></svg></button></div></div>
  ${txt ? `<div class="say">${txt}</div>` : ''}<button class="pet" id="pet" aria-label="Acariciar a ${esc(yo.nombre)}">${bicho(yo, animo(), true)}${sucio ? '<svg class="moscas" viewBox="0 0 200 270" aria-hidden="true"><g fill="#5a3a1c" opacity=".75"><circle cx="78" cy="186" r="7"/><circle cx="116" cy="200" r="9"/><circle cx="62" cy="128" r="6"/><circle cx="136" cy="80" r="5"/></g><path d="M20 60C26 54 26 48 20 42M178 76C184 70 184 64 178 58" stroke="#a5b84a" stroke-width="5" fill="none" stroke-linecap="round"/></svg>' : ''}</button>
  <button class="ramon" id="ramon" aria-label="Ramón, el caracol">${fuera ? `<span class="cartel">Vuelvo en ${falta(yo.paseo.fin - Date.now())}</span>` : caracol() + (listo ? '<span class="cartel ya">¡Mira qué traigo!</span>' : '')}</button>${yo.duerme ? '<div class="noche"></div>' : ''}</div>
  <div class="panel"><div class="fichas">${PRUEBAS.map(k => `<button class="${k}" data-ir aria-label="${NOMBRE[k]}: ${yo.stats[k]}">${ICO[k]}<b>${yo.stats[k]}</b><span>${NOMBRE[k]}</span></button>`).join('')}</div>
  <div class="needs">${b('Comida', n.hambre)}${b('Energía', n.energia)}${b('Ánimo', n.animo)}${b('Limpieza', n.limpio)}</div>
  <div class="row"><button class="main" id="comer">Comer</button><button class="main" id="dormir">${yo.duerme ? 'Despertar' : 'Dormir'}</button><button class="main" id="banar">Bañar</button></div>
  <div class="row"><button id="mis">Diario${porHacer ? `<em>${porHacer}</em>` : ''}</button><button id="tie">Tienda</button></div></div>`;
  click('[data-ir]', () => ir('entrenar')); click('#pod', poderes); click('#ajustes', ajustes); click('#mis', () => ir('diario')); click('#tie', () => ir('tienda')); click('#ramon', ramon);
  click('#pet', () => {
    if (yo.duerme) { yo.duerme = false; guardar(); return casa(); }
    da('animo', 3); suma('caricias'); revisar(); pita(uno([520, 620, 700])); vibra(15);
    bocadillo = ocurrencia(); clearTimeout(tBoca); tBoca = setTimeout(() => { bocadillo = ''; $('.casa .say')?.remove(); }, 2600);
    casa(); $('#pet').classList.add('jump');
  });
  click('#comer', comer); click('#dormir', () => { yo.duerme = !yo.duerme; guardar(); casa(); });
  click('#banar', async () => { if (yo.duerme) return aviso('Está dormido'); if (n.limpio > 92) return aviso('Ya reluce'); if (await banar()) { n.limpio = 100; da('animo', 6); suma('banos'); revisar(); } casa(); });
}
function comer() {
  if (yo.duerme) return aviso('Está dormido');
  abrir(`<h2>¿Qué le pones?</h2><div class="ropa">${Object.entries(COMIDAS).map(([k, c]) => `<button data-c="${k}">${icono(c.s)}${c.n}<small>${c.p ? (yo.despensa[k] ? `Tienes ${yo.despensa[k]}` : `${MONEDA} ${c.p}`) : 'Gratis'}</small><small>${c.d}</small></button>`).join('')}</div><button data-x>Cerrar</button>`);
  modal.querySelectorAll('[data-c]').forEach(b => b.onclick = () => {
    const k = b.dataset.c, c = COMIDAS[k], n = yo.need;
    if (Object.keys(c.e).filter(x => c.e[x] > 0).every(x => n[x] > 94)) return aviso('Ahora no lo necesita');
    if (c.p) { if (yo.despensa[k]) yo.despensa[k]--; else if (!pagar(c.p)) return; }
    for (const x in c.e) da(x, c.e[x]);
    suma('comidas'); revisar(); cerrar(); pita(300, .1); setTimeout(() => pita(360, .1), 130); bocadillo = uno(['¡Ñam!', 'Le falta sal.', '¿Hay más?', 'Esto sí que es vida.']); clearTimeout(tBoca); tBoca = setTimeout(() => { bocadillo = ''; $('.casa .say')?.remove(); }, 2200); casa(); $('#pet').classList.add('jump');
  });
}
// Bañera: frota hasta quitar todas las manchas
function banar() {
  const st = $('#stage');
  return new Promise(res => {
    const fin = v => { st.hidden = true; st.innerHTML = ''; window.cerrarPrueba = null; res(v); };
    window.cerrarPrueba = () => fin(false);
    const m = [[34, 34], [62, 30], [46, 50], [28, 58], [70, 52], [50, 70], [38, 80], [62, 78]].map(([x, y]) => ({ x, y, v: 3 }));
    st.className = 'bano'; st.hidden = false;
    st.innerHTML = `<header><span>Frota las manchas</span><button id="fuera">Salir</button></header><div class="mid tap"><div class="banera">${bicho(yo, 'feliz', true)}${m.map((p, i) => `<i class="mancha" data-m="${i}" style="left:${p.x}%;top:${p.y}%"></i>`).join('')}</div></div>`;
    st.querySelector('#fuera').onclick = () => fin(false);
    const caja = st.querySelector('.banera'), mid = st.querySelector('.mid'); let ult = { x: 0, y: 0, t: 0 };
    mid.onpointerdown = mid.onpointermove = ev => {
      if (ev.type === 'pointermove' && !ev.buttons && ev.pointerType === 'mouse') return;
      const r = caja.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width * 100, y = (ev.clientY - r.top) / r.height * 100, t = performance.now();
      const de = ev.type === 'pointermove' && t - ult.t < 120 ? ult : { x, y }, dx = x - de.x, dy = y - de.y, l2 = dx * dx + dy * dy; ult = { x, y, t };
      m.forEach((p, i) => { const k = l2 ? entre(((p.x - de.x) * dx + (p.y - de.y) * dy) / l2, 0, 1) : 0; // punto del trazo más cercano a la mancha
        if (p.v > 0 && t - (p.t || 0) > 90 && Math.hypot(p.x - de.x - dx * k, p.y - de.y - dy * k) < 12) { p.v--; p.t = t; const e = caja.querySelector(`[data-m="${i}"]`); e.style.opacity = p.v / 3; pita(700 + Math.random() * 300, .05); const s = document.createElement('b'); s.className = 'pompa'; s.style.cssText = `left:${x}%;top:${y}%`; caja.append(s); setTimeout(() => s.remove(), 700); } });
      if (m.every(p => p.v <= 0)) { mid.onpointerdown = mid.onpointermove = null; pita(990, .3); setTimeout(() => fin(true), 500); }
    };
  });
}

/* ---------- Ramón ---------- */
function ramon() {
  if (yo.paseo && yo.paseo.fin > Date.now()) return aviso(`Ramón vuelve en ${falta(yo.paseo.fin - Date.now())}. Va a su ritmo.`);
  if (yo.paseo) return regreso();
  abrir(`<div class="ram">${caracol()}</div><h2>Ramón, explorador</h2><p>Es un caracol. Se va de expedición y vuelve con monedas y algún trasto. Cuanto más lejos, mejor lo que encuentra.</p>${PASEOS.map((p, i) => `<button data-k="${i}">${p.n} · ${p.min < 60 ? p.min + ' min' : p.min / 60 + ' h'}</button>`).join('')}<button data-x>Que se quede</button>`);
  modal.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const k = +b.dataset.k; yo.paseo = { k, fin: Date.now() + PASEOS[k].min * 60000 }; suma('paseos'); revisar(); cerrar(); casa(); aviso('Ramón se va. Despacio.'); });
}
function regreso() {
  const p = PASEOS[yo.paseo.k], gana = cobrar(p.t * 14 + Math.random() * p.t * 10), trae = [];
  for (let i = 0; i < p.t; i++) {
    if (Math.random() > .75) continue;
    let t = sorteo(TRASTOS.length); if (RAROS.includes(t) && Math.random() < (p.t < 4 ? .75 : .35)) t = sorteo(TRASTOS.length);
    const nuevo = !yo.trastos.includes(t); if (nuevo) yo.trastos.push(t); trae.push([t, nuevo]);
  }
  const rep = trae.filter(t => !t[1]).length, extra = rep ? cobrar(rep * 8) : 0;
  yo.paseo = null; revisar(); casa(); pita(660, .15);
  abrir(`<div class="ram">${caracol()}</div><h2>Ramón ha vuelto</h2><p>Trae ${gana} monedas${trae.length ? ' y esto:' : '. Dice que hoy no había nada que mereciera la pena.'}</p>${trae.map(([t, nuevo]) => `<div class="trasto">${icono(TRASTOS[t][2])}<div><b>${TRASTOS[t][0]}</b>${nuevo ? ' <em>Nuevo</em>' : ''}<br>${TRASTOS[t][1]}</div></div>`).join('')}${rep ? `<p class="note">Lo repetido lo ha vendido: +${extra} monedas.</p>` : ''}<button class="main" data-x>Gracias, Ramón</button>`);
}

/* ---------- tienda ---------- */
function escaparate() { // seis prendas que cambian cada día
  const rnd = azar('tienda' + hoy()), l = ROPA.filter(r => r.p), r = []; while (l.length && r.length < 6) r.push(l.splice(Math.floor(rnd() * l.length), 1)[0]); return r;
}
function tienda() {
  view.innerHTML = `<div class="head conm"><h1>Tienda</h1>${cartera()}<p>Las monedas se ganan jugando. La ropa cambia cada día.</p></div><div class="pad">
  <h2>Ropa de hoy</h2><div class="ropa">${escaparate().map(r => { const si = yo.ropa.includes(r.id); return `<button data-r="${r.id}" ${si ? 'disabled' : ''}>${verRopa(r)}${r.n}<small>${si ? 'Ya la tienes' : `${MONEDA} ${r.p}`}</small></button>`; }).join('')}</div>
  <h2>Despensa</h2><div class="ropa">${Object.entries(COMIDAS).filter(([, c]) => c.p).map(([k, c]) => `<button data-c="${k}">${icono(c.s)}${c.n}<small>${c.d}</small><small>${MONEDA} ${c.p}${yo.despensa[k] ? ` · tienes ${yo.despensa[k]}` : ''}</small></button>`).join('')}</div>
  ${Object.entries(CASA).map(([k, g]) => `<h2>${g.t}</h2><div class="ropa">${g.o.map((o, i) => { const si = yo.casa.tengo[k].includes(i); return `<button data-h="${k}" data-i="${i}" aria-pressed="${yo.casa[k] === i}">${muestra(k, i)}${o.n}<small>${yo.casa[k] === i ? 'Puesto' : si ? 'Poner' : `${MONEDA} ${o.p}`}</small></button>`; }).join('')}</div>`).join('')}</div>`;
  click('[data-r]', b => { const r = ropa(b.dataset.r); if (!pagar(r.p)) return; yo.ropa.push(r.id); revisar(); pita(880, .15); vuelve(tienda); aviso(`${r.n}: ya está en tu armario`); });
  click('[data-c]', b => { const k = b.dataset.c; if (!pagar(COMIDAS[k].p)) return; yo.despensa[k]++; revisar(); pita(660, .08); vuelve(tienda); });
  click('[data-h]', b => { const k = b.dataset.h, i = +b.dataset.i; if (!yo.casa.tengo[k].includes(i)) { if (!pagar(CASA[k].o[i].p)) return; yo.casa.tengo[k].push(i); pita(880, .15); } yo.casa[k] = i; revisar(); vuelve(tienda); });
}
function muestra(k, i) {
  const o = CASA[k].o[i];
  if (k === 'pared') return `<svg viewBox="0 0 72 60"><rect width="72" height="60" rx="8" fill="${o.c[0]}"/><path d="M12 0H24V60H12ZM36 0H48V60H36ZM60 0H68V60H60Z" fill="${o.c[1]}"/></svg>`;
  if (k === 'suelo') return `<svg viewBox="0 0 72 60"><rect width="72" height="60" rx="8" fill="#8f2a3e"/><ellipse cx="36" cy="32" rx="32" ry="16" fill="${o.c[0]}"/><ellipse cx="36" cy="32" rx="24" ry="11" fill="${o.c[1]}"/>${i === 3 ? '<ellipse cx="36" cy="32" rx="14" ry="6" fill="#fff"/>' : ''}</svg>`;
  if (k === 'vista') return `<svg viewBox="214 134 154 154">${vista(i, false, false)}</svg>`;
  return `<svg viewBox="30 126 116 90">${o.s}<path d="M34 196H150V208H34Z" fill="#6e1b2e"/></svg>`;
}

/* ---------- diario: misiones, logros, trastos, talentos y amigos ---------- */
let hoja = 0;
function diario() {
  const pt = puntosTalento(), H = ['Misiones', 'Logros', 'Trastos', `Talentos${pt > 0 ? ` (${pt})` : ''}`, 'Rivales'];
  const p = [() => `<p class="note">Tres al día. ${PAGA_MISION} monedas cada una y ${PAGA_TRES} más si haces las tres.</p>${misiones().map(m => `<div class="mision ${m.hecha ? 'ok' : ''}"><b>${m.t}</b><span>${m.hecha ? 'Hecha' : `${m.van} de ${m.meta}`}</span><div class="bar"><i style="width:${m.hecha ? 100 : m.van / m.meta * 100}%"></i></div></div>`).join('')}<p class="note">Llevas ${yo.racha} ${yo.racha === 1 ? 'día seguido' : 'días seguidos'} viniendo. Cada día seguido, el regalo es mejor.</p>`,
    () => `<p class="note">${yo.logros.length} de ${LOGROS.length} conseguidos.</p>${LOGROS.map((l, i) => { const [v, m] = l[2](yo), si = yo.logros.includes(i); return `<div class="mision ${si ? 'ok' : ''}"><b>${l[0]}</b><span>${si ? 'Hecho' : `${Math.min(v, m)} de ${m}`}</span><small>${l[1]} · ${l[3]} monedas</small>${si ? '' : `<div class="bar"><i style="width:${Math.min(1, v / m) * 100}%"></i></div>`}</div>`; }).join('')}`,
    () => `<p class="note">${yo.trastos.length} de ${TRASTOS.length}. Los trae Ramón de sus expediciones.</p>${TRASTOS.map((t, i) => yo.trastos.includes(i) ? `<div class="trasto">${icono(t[2])}<div><b>${t[0]}</b><br>${t[1]}</div></div>` : '').join('') || '<p class="warn">Todavía nada. Toca a Ramón en Casa y mándalo a explorar.</p>'}`,
    () => `<p class="note">Un punto cada ${NIVELES_POR_TALENTO} niveles. ${pt > 0 ? `Tienes ${pt} para gastar.` : 'Ahora no tienes ninguno.'}</p>${Object.entries(TALENTOS).map(([k, t]) => `<div class="mision"><b>${t.n}</b><span>${yo.tal[k]} de ${TOPE_TALENTO}</span><small>${t.d}, por punto</small><button data-t="${k}" ${pt > 0 && yo.tal[k] < TOPE_TALENTO ? '' : 'disabled'}>Mejorar</button></div>`).join('')}`,
    () => Object.values(yo.amigos).length ? Object.values(yo.amigos).sort((a, b) => b.g + b.p - a.g - a.p).map(a => `<div class="mision"><b>${esc(a.n)}</b><span>${a.g} a ${a.p}</span><small>${a.g > a.p ? 'Le tienes tomada la medida' : a.g < a.p ? 'Te debe una revancha' : 'Empate técnico'}</small></div>`).join('') : '<p class="warn">Aquí saldrá cómo vas contra cada amigo. Compite con alguien para empezar.</p>'][hoja]();
  view.innerHTML = `<div class="head conm"><h1>Diario</h1>${cartera()}</div><div class="tabs">${H.map((h, i) => `<button data-hoja="${i}" aria-pressed="${i === hoja}">${h}</button>`).join('')}</div><div class="pad junto">${p}</div>`;
  click('[data-hoja]', b => { hoja = +b.dataset.hoja; const x = $('.tabs').scrollLeft; diario(); $('.tabs').scrollLeft = x; view.scrollTop = 0; });
  click('[data-t]', b => { yo.tal[b.dataset.t]++; revisar(); pita(880, .15); vuelve(diario); });
}

/* ---------- poderes ---------- */
const CAMBIO_PODER = 120;
const nombres = l => l.map(t => PODERES[t].n).join(' y ');
function elegirPoder(luego) {
  nav.hidden = true;
  view.innerHTML = `<div class="crear"><h1>¿Qué poder tiene?</h1><div id="prev">${bicho(yo, 'esfuerzo', true)}</div></div><div class="pad"><p>Es su punto fuerte en los duelos. Gana a dos poderes y teme a otros dos, así que ninguno es el mejor.</p>
  ${TIPOS.map(t => `<button class="stat" data-t="${t}" style="--c:${PODERES[t].c}">${icoPoder(t)}<h2>${PODERES[t].n}</h2><span>${PODERES[t].d}<br>Gana a ${nombres(vence(t))}. Teme a ${nombres(teme(t))}.</span></button>`).join('')}</div>`;
  view.scrollTop = 0;
  click('[data-t]', b => { yo.pod = { t: b.dataset.t, xp: {}, a: null }; guardar(); pita(880, .3); luego(); });
}
// Qué poder gana a cuál. Se puede abrir en mitad de un duelo
function tablaPoderes(volver) {
  abrir(`<h2>Quién gana a quién</h2><div class="tabla">${TIPOS.map(t => `<div>${chapa(t)}<span>${vence(t).map((v, i) => `<b>${PODERES[v].n}.</b> ${PODERES[t].gana[i]}.`).join('<br>')}</span></div>`).join('')}</div><p class="note">Contra quien pierde contigo tu poder hace un 25 % más de daño. Contra quien te gana, un 15 % menos.</p><button class="main" data-x>Entendido</button>`, volver);
}
function poderes() {
  const t = yo.pod.t, P = PODERES[t], n = nivPod(), xp = xpDe(), hasta = XP[n], fila = (nv, nom, d) => `<li class="${n >= nv ? 'si' : ''}"><b>${n >= nv ? nom : '???'}</b><span>${n >= nv ? d : `Nivel ${nv}`}</span></li>`;
  abrir(`<div class="stat" style="--c:${P.c}">${icoPoder(t)}<h2>${P.n}</h2><span>Nivel ${n} de ${MAX_PODER}</span></div>
  ${hasta ? `<div class="bar"><i style="width:${(xp - XP[n - 1]) / (hasta - XP[n - 1]) * 100}%;background:${P.c}"></i></div><p class="note">Faltan ${hasta - xp} de experiencia. Un duelo ganado da 3, uno perdido 1, y un buen entreno 1.</p>` : '<p class="note">Lo domina por completo.</p>'}
  <p><b>Gana a</b> ${nombres(vence(t))}. <b>Teme a</b> ${nombres(teme(t))}.</p>
  <ul class="ataques">${fila(1, P.pod, 'Su ataque de siempre')}${fila(NIVEL_EFE, P.efe[0], P.efe[1])}${fila(NIVEL_SUP, P.sup, 'Ataque final')}${fila(NIVEL_APR, yo.pod.a ? PODERES[yo.pod.a].pod : 'Segundo poder', yo.pod.a ? `Aprendido de ${PODERES[yo.pod.a].n}` : 'Elige uno para defenderte de quien temes')}</ul>
  ${n >= NIVEL_APR ? `<button class="${yo.pod.a ? '' : 'main'}" id="apr">${yo.pod.a ? 'Cambiar el segundo poder' : 'Aprender un segundo poder'}</button>` : ''}
  <button id="tab">Quién gana a quién</button><button id="camb">Cambiar de poder</button><button class="main" data-x>Cerrar</button>`);
  const repinta = () => { guardar(); if (donde === 'casa' || donde === 'armario') vuelve(donde === 'casa' ? casa : armario); };
  const elige = (tit, txt, l, f) => { abrir(`<h2>${tit}</h2><p>${txt}</p>${l.map(x => `<button class="stat" data-t="${x}" style="--c:${PODERES[x].c}">${icoPoder(x)}<h2>${PODERES[x].n}</h2><span>Gana a ${nombres(vence(x))}</span></button>`).join('')}<button data-x>Volver</button>`, poderes); modal.querySelectorAll('[data-t]').forEach(b => b.onclick = () => f(b.dataset.t)); };
  $('#tab').onclick = () => tablaPoderes(poderes);
  if ($('#apr')) $('#apr').onclick = () => elige('Segundo poder', `Un ataque prestado, un poco más flojo que el tuyo. Contra ${nombres(teme(t))}, te conviene uno que les gane.`, TIPOS.filter(x => x !== t), x => { yo.pod.a = x; repinta(); pita(880, .2); poderes(); });
  $('#camb').onclick = () => elige('Cambiar de poder', `Cuesta ${CAMBIO_PODER} monedas. El nuevo empieza por su propio nivel; lo aprendido con ${P.n} no se pierde.`, TIPOS.filter(x => x !== t), x => { if (!pagar(CAMBIO_PODER)) return; yo.pod.t = x; if (yo.pod.a === x) yo.pod.a = null; repinta(); revisar(); pita(880, .2); poderes(); });
}

/* ---------- ajustes, códigos y ayuda ---------- */
function ajustes() {
  abrir(`<h2>Ajustes</h2><button id="aS">Sonido: ${yo.sonido ? 'sí' : 'no'}</button><button id="aV">Vibración: ${yo.vibra ? 'sí' : 'no'}</button><button id="aC">Mi código</button><button id="aT">Tengo un código</button><button id="aA">Cómo se juega</button><button class="main" data-x>Cerrar</button><p class="note">Grumos ${VERSION}</p>`);
  $('#aS').onclick = () => { yo.sonido = !yo.sonido; guardar(); ajustes(); }; $('#aV').onclick = () => { yo.vibra = !yo.vibra; guardar(); vibra(40); ajustes(); };
  $('#aT').onclick = canjear; $('#aA').onclick = ayuda;
  $('#aC').onclick = () => {
    abrir(`<h2>Mi código</h2><p>Sirve para llevar a ${esc(yo.nombre)} a otro móvil o para que compita en el de un amigo. Es también tu copia de seguridad.</p><textarea rows="5" readonly id="cod" aria-label="Mi código">${codigo()}</textarea><button class="main" id="cop">Copiar</button><button data-x>Cerrar</button>`);
    $('#cop').onclick = () => copiar(codigo());
  };
}
function ayuda() {
  abrir(`<h2>Así va esto</h2><ul class="pasos"><li><b>Cuídalo.</b> Con hambre, sucio o triste aprende la mitad.</li><li><b>Entrénalo.</b> Hay 9 minijuegos. Supera niveles y descubre ropa, objetos y ventajas.</li><li><b>Desarrolla su poder.</b> Cada poder gana a dos y teme a otros dos. Peleando sube de nivel y aprende ataques.</li><li><b>Viaja.</b> En Aventura te esperan 25 rivales, a cuál más raro.</li><li><b>Compite.</b> En el torneo gana quien mejor haga los minijuegos. En el duelo se pelea por asaltos.</li></ul><button class="main" data-x>Vamos</button>`, () => { yo.ayuda = true; guardar(); });
}
function canjear() {
  abrir(`<h2>Tengo un código</h2><p>Pega un código de premio o el de tu personaje guardado. El guardado sustituye al que hay en este móvil.</p><textarea id="cod" rows="4" aria-label="Código"></textarea><button class="main" id="si">Usar</button><button data-x>Cancelar</button>`);
  $('#si').onclick = () => {
    const t = $('#cod').value.trim(), p = t.match(/^PREMIO\.(\w+)\.(\w+)$/);
    if (p) {
      if (!ropa(p[1])?.t || p[2] !== sello(yo.id, p[1])) return aviso('Ese premio es de otro personaje');
      if (yo.ropa.includes(p[1])) return aviso('Ya tienes esa prenda');
      yo.ropa.push(p[1]); if (ropa(p[1]).t === 1) yo.copas++; revisar(); cerrar(); ir('armario'); return aviso('¡Prenda nueva!');
    }
    const o = leerCodigo(t); if (!o) return aviso('Ese código no vale');
    yo = completar(o); guardar(); cerrar(); ir('casa');
  };
}
// Regalo del primer rato de cada día
function regaloDiario() {
  if (!yo || yo.ultimo === hoy()) return;
  const ayer = new Date(); ayer.setDate(ayer.getDate() - 1);
  yo.racha = yo.ultimo === hoy(ayer) ? yo.racha + 1 : 1; const primera = !yo.ultimo; yo.ultimo = hoy();
  const v = cobrar(10 + Math.min(yo.racha, 7) * 5); revisar();
  if (!primera) { casa(); cola.push(`${yo.racha > 1 ? `${yo.racha} días seguidos` : 'Regalo del día'}: +${v} monedas`); }
}

/* ---------- entrenar ---------- */
const META = 60, gastoEntreno = () => 12 - yo.tal.fon;
function entrenar() {
  tiempo();
  view.innerHTML = `<div class="head"><h1>Entrenar</h1><p>Energía ${Math.floor(yo.need.energia)} de 100. Cada entreno gasta ${gastoEntreno()}.</p></div><div class="pad">
  ${PRUEBAS.map(k => { const n = yo.niv[k]; return `<div class="tren ${k}"><div class="stat">${ICO[k]}<h2>${NOMBRE[k]}</h2><span>${n < NIVELES ? `Nivel ${n + 1} de ${NIVELES}` : 'Todo superado'}</span><b>${yo.stats[k]}</b></div><div class="elige">${JUEGOS[k].map(j => `<button data-j="${j}">${TXT[j][0]}</button>`).join('')}</div>
    <div class="escalera">${ESCALERA[k].map((id, i) => i < n ? `<div class="si" title="${premioInfo(id).n}">${premioInfo(id).ico}</div>` : `<div aria-label="Nivel ${i + 1}, recompensa secreta">?</div>`).join('')}</div></div>`; }).join('')}
  ${media() < 40 ? '<p class="warn">Tiene hambre, está sucio o está triste, así que hoy aprende la mitad. Cuídalo antes de entrenar.</p>' : `<p class="note">Saca ${META} o más en cualquiera de los tres juegos para superar el nivel y descubrir qué esconde.</p>`}</div>`;
  click('[data-j]', async b => {
    if (yo.duerme) return aviso('Está dormido. Despiértalo en Casa.');
    if (yo.need.energia < gastoEntreno()) return aviso('Está agotado. Déjalo dormir o dale un zumo.');
    const j = b.dataset.j, k = statDe(j), n = yo.niv[k], raw = await jugar(j, yo, uid(), { dif: Math.min(10, n + 1), meta: n < NIVELES ? META : 0 });
    if (raw === null) return;
    const antes = yo.stats[k], sube = raw < 25 ? 0 : Math.max(1, Math.round((raw / 22 + n * .35) * (1 - antes / 118) * (media() < 40 ? .5 : 1) * (1 + yo.tal.emp * .08))), gana = cobrar(2 + raw / 9);
    yo.stats[k] = Math.min(99, antes + sube); yo.need.energia = Math.max(0, yo.need.energia - gastoEntreno()); da('hambre', -4); da('limpio', -5);
    suma('entrenos'); if (raw >= META) practica(1); if (raw >= 80) suma('nota80'); if (raw >= 100) suma('nota100'); if (!yo.jugados.includes(j)) yo.jugados.push(j);
    const txt = `${sube ? `${NOMBRE[k]}: ${antes} → ${yo.stats[k]}` : 'Hoy no ha aprendido nada'} · +${gana} monedas`;
    if (n < NIVELES && raw >= META) {
      const id = ESCALERA[k][n], p = premioInfo(id); yo.niv[k]++;
      if (ropa(id)) yo.ropa.push(id); else if (OBJETOS[id]) yo.obj ||= id; else yo.hab ||= id;
      revisar(); vuelve(() => ir('entrenar')); pita(660, .15); setTimeout(() => pita(990, .3), 160); vibra([40, 60, 40]);
      abrir(centro(`<p>${p.tipo}</p><div class="prize">${p.ico}</div><h1>${p.n}</h1><p>${p.d}</p>`) + `<p class="warn">${txt}</p><button class="main" data-x>¡Bien!</button>`);
    } else { revisar(); ir('entrenar'); aviso(txt); }
  });
}

/* ---------- armario ---------- */
const donde1 = r => r.t ? `Es un ${r.t === 1 ? 'primer' : 'segundo'} premio de torneo, con 4 personas o más` : r.p ? 'Se compra en la tienda, cuando le toque salir' : r.a !== undefined ? `La guarda el jefe de ${ZONAS[r.a].n}` : 'Se descubre entrenando';
function armario() {
  const zonas = { cabeza: 'Cabeza', cara: 'Cara', cuerpo: 'Cuerpo' }, tengo = id => PRUEBAS.some(k => ESCALERA[k].indexOf(id) >= 0 && ESCALERA[k].indexOf(id) < yo.niv[k]);
  const hueco = t => `<svg viewBox="0 0 100 60" aria-hidden="true"><text x="50" y="46" text-anchor="middle" font-size="46" font-family="Titan" fill="#2a0f1c" opacity=".45">?</text></svg>${t}`;
  const mochila = (campo, cat) => Object.keys(cat).map(id => tengo(id) ? `<button data-${campo}="${id}" aria-pressed="${yo[campo] === id}">${icono(cat[id].s)}${cat[id].n}<small>${cat[id].d}</small></button>` : `<button class="no" data-no="Se descubre entrenando">${hueco('Sin descubrir')}</button>`).join('');
  view.innerHTML = `<div class="crear"><h1>Armario</h1><div id="prev">${bicho(yo, 'normal', true)}</div><button id="retocar" style="color:var(--ink)">Retocar aspecto</button></div><div class="pad">
  <h2>Poder</h2><button class="stat" id="pod" style="--c:${PODERES[yo.pod.t].c}">${icoPoder(yo.pod.t)}<h2>${PODERES[yo.pod.t].n}</h2><span>Nivel ${nivPod()} de ${MAX_PODER}${yo.pod.a && nivPod() >= NIVEL_APR ? ` · también ${PODERES[yo.pod.a].n}` : ''}</span></button>
  ${Object.entries(zonas).map(([z, t]) => `<h2>${t}</h2><div class="ropa">${ROPA.filter(r => r.z === z).sort((a, b) => yo.ropa.includes(b.id) - yo.ropa.includes(a.id)).map(r => yo.ropa.includes(r.id) ? `<button data-r="${r.id}" aria-pressed="${yo.puesto[z] === r.id}">${verRopa(r)}${r.n}</button>` : `<button class="no" data-no="${donde1(r)}">${hueco(r.t ? `${r.t}.º de torneo` : r.p ? 'De la tienda' : r.a !== undefined ? 'De un jefe' : 'Sin descubrir')}</button>`).join('')}</div>`).join('')}
  <h2>Objeto para el combate</h2><div class="ropa">${mochila('obj', OBJETOS)}</div><h2>Ventaja para el combate</h2><div class="ropa">${mochila('hab', HABILIDADES)}</div>
  <p class="note">Tienes ${yo.ropa.length} de ${ROPA.length} prendas. La ropa es solo para presumir. Lo que da ventaja son tus puntos, el poder, los talentos, el objeto y la ventaja.</p></div>`;
  const repinta = () => { guardar(); vuelve(armario); };
  click('[data-no]', b => aviso(b.dataset.no)); click('#pod', poderes);
  click('[data-r]', b => { const r = ropa(b.dataset.r); if (yo.puesto[r.z] === r.id) delete yo.puesto[r.z]; else yo.puesto[r.z] = r.id; repinta(); });
  for (const f of ['obj', 'hab']) click(`[data-${f}]`, b => { yo[f] = yo[f] === b.dataset[f] ? null : b.dataset[f]; repinta(); });
  click('#retocar', () => editor(yo.look, l => { yo.look = l; guardar(); ir('armario'); }, () => ir('armario')));
}
