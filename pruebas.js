// Los nueve minijuegos, tres por habilidad. Cada uno devuelve una promesa con una nota de 0 a 100 (o null si se abandona).
const TXT = {
  saco: ['Golpea el saco', 'Toca la pantalla cuando la aguja pase por la franja amarilla. Tienes 6 golpes.'],
  barra: ['Aguanta la barra', 'Mantén pulsado para subir y suelta para bajar. No salgas de la zona amarilla.'],
  tambor: ['Aporrea el tambor', 'Toca a la izquierda o a la derecha justo cuando la bola llegue a la línea.'],
  serie: ['Repite la serie', 'Mira qué fichas se encienden y tócalas en el mismo orden. Un fallo y se acaba.'],
  intruso: ['Busca al intruso', 'Todos son iguales menos uno. Encuéntralo antes de que se acabe el tiempo.'],
  cuentas: ['Cuentas del tendero', 'Elige el resultado correcto. Cuanto antes, mejor nota.'],
  rayos: ['Caza rayos', 'Toca los rayos antes de que desaparezcan. No toques los cactus.'],
  carrera: ['Corre que te pillo', 'Toca para saltar lo que venga. Cada tropezón resta.'],
  cesta: ['Llueve merienda', 'Arrastra la cesta para recoger la fruta. Las piedras, ni tocarlas.']
};
const statDe = j => PRUEBAS.find(k => JUEGOS[k].includes(j));
const espera = ms => new Promise(r => setTimeout(r, ms));
let audio = null;
function vibra(ms) { if (typeof yo !== 'undefined' && yo?.vibra !== false) try { navigator.vibrate?.(ms); } catch { } }
function pita(f, d = .09, tipo = 'triangle') {
  if (!sonido()) return;
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)(); audio.resume();
    const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime;
    o.type = tipo; o.frequency.value = f; g.gain.setValueAtTime(.14, t); g.gain.exponentialRampToValueAtTime(.001, t + d);
    o.connect(g).connect(audio.destination); o.start(t); o.stop(t + d);
  } catch { }
}

// dif: dificultad de 1 a 10
function jugar(juego, c, semilla, { salir = true, titulo = '', dif = 3, meta = 0 } = {}) {
  const st = document.getElementById('stage'), tipo = statDe(juego);
  return new Promise(res => {
    let vivo = true;
    const fin = v => { if (!vivo) return; vivo = false; st.hidden = true; st.innerHTML = ''; window.cerrarPrueba = null; res(v); };
    const sigue = () => vivo;
    window.cerrarPrueba = salir ? () => fin(null) : () => { };
    st.className = tipo; st.hidden = false;
    st.innerHTML = `<header><span id="hud">${titulo || TXT[juego][0]}</span>${salir ? '<button id="fuera">Salir</button>' : ''}</header>
      <div class="mid" id="mid"><div style="width:min(46vw,200px)">${bicho(c, 'feliz', true)}</div><h1>${TXT[juego][0]}</h1><p style="max-width:34ch">${TXT[juego][1]}${meta ? ` Necesitas ${meta} de 100 para superarlo.` : ''}</p><button class="main" id="ya" style="color:var(--ink)">Empezar</button></div>`;
    if (salir) st.querySelector('#fuera').onclick = () => fin(null);
    st.querySelector('#ya').onclick = async () => {
      const mid = st.querySelector('#mid'), hud = st.querySelector('#hud'), rnd = azar(semilla);
      for (const n of [3, 2, 1]) { if (!vivo) return; mid.innerHTML = `<div class="big">${n}</div>`; pita(440); await espera(550); }
      if (!vivo) return;
      pita(880, .2);
      const raw = await ({ saco, barra, tambor, serie, intruso, cuentas, rayos, carrera, cesta })[juego](mid, hud, rnd, c, sigue, dif);
      if (!vivo) return;
      hud.textContent = NOMBRE[tipo];
      mid.className = 'mid'; mid.onpointerdown = mid.onpointerup = mid.onpointermove = mid.onpointercancel = null; mid.estado = null;
      mid.innerHTML = `<p>Tu resultado</p><div class="big" id="raw">${raw}</div><p>${meta ? raw >= meta ? '¡Nivel superado!' : `Te faltan ${meta - raw} para superarlo` : 'de 100'}</p><button class="main" id="ok" style="color:var(--ink)">Seguir</button>`;
      pita(raw >= 60 ? 1040 : 330, .3);
      mid.querySelector('#ok').onclick = () => fin(raw);
    };
  });
}

function saco(mid, hud, rnd, c, sigue, dif) {
  return new Promise(res => {
    mid.classList.add('tap');
    mid.innerHTML = `<div class="pega"><div id="yo">${bicho(c, 'esfuerzo')}</div><svg class="saco" viewBox="0 0 120 220" aria-hidden="true"><path d="M60 0V34" stroke="#fff" stroke-width="6"/><rect x="22" y="32" width="76" height="160" rx="26" fill="#6e1b2e"/><path d="M76 32H72C86 40 88 180 70 192H76C90 190 98 180 98 166V58C98 44 90 34 76 32Z" fill="#4a0e1c"/><path d="M22 70H98M22 154H98" stroke="#fff" stroke-width="6"/></svg></div>
      <div class="medidor"><div class="z"></div><div class="n"></div></div><h2 id="msg">¡Dale!</h2>`;
    const aguja = mid.querySelector('.n'), zona = mid.querySelector('.z'), msg = mid.querySelector('#msg'), bolsa = mid.querySelector('.saco'), yo = mid.querySelector('#yo');
    let golpe = 0, suma = 0, centro, vel, t0, pos = 0, pausa = false;
    const prepara = () => { centro = .22 + rnd() * .56; vel = 1.5 + dif * .22 + golpe * .28; t0 = performance.now(); zona.style.left = (centro * 100 - 13) + '%'; hud.textContent = `Golpe ${golpe + 1} de 6`; pausa = false; };
    const cuadro = t => {
      if (!sigue()) return;
      if (!pausa) { pos = .5 - .5 * Math.cos((t - t0) / 1000 * vel); aguja.style.left = pos * 100 + '%'; }
      if (golpe < 6) requestAnimationFrame(cuadro);
    };
    mid.onpointerdown = async () => {
      if (pausa || golpe >= 6) return;
      pausa = true;
      const d = Math.abs(pos - centro), p = d < .042 ? 100 : Math.max(0, Math.round(92 - d * 260));
      suma += p; golpe++;
      msg.textContent = p === 100 ? '¡Perfecto!' : p > 60 ? 'Buen golpe' : p > 20 ? 'Flojo' : 'Al aire';
      pita(p > 60 ? 160 : 90, .16, 'square');
      bolsa.style.transform = `rotate(${-p / 5}deg)`; yo.style.transform = 'translateX(18px)';
      await espera(520);
      if (!sigue()) return;
      bolsa.style.transform = yo.style.transform = '';
      if (golpe < 6) prepara(); else { mid.onpointerdown = null; res(Math.round(suma / 6)); }
    };
    prepara(); requestAnimationFrame(cuadro);
  });
}

async function serie(mid, hud, rnd, c, sigue, dif) {
  const fig = [['#ff8a70', '<circle cx="50" cy="50" r="38"/>', 330], ['#ffd21f', '<path d="M50 10L92 86H8Z"/>', 415], ['#4fd6a5', '<rect x="14" y="14" width="72" height="72" rx="8"/>', 494], ['#ff9fd0', '<path d="M50 6L62 38L96 38L69 58L79 92L50 72L21 92L31 58L4 38L38 38Z"/>', 622]];
  mid.innerHTML = `<h2 id="msg">Mira</h2><div class="pads">${fig.map((f, i) => `<button data-i="${i}" aria-label="Ficha ${i + 1}" style="--k:${f[0]}"><svg viewBox="0 0 100 100">${f[1]}</svg></button>`).join('')}</div>`;
  const b = [...mid.querySelectorAll('.pads button')], msg = mid.querySelector('#msg');
  const luz = async (i, ms) => { b[i].classList.add('on'); pita(fig[i][2], .2); await espera(ms); b[i].classList.remove('on'); };
  const lista = [], notas = [8, 30, 48, 64, 79, 91, 100];
  const mete = () => { let n; do n = Math.floor(rnd() * 4); while (lista.length > 1 && n === lista.at(-1) && n === lista.at(-2)); lista.push(n); };
  for (let i = 0; i < 1 + Math.floor((dif - 1) * .34); i++) mete();
  for (let ronda = 0; ronda < 6; ronda++) {
    mete(); hud.textContent = `Serie de ${lista.length}`; msg.textContent = 'Mira';
    await espera(650);
    for (const i of lista) { if (!sigue()) return 0; await luz(i, Math.max(230, 430 - ronda * 35)); await espera(130); }
    msg.textContent = 'Te toca';
    const bien = await new Promise(res => {
      let n = 0;
      b.forEach((x, i) => x.onpointerdown = () => {
        luz(i, 140);
        if (i !== lista[n]) { b.forEach(y => y.onpointerdown = null); pita(110, .35, 'square'); res(false); }
        else if (++n === lista.length) { b.forEach(y => y.onpointerdown = null); res(true); }
      });
    });
    if (!sigue()) return 0;
    msg.textContent = bien ? '¡Bien!' : 'Fallaste'; await espera(500);
    if (!bien) return notas[ronda];
  }
  return 100;
}

async function rayos(mid, hud, rnd, c, sigue, dif) {
  mid.innerHTML = '<div class="campo"></div>';
  const campo = mid.firstChild, total = 20;
  let bien = 0, buenos = 0, malos = 0;
  for (let i = 0; i < total; i++) {
    if (!sigue()) return 0;
    const cactus = i > 2 && rnd() < .27, vida = 1300 - dif * 46 - i * 22, x = rnd(), y = rnd();
    if (!cactus) buenos++;
    hud.textContent = `Quedan ${total - i}`;
    const b = document.createElement('button');
    b.dataset.t = cactus ? 'cactus' : 'rayo'; b.setAttribute('aria-label', cactus ? 'Cactus' : 'Rayo');
    b.style.left = `calc(48px + (100% - 96px)*${x})`; b.style.top = `calc(48px + (100% - 96px)*${y})`;
    b.innerHTML = cactus
      ? '<svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="39" fill="#6e1b2e"/><path d="M34 66V18C34 10 46 10 46 18V66ZM34 46H26C20 46 18 42 18 36V30H25V38H34ZM46 40H55V28H62V38C62 44 60 47 54 47H46Z" fill="#8fe39a"/></svg>'
      : '<svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="39" fill="#ffe14a"/><path d="M45 12L22 44H37L33 68L58 35H42Z" fill="#2a0f1c"/></svg>';
    const t0 = performance.now();
    campo.append(b);
    await new Promise(res => {
      const t = setTimeout(res, vida);
      b.onpointerdown = () => {
        clearTimeout(t);
        if (cactus) { malos++; pita(100, .25, 'square'); } else { bien += .65 + .35 * Math.max(0, 1 - (performance.now() - t0 - 250) / (vida - 250)); pita(700 + i * 20, .07); }
        res();
      };
    });
    b.remove(); await espera(110);
  }
  return Math.round(entre(100 * Math.min(1, bien / buenos * 1.12) - malos * 12, 0, 100));
}

/* ---------- piezas comunes ---------- */
// Llama a f(dt) en cada fotograma hasta que devuelva una nota
const bucle = (sigue, f) => new Promise(res => {
  let antes = performance.now();
  const paso = t => {
    if (!sigue()) return;
    const dt = Math.min(.05, Math.max(0, (t - antes) / 1000)); antes = t;
    const r = f(dt);
    if (r === undefined) requestAnimationFrame(paso); else res(Math.round(entre(r, 0, 100)));
  };
  requestAnimationFrame(paso);
});
// Botones de respuesta con cuenta atrás. Devuelve { i, resto }: la elegida y la parte de tiempo que quedaba
const elegir = (mid, sigue, segundos) => new Promise(res => {
  const barra = mid.querySelector('.reloj i'), t0 = performance.now(); let listo = false;
  const fin = (i, resto) => { if (listo) return; listo = true; res({ i, resto }); };
  mid.querySelectorAll('[data-i]').forEach(b => b.onpointerdown = () => fin(+b.dataset.i, 1 - (performance.now() - t0) / 1000 / segundos));
  const paso = () => {
    if (listo || !sigue()) return;
    const r = 1 - (performance.now() - t0) / 1000 / segundos;
    if (r <= 0) return fin(-1, 0);
    barra.style.width = r * 100 + '%'; requestAnimationFrame(paso);
  };
  paso();
});

/* ---------- fuerza ---------- */
function barra(mid, hud, rnd, c, sigue, dif) {
  mid.classList.add('tap');
  const total = 16, alto = .19 - dif * .007, w1 = .75 + dif * .05, w2 = w1 * 1.7, f1 = rnd() * 6, f2 = rnd() * 6;
  mid.innerHTML = `<div class="pesas"><div class="forzudo"><svg class="halt" viewBox="0 0 200 50" aria-hidden="true"><path d="M10 25H190" stroke="#fff" stroke-width="7"/><path d="M14 4H30V46H14ZM170 4H186V46H170Z" fill="#6e1b2e"/><path d="M32 10H42V40H32ZM158 10H168V40H158Z" fill="#2a0f1c"/></svg>${bicho(c, 'esfuerzo')}</div><div class="columna"><div class="z"></div><div class="n"></div></div></div>`;
  const z = mid.querySelector('.z'), n = mid.querySelector('.n'), halt = mid.querySelector('.halt'), e = mid.estado = { pos: .3, centro: .5, sube: false };
  let vel = 0, t = 0, dentro = 0, cuenta = 0;
  mid.onpointerdown = () => { e.sube = true; }; mid.onpointerup = mid.onpointercancel = () => { e.sube = false; };
  z.style.height = alto * 200 + '%';
  return bucle(sigue, dt => {
    t += dt;
    vel += (e.sube ? 2.3 : -2.1) * dt; vel *= 1 - 1.6 * dt; e.pos += vel * dt;
    if (e.pos < 0) { e.pos = 0; vel = 0; } if (e.pos > 1) { e.pos = 1; vel = 0; }
    e.centro = .5 + .2 * Math.sin(t * w1 + f1) + .12 * Math.sin(t * w2 + f2);
    const ok = Math.abs(e.pos - e.centro) < alto;
    if (t > 1.5) { cuenta += dt; if (ok) dentro += dt; } // el arranque no cuenta
    z.style.bottom = (e.centro - alto) * 100 + '%'; n.style.bottom = e.pos * 100 + '%'; n.className = ok ? 'n ok' : 'n';
    halt.style.transform = `translateY(${-e.pos * 60}%) rotate(${ok ? 0 : Math.sin(t * 30) * 3}deg)`;
    hud.textContent = `Quedan ${Math.max(0, Math.ceil(total - t))} s`;
    if (t >= total) return dentro / cuenta * 108;
  });
}

function tambor(mid, hud, rnd, c, sigue, dif) {
  mid.classList.add('tap');
  const n = 26, hueco = .78 - dif * .04, cae = 1.6 - dif * .08, fino = 1.1 - dif * .055, notas = []; let cu = 1.2;
  for (let i = 0; i < n; i++) { notas.push({ t: cu, l: rnd() < .5 ? 0 : 1, v: null }); cu += hueco * (rnd() < .22 ? .5 + .1 : 1); }
  mid.innerHTML = `<div class="campo tamb"><div class="carril"></div><div class="carril"></div><div class="raya"></div>${notas.map(x => `<i class="bola l${x.l}"></i>`).join('')}<h2 id="msg"></h2></div>`;
  const bolas = [...mid.querySelectorAll('.bola')], msg = mid.querySelector('#msg'), campo = mid.firstChild, e = mid.estado = { t: 0, notas };
  const toca = l => {
    campo.children[l].classList.remove('luz'); void campo.offsetWidth; campo.children[l].classList.add('luz');
    let m = null; for (const x of notas) if (x.v === null && x.l === l && Math.abs(x.t - e.t) < .24 && (!m || Math.abs(x.t - e.t) < Math.abs(m.t - e.t))) m = x;
    if (!m) { fallos++; return pita(90, .08, 'square'); }
    const d = Math.abs(m.t - e.t); m.v = d < .075 * fino ? 1 : d < .14 * fino ? .7 : .3; msg.textContent = m.v === 1 ? '¡Clavado!' : m.v > .5 ? 'Bien' : 'Por los pelos'; pita(l ? 220 : 165, .12);
  };
  let fallos = 0;
  mid.onpointerdown = ev => { const r = mid.getBoundingClientRect(); toca(ev.clientX - r.left < r.width / 2 ? 0 : 1); };
  mid.estado.toca = toca;
  return bucle(sigue, dt => {
    e.t += dt; let quedan = 0;
    notas.forEach((x, i) => {
      if (x.v === null && e.t - x.t > .24) { x.v = 0; msg.textContent = 'Se escapó'; }
      if (x.v === null) quedan++;
      const p = 1 - (x.t - e.t) / cae, ver = x.v === null && p > 0; bolas[i].style.display = ver ? 'block' : 'none'; if (ver) bolas[i].style.top = p * 80 + '%';
    });
    hud.textContent = `Quedan ${quedan}`;
    if (e.t > notas.at(-1).t + .5) return notas.reduce((a, x) => a + x.v, 0) / n * 104 - fallos * 2;
  });
}

/* ---------- inteligencia ---------- */
async function intruso(mid, hud, rnd, c, sigue, dif) {
  const rondas = 7, facil = ['piel', 'cpelo', 'pelo', 'ore', 'cab'], fino = ['ojo', 'boca', 'nar', 'ceja', 'cojo', 'marca']; let suma = 0;
  for (let i = 0; i < rondas; i++) {
    const lado = i + dif > 9 ? 4 : 3, bolsa = i * 1.3 + dif < 6 ? facil : fino, k = bolsa[Math.floor(rnd() * bolsa.length)], base = lookAzar(rnd);
    Object.assign(base, { pelo: [1, 3, 7][Math.floor(rnd() * 3)], barba: 0, extra: 0, tojo: 6, aojo: 5 }); if (k === 'cojo') base.ojo = 1;
    const num = cuantos(k), otro = { ...base, [k]: k === 'pelo' ? [1, 3, 7].find(x => x !== base.pelo) : k === 'cojo' ? (base.cojo + 2 + Math.floor(rnd() * 2)) % num : (base[k] + 1 + Math.floor(rnd() * (num - 1))) % num };
    const cual = Math.floor(rnd() * lado * lado), seg = 9 - dif * .4;
    hud.textContent = `Ronda ${i + 1} de ${rondas}`;
    mid.innerHTML = `<div class="reloj"><i></i></div><div class="corro" style="--n:${lado}">${Array.from({ length: lado * lado }, (_, j) => `<button data-i="${j}" aria-label="Cara ${j + 1}">${bicho({ look: j === cual ? otro : base }, 'normal', false, true)}</button>`).join('')}</div>`;
    mid.estado = { cual };
    const r = await elegir(mid, sigue, seg); if (!sigue()) return 0;
    const bien = r.i === cual; if (bien) suma += .65 + .35 * Math.min(1, r.resto * 1.5);
    mid.querySelector(`[data-i="${cual}"]`).classList.add('bien'); if (!bien && r.i >= 0) mid.querySelector(`[data-i="${r.i}"]`).classList.add('mal');
    pita(bien ? 780 : 110, .15, bien ? 'triangle' : 'square'); await espera(bien ? 450 : 1000);
  }
  return Math.round(suma / rondas * 100);
}

async function cuentas(mid, hud, rnd, c, sigue, dif) {
  const total = 10, n = (a, b) => a + Math.floor(rnd() * (b - a + 1)); let suma = 0;
  for (let i = 0; i < total; i++) {
    const g = dif + i * .4, tipo = g < 3 ? n(0, 1) : g < 7 ? n(0, 2) : n(1, 3); let a, b, txt, v;
    if (tipo === 0) { a = n(3, 9 + g * 4); b = n(3, 9 + g * 4); txt = `${a} + ${b}`; v = a + b; }
    else if (tipo === 1) { a = n(9, 18 + g * 5); b = n(2, a - 1); txt = `${a} − ${b}`; v = a - b; }
    else if (tipo === 2) { a = n(2, 5 + Math.round(g / 2)); b = n(2, 9); txt = `${a} × ${b}`; v = a * b; }
    else { a = n(2, 9); b = n(2, 9); const d = n(3, 20); txt = `${a} × ${b} + ${d}`; v = a * b + d; }
    const ops = [v]; while (ops.length < 4) { const x = v + (rnd() < .5 ? -1 : 1) * [1, 2, 3, 10, n(1, 6)][n(0, 4)]; if (x >= 0 && !ops.includes(x)) ops.push(x); }
    for (let j = 3; j; j--) { const m = n(0, j);[ops[j], ops[m]] = [ops[m], ops[j]]; }
    const cual = ops.indexOf(v), seg = 9.5 - dif * .52;
    hud.textContent = `Cuenta ${i + 1} de ${total}`;
    mid.innerHTML = `<div class="reloj"><i></i></div><div class="big cuenta">${txt}</div><div class="opc">${ops.map((x, j) => `<button data-i="${j}">${x}</button>`).join('')}</div>`;
    mid.estado = { cual };
    const r = await elegir(mid, sigue, seg); if (!sigue()) return 0;
    const bien = r.i === cual; if (bien) suma += .65 + .35 * Math.min(1, r.resto * 1.5);
    mid.querySelector(`[data-i="${cual}"]`).classList.add('bien'); if (!bien && r.i >= 0) mid.querySelector(`[data-i="${r.i}"]`).classList.add('mal');
    pita(bien ? 780 : 110, .12, bien ? 'triangle' : 'square'); await espera(bien ? 260 : 900);
  }
  return Math.round(suma / total * 100);
}

/* ---------- velocidad ----------
   Las medidas van en un campo de 360 de ancho, para que sea igual de difícil en cualquier pantalla. */
function carrera(mid, hud, rnd, c, sigue, dif) {
  mid.classList.add('tap');
  const cosas = ['<path d="M14 60V20C14 8 30 8 30 20V60ZM14 42H6V28H-2V50H14ZM30 36H38V22H46V44H30Z" fill="#8fe39a"/>', '<path d="M0 60L8 34L24 26L40 36L46 60Z" fill="#c9d0d8"/><path d="M24 26L40 36L46 60H30Z" fill="#97a1ad"/>', '<path d="M4 24H40L36 60H8Z" fill="#ffc72e"/><path d="M0 18H44V26H0Z" fill="#dc9d00"/>'];
  const total = 15, v0 = 185 + dif * 11, obst = []; let x = 520;
  for (let i = 0; i < total; i++) { obst.push({ x, k: Math.floor(rnd() * 3), pasado: false, dado: false }); x += (v0 + i * 5) * (1.3 - dif * .025 + rnd() * .7); }
  mid.innerHTML = `<div class="campo pista"><div class="monte"></div><div class="suelo"></div><div class="corre">${bicho(c, 'esfuerzo')}</div>${obst.map(o => `<svg class="ob" viewBox="-4 0 54 60">${cosas[o.k]}</svg>`).join('')}</div>`;
  const campo = mid.firstChild, yoE = campo.querySelector('.corre'), obs = [...campo.querySelectorAll('.ob')], suelo = campo.querySelector('.suelo'), monte = campo.querySelector('.monte');
  const e = mid.estado = { y: 0, vy: 0, obst, d: 0 }; let malos = 0, susto = 0, i = 0, t = 0;
  e.salta = () => { if (e.y <= 0) { e.vy = 620; pita(420, .08); } };
  mid.onpointerdown = e.salta;
  return bucle(sigue, dt => {
    t += dt; const v = v0 + i * 5; e.v = v; e.d += v * dt; e.vy -= 1750 * dt; e.y = Math.max(0, e.y + e.vy * dt); if (e.y === 0 && e.vy < 0) e.vy = 0;
    const esc = campo.clientWidth / 360; susto -= dt;
    yoE.style.transform = `translate(${40 * esc}px,${-e.y * esc}px) rotate(${e.y ? -8 : Math.sin(t * 18) * 4}deg)`; yoE.style.opacity = susto > 0 && Math.floor(susto * 12) % 2 ? .35 : 1;
    suelo.style.backgroundPositionX = monte.style.backgroundPositionX = -e.d * esc + 'px'; monte.style.backgroundPositionX = -e.d * esc * .2 + 'px';
    obst.forEach((o, j) => {
      const px = o.x - e.d; obs[j].style.transform = `translateX(${px * esc}px)`; obs[j].style.display = px < 400 && px > -60 ? 'block' : 'none';
      if (!o.dado && px < 92 && px > 38 && e.y < 30 + dif * 3.4) { o.dado = true; malos++; susto = .7; pita(100, .2, 'square'); vibra(60); }
      if (!o.pasado && px < 20) { o.pasado = true; i++; }
    });
    hud.textContent = `Quedan ${total - i}`;
    if (i >= total) return Math.pow(1 - malos / total, 1.25) * 100;
  });
}

function cesta(mid, hud, rnd, c, sigue, dif) {
  mid.classList.add('tap');
  const total = 26, cae = 2.3 - dif * .11, hueco = .74 - dif * .025, fr = ['<circle cx="20" cy="22" r="15" fill="#ff5a4a"/><path d="M20 10C20 4 23 2 27 1" stroke="#6b3a1c" stroke-width="3" fill="none"/>', '<path d="M6 10C8 30 22 38 36 32C22 28 14 20 12 8Z" fill="#ffe14a"/>', '<circle cx="14" cy="16" r="7" fill="#b79aff"/><circle cx="26" cy="16" r="7" fill="#b79aff"/><circle cx="20" cy="26" r="7" fill="#b79aff"/>'], piedra = '<path d="M4 30L10 12L26 6L38 18L34 34L12 36Z" fill="#4a515c"/><path d="M26 6L38 18L34 34L24 35Z" fill="#2a2f37"/>';
  let ax = .5; const cosas = Array.from({ length: total }, (_, i) => { ax = entre(ax + (rnd() - .5) * 1.1, .06, .94); if (rnd() < .3) ax = .08 + rnd() * .84; return { t: .5 + i * hueco, x: ax, mala: i > 2 && rnd() < .22 + dif * .014, k: Math.floor(rnd() * 3), hecho: false }; });
  mid.innerHTML = `<div class="campo merienda">${cosas.map(o => `<svg class="cae" viewBox="0 0 40 40">${o.mala ? piedra : fr[o.k]}</svg>`).join('')}<div class="lleva"><svg class="cuenco" viewBox="0 0 100 40"><path d="M2 6H98L84 38H16Z" fill="#c8762b"/><path d="M0 0H100V10H0Z" fill="#8f4f18"/></svg>${bicho(c, 'feliz')}</div></div>`;
  const campo = mid.firstChild, sv = [...campo.querySelectorAll('.cae')], ll = campo.querySelector('.lleva'), e = mid.estado = { x: .5, cosas, t: 0, cae };
  const buenas = cosas.filter(o => !o.mala).length; let bien = 0, malas = 0;
  const mueve = ev => { const r = campo.getBoundingClientRect(); e.x = entre((ev.clientX - r.left) / r.width, .1, .9); };
  mid.onpointerdown = mid.onpointermove = mueve;
  return bucle(sigue, dt => {
    e.t += dt; ll.style.left = e.x * 100 + '%'; let quedan = 0;
    cosas.forEach((o, i) => {
      const p = (e.t - o.t) / cae; if (!o.hecho && p < 1) quedan++;
      if (!o.hecho && p > .78 && p < .9 && Math.abs(o.x - e.x) < .145 - dif * .0045) { o.hecho = true; if (o.mala) { malas++; pita(100, .2, 'square'); vibra(60); } else { bien++; pita(640 + bien * 12, .07); } }
      sv[i].style.display = !o.hecho && p > 0 && p < 1.05 ? 'block' : 'none'; sv[i].style.left = o.x * 100 + '%'; sv[i].style.top = p * 100 + '%';
    });
    hud.textContent = `Quedan ${quedan}`;
    if (e.t > cosas.at(-1).t + cae + .2) return bien / buenas * 104 - malas * 9;
  });
}
