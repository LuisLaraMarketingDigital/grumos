// Salas por internet, para móviles que no comparten servidor (por ejemplo, el iPhone con la app instalada desde Safari).
// Los móviles se presentan a través del servidor público y gratuito de PeerJS y luego hablan directamente entre sí.
// Quien abre la sala guarda la lista de mensajes y la reparte.
const LETRAS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // sin las que se confunden
const OPC = window.GRUMOS_PEER || undefined, idSala = c => 'grumos-sala-' + c.toLowerCase();
const puedeInternet = () => typeof Peer !== 'undefined' && !!window.RTCPeerConnection && window.top === window;
const mensajeSano = m => m && typeof m === 'object' && !Array.isArray(m) && JSON.stringify(m).length < 6000;

function abrirInternet() {
  aviso('Abriendo la sala…');
  const cod = Array.from({ length: 5 }, () => LETRAS[Math.floor(Math.random() * LETRAS.length)]).join(''), peer = new Peer(idSala(cod), OPC), con = new Set(); let abierta = false;
  const t = { red: 1, sala: cod, log: [], mios: new Set([yo.id]), host: true, gen: 0 };
  const reparte = desde => { for (const c of con) if (c.open) try { c.send({ desde, msgs: t.log.slice(desde) }); } catch { } };
  const mete = m => { if (!mensajeSano(m) || t.log.length > 5000) return; t.log.push(m); reparte(t.log.length - 1); if (T === t) pintar(); };
  t.p2p = { manda: mete, cierra() { reparte(t.log.length); for (const c of con) try { c.send({ fin: 1 }); } catch { } setTimeout(() => peer.destroy(), 300); } };
  peer.on('open', () => { if (abierta) return; abierta = true; if (T) return peer.destroy(); T = t; pantalla(true); mete({ k: 'join', v: REGLAS, c: mio() }); });
  peer.on('connection', c => {
    if (con.size >= 12) return c.close();
    c.on('open', () => con.add(c)); c.on('close', () => con.delete(c)); c.on('error', () => con.delete(c));
    c.on('data', d => { if (!d || typeof d !== 'object') return; con.add(c); if (Number.isInteger(d.n)) c.send({ desde: Math.max(0, d.n), msgs: t.log.slice(Math.max(0, d.n)) }); else if (d.m && !['start', 'go', 'skip', 'reset'].includes(d.m.k)) mete(d.m); });
  });
  peer.on('disconnected', () => { if (!peer.destroyed) setTimeout(() => { try { peer.reconnect(); } catch { } }, 1500); }); // la sala sigue; solo afecta a quien entre nuevo
  peer.on('error', e => { if (abierta) return; peer.destroy(); aviso(e.type === 'unavailable-id' ? 'Ese código estaba cogido. Prueba otra vez.' : 'No he podido abrir la sala. ¿Tienes internet?'); });
}

function entrarInternet() {
  abrir('<h2>Entrar con un código</h2><label for="cs">Las cinco letras de la sala</label><input id="cs" class="grande" maxlength="5" autocapitalize="characters" autocomplete="off" autocorrect="off" spellcheck="false"><button class="main" id="si">Entrar</button><button data-x>Cancelar</button>');
  $('#cs').focus();
  $('#si').onclick = () => { const c = $('#cs').value.trim().toUpperCase(); if (!/^[A-Z0-9]{5}$/.test(c)) return aviso('Son cinco letras o números'); cerrar(); unirse(c); };
}
function unirse(cod) {
  aviso('Buscando la sala…');
  const peer = new Peer(undefined, OPC), t = { red: 1, sala: cod, log: [], mios: new Set([yo.id]), host: false, gen: 0 }, cola = []; let c = null, dentro = false, cerrado = false, intentos = 0;
  const vacia = () => { while (c?.open && cola.length) c.send({ m: cola.shift() }); };
  const cae = msg => { if (cerrado) return; cerrado = true; clearTimeout(limite); peer.destroy(); if (T === t) { t.p2p = null; salirTorneo(); } aviso(msg); };
  const limite = setTimeout(() => { if (!dentro) cae('No encuentro esa sala. Revisa el código y que quien la abrió no haya cerrado el juego.'); }, 15000);
  t.p2p = { manda(m) { cola.push(m); vacia(); }, cierra() { cerrado = true; clearTimeout(limite); setTimeout(() => peer.destroy(), 200); } };
  const reintenta = () => { if (cerrado || !dentro) return; if (++intentos > 15) return cae('Se ha perdido la conexión con la sala'); if (intentos === 1) aviso('Se ha cortado. Reconectando…'); setTimeout(conecta, 1500); };
  function conecta() {
    if (cerrado) return;
    if (peer.disconnected && !peer.destroyed) try { peer.reconnect(); } catch { }
    const mia = c = peer.connect(idSala(cod), { reliable: true, serialization: 'json' });
    if (!mia) return reintenta();
    let vivo = setTimeout(() => { if (!mia.open) { mia.close(); if (c === mia) reintenta(); } }, 7000);
    mia.on('open', () => {
      clearTimeout(vivo); intentos = 0; mia.send({ n: t.log.length });
      if (!dentro) { if (T) return cae('Ya estás en otra partida'); dentro = true; clearTimeout(limite); T = t; pantalla(true); t.p2p.manda({ k: 'join', v: REGLAS, c: mio() }); pintar(); }
      vacia();
    });
    mia.on('data', d => {
      if (!d || typeof d !== 'object') return;
      if (d.fin) return cae('Quien organizaba ha cerrado la sala');
      if (!Array.isArray(d.msgs) || !Number.isInteger(d.desde)) return;
      if (d.desde > t.log.length) return mia.send({ n: t.log.length }); // se ha perdido algo: lo pide
      const nuevos = d.msgs.slice(t.log.length - d.desde).filter(mensajeSano);
      if (nuevos.length) { t.log.push(...nuevos); if (T === t) pintar(); }
    });
    mia.on('close', () => { clearTimeout(vivo); if (c === mia) reintenta(); });
  }
  peer.on('open', () => { if (!dentro) conecta(); });
  peer.on('error', e => { if (dentro) return; if (e.type === 'peer-unavailable') cae('Esa sala no existe o ya se ha cerrado'); else if (e.type !== 'webrtc') cae('No he podido conectar. ¿Tienes internet?'); });
}
