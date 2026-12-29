// Todo el contenido del juego que no es dibujo del personaje: aventura, tienda, casa, misiones, logros y trastos.
const VERSION = '0.4';

/* ---------- aventura ----------
   Patrón de cada rival: terco (gasta el poder en cuanto puede), ciclo (va en orden), copion (te copia), listo (elige lo mejor), loco (al azar) */
const PATRONES = {
  terco: 'Suelta su poder en cuanto tiene energía. Cúbrete a tiempo.', ciclo: 'Va siempre en el mismo orden. Fíjate.',
  copion: 'Hace lo que tú acabas de hacer.', listo: 'Piensa cada asalto y se guarda el ataque final.', loco: 'Ni él sabe lo que va a hacer.'
};
const ZONAS = [
  { n: 'El Huerto', d: 'Huele a tomate y a problemas.', c: ['#7cc94f', '#3f8f3a'], premio: 'zanahoria',
    f: '<path d="M0 150C60 120 130 128 200 146C270 122 340 126 400 148V200H0Z" fill="#3f8f3a"/><g fill="#d9361c"><circle cx="50" cy="150" r="9"/><circle cx="340" cy="146" r="9"/><circle cx="300" cy="160" r="7"/></g><path d="M100 160V110M84 128H116" stroke="#8f6230" stroke-width="8"/>',
    r: [['Pepinillo', 'terco', 'De aquí no me mueve ni la grúa.'], ['Doña Berza', 'ciclo', 'Yo lo hago todo por orden, como mi madre.'], ['Rabanito', 'loco', '¿Qué hago yo aquí? ¿Quién eres?'], ['Los Guisantes', 'copion', 'Somos cinco, pero pegamos como uno.'], ['Calabazón', 'terco', 'Llevo madurando este golpe desde agosto.']] },
  { n: 'La Playa', d: 'Arena en sitios que no esperabas.', c: ['#5cc4d6', '#ffd98a'], premio: 'concha',
    f: '<path d="M0 120H400V156H0Z" fill="#2f8fb8"/><path d="M0 156C100 144 300 144 400 156V200H0Z" fill="#ffd98a"/><path d="M320 150V96" stroke="#fff" stroke-width="5"/><path d="M276 104C286 70 354 70 364 104Z" fill="#d9361c"/><path d="M306 104C308 78 332 78 334 104Z" fill="#fff"/>',
    r: [['Medusilla', 'ciclo', 'Floto, floto, pico. Floto, floto, pico.'], ['Cangrejo Paco', 'terco', 'Yo solo sé ir de lado.'], ['Crema Cincuenta', 'copion', 'Lo que tú digas, que hace calor.'], ['Señor Gaviota', 'loco', '¿Ese bocadillo es tuyo? Ya no.'], ['La Ola', 'listo', 'Vuelvo siempre. Y vuelvo sabiendo.']] },
  { n: 'La Fábrica', d: 'Nadie recuerda qué se fabrica.', c: ['#8f97a3', '#4a515c'], premio: 'soldador',
    f: '<path d="M0 90H70V60H92V90H150V40H174V90H260V70H284V90H400V200H0Z" fill="#5d6572"/><g fill="#ffe14a"><path d="M20 110H44V128H20ZM100 110H124V128H100ZM300 110H324V128H300ZM350 110H374V128H350Z"/></g><path d="M0 168H400V200H0Z" fill="#3b414a"/>',
    r: [['Tuerquita', 'ciclo', 'Uno, dos, tres. Uno, dos, tres.'], ['Turno de Noche', 'terco', 'Me quedan seis horas de darte.'], ['La Grapadora', 'listo', 'Tomo nota. Y la grapo.'], ['Don Fallo', 'loco', 'Error 404: golpe no encontrado.'], ['El Encargado', 'listo', 'Esto se hace así de toda la vida.']] },
  { n: 'La Nevera', d: 'El tupper del fondo tiene vida.', c: ['#bfe6f5', '#6fa8d6'], premio: 'carambano',
    f: '<path d="M0 0H400V26L370 60L350 26L310 80L286 26L240 50L210 26L160 70L130 26L80 56L50 26L20 66L0 26Z" fill="#fff"/><path d="M0 160C100 146 300 146 400 160V200H0Z" fill="#fff"/><path d="M40 120H96V158H40Z" fill="#8fe39a"/><path d="M34 112H102V124H34Z" fill="#2450e0"/>',
    r: [['Yogur Caducado', 'loco', 'Estoy perfectamente. Mejor que nunca.'], ['Medio Limón', 'terco', 'Llevo aquí desde marzo. Estoy amargado.'], ['El Tupper', 'copion', 'No me abras. Lo digo por ti.'], ['Pingüi', 'listo', 'Yo aquí estoy en mi salsa. En la de tomate.'], ['Madre Escarcha', 'listo', 'Cierra la puerta, que se va el frío.']] },
  { n: 'La Luna', d: 'Aquí se cae despacio, pero se cae.', c: ['#24306e', '#141a40'], premio: 'estrellas',
    f: '<g fill="#fff"><circle cx="40" cy="30" r="2"/><circle cx="120" cy="60" r="3"/><circle cx="220" cy="24" r="2"/><circle cx="180" cy="90" r="2"/><circle cx="270" cy="70" r="2"/></g><circle cx="330" cy="54" r="30" fill="#5cc4d6"/><path d="M308 40C320 34 330 44 344 38C352 50 336 60 322 58Z" fill="#7cc94f"/><path d="M0 156C100 140 300 140 400 156V200H0Z" fill="#c9d0d8"/><ellipse cx="90" cy="172" rx="30" ry="7" fill="#97a1ad"/><ellipse cx="300" cy="180" rx="40" ry="8" fill="#97a1ad"/>',
    r: [['Cráter', 'terco', 'Me hice así de un golpe. Como el tuyo.'], ['Satélite', 'ciclo', 'Doy vueltas. Es lo mío.'], ['Eco', 'copion', '¿Hay alguien? ¿Hay alguien?'], ['Agujero Ne', 'listo', 'Me comí mi propio apelli.'], ['El Gran Grumo', 'listo', 'Yo fui un bulto en una bechamel. Ahora mírame.']] }
];
const RIVALES = ZONAS.flatMap((z, i) => z.r.map((r, j) => ({ i: i * 5 + j, zona: i, n: r[0], pat: r[1], frase: r[2], jefe: j === 4 })));
const PODER_RIVAL = ['bro', 'est', 'bra', 'bro', 'ped', 'cha', 'ped', 'bra', 'est', 'cha', 'ped', 'est', 'esc', 'bra', 'est', 'bro', 'cha', 'bro', 'esc', 'esc', 'ped', 'est', 'cha', 'esc', 'bra'];
const vidaRival = r => Math.round(vidaDe(rivalAventura(r)) * (r.jefe ? JEFE : NORMAL + r.i * .008)), NORMAL = .72, JEFE = .66;
function rivalAventura(r) {
  const rnd = azar('aventura' + r.i), base = 7 + r.i * 3.4, look = lookAzar(rnd), fav = PRUEBAS[Math.floor(rnd() * 3)], stats = {}, puesto = {};
  for (const k of PRUEBAS) stats[k] = Math.round(entre(base + (k === fav ? 8 : -2) + rnd() * 5 + (r.jefe ? 1 : 0), 3, 97));
  if (r.jefe) { const p = ropa(ZONAS[r.zona].premio); puesto[p.z] = p.id; }
  return { ...limpiar({ id: 'bot' + r.i, nombre: r.n, look, stats, puesto, obj: r.jefe ? ['bocata', 'platano', 'escudo', 'espejo', 'cafe'][r.zona] : null, hab: r.jefe ? ['piel', 'vampiro', 'ojo', 'calma', 'furia'][r.zona] : null, pod: { t: PODER_RIVAL[r.i], n: 1 + Math.floor(r.i / 2.8), a: teme(teme(PODER_RIVAL[r.i])[0])[0] } }), fav };
}

/* ---------- la Torre del Eco: pisos sin fin ---------- */
const MOTES = ['el Tranquilo', 'de la Esquina', 'Segundo', 'el Mojado', 'sin Prisa', 'Nocturno', 'el Primo', 'de Alquiler', 'el Puntual', 'en Oferta', 'con Tos', 'el Verdadero'];
const TORRE = { n: 'La Torre del Eco', c: ['#5b3a8c', '#2f1d52'], f: '<path d="M110 200V60H150V40H250V60H290V200Z" fill="#2f1d52"/><path d="M100 60H300V76H100ZM140 30H164V44H140ZM188 30H212V44H188ZM236 30H260V44H236Z" fill="#432a70"/><path d="M184 200V160C184 138 216 138 216 160V200Z" fill="#ffc72e"/><path d="M140 96H156V120H140ZM244 96H260V120H244ZM192 84H208V108H192Z" fill="#ffe14a"/><path d="M0 184C80 170 120 176 110 200H0ZM400 184C320 170 280 176 290 200H400Z" fill="#24153f"/>' };
function inquilino(piso, semilla) {
  const rnd = azar('torre' + semilla + piso), base = 10 + piso * 4.2, stats = {}, puesto = {}, tira = l => l[Math.floor(rnd() * l.length)];
  for (const k of PRUEBAS) stats[k] = Math.round(entre(base + (rnd() - .5) * 14, 5, 99));
  for (const z of ['cabeza', 'cara', 'cuerpo']) if (rnd() < .5) puesto[z] = tira(ROPA.filter(r => r.z === z && !r.t && r.a === undefined)).id;
  const c = limpiar({ id: 'bot' + piso, nombre: tira(['Paco', 'Lola', 'Fermín', 'Chus', 'Manolo', 'Puri', 'Dani', 'Nieves']), look: lookAzar(rnd), stats, puesto, obj: piso > 3 && rnd() < .6 ? tira(Object.keys(OBJETOS)) : null, hab: piso > 6 && rnd() < .7 ? tira(Object.keys(HABILIDADES)) : null, pod: { t: tira(TIPOS), n: 1 + Math.floor(piso / 2), a: tira(TIPOS) } });
  return { ...c, mote: tira(MOTES), pat: tira(Object.keys(PATRONES)), fav: mejorStat(c), vida: Math.round(vidaDe(c) * Math.min(1.15, .62 + piso * .025)) };
}

/* ---------- comida ---------- */
const COMIDAS = {
  pure: { n: 'Puré de la casa', d: 'Llena, pero no emociona.', p: 0, e: { hambre: 22, animo: -3 }, s: '<path d="M8 32H56C56 48 46 56 32 56C18 56 8 48 8 32Z" fill="#2450e0"/><path d="M10 32C14 18 24 24 30 18C40 14 50 22 54 32Z" fill="#c9d36a"/>' },
  manzana: { n: 'Manzana', d: 'Comida +30', p: 6, e: { hambre: 30 }, s: '<path d="M32 20C20 10 6 20 10 38C14 54 24 60 32 55C40 60 50 54 54 38C58 20 44 10 32 20Z" fill="#d9361c"/><path d="M44 17C56 22 58 36 50 48C46 55 40 58 32 55C46 50 50 32 44 17Z" fill="#9c220e"/><path d="M32 20C32 12 35 8 40 5" stroke="#6b3a1c" stroke-width="4" fill="none"/>' },
  pizza: { n: 'Pizza de ayer', d: 'Comida +50, ánimo +10', p: 14, e: { hambre: 50, animo: 10 }, s: '<path d="M6 16C22 6 42 6 58 16L32 60Z" fill="#ffc72e"/><path d="M4 18C22 6 42 6 60 18L57 23C42 13 22 13 7 23Z" fill="#c8762b"/><circle cx="24" cy="26" r="5" fill="#d9361c"/><circle cx="40" cy="28" r="5" fill="#d9361c"/><circle cx="32" cy="42" r="4" fill="#d9361c"/>' },
  tarta: { n: 'Tarta', d: 'Ánimo +35, comida +20', p: 18, e: { hambre: 20, animo: 35 }, s: '<path d="M8 34H56V56H8Z" fill="#ff9ac4"/><path d="M8 34H56V42C50 48 46 40 40 44C34 48 30 40 24 44C18 48 12 42 8 42Z" fill="#fff"/><path d="M30 18H34V34H30Z" fill="#2450e0"/><path d="M32 6C37 12 36 17 32 17C28 17 27 12 32 6Z" fill="#ffc72e"/>' },
  zumo: { n: 'Zumo de enchufe', d: 'Energía +35', p: 20, e: { energia: 35 }, s: '<path d="M16 18H48L44 60H20Z" fill="#8fe39a"/><path d="M16 18H48L47 28H17Z" fill="#fff"/><path d="M34 30L24 44H31L29 54L40 39H33Z" fill="#2a0f1c"/><path d="M36 18L42 2" stroke="#d9361c" stroke-width="4"/>' },
  menu: { n: 'Menú del día', d: 'Todo +30', p: 40, e: { hambre: 30, energia: 30, animo: 30, limpio: 30 }, s: '<circle cx="32" cy="34" r="26" fill="#fff"/><circle cx="32" cy="34" r="19" fill="#dfe3e8"/><path d="M20 34C20 26 30 24 34 28C40 24 46 30 44 38C40 46 24 46 20 34Z" fill="#c8762b"/><circle cx="26" cy="44" r="4" fill="#0b7f5e"/><circle cx="34" cy="46" r="4" fill="#0b7f5e"/>' }
};

/* ---------- decoración ---------- */
const CASA = {
  pared: { t: 'Paredes', o: [
    { n: 'Rayas tomate', p: 0, c: ['#f4553b', '#ec4a30'] }, { n: 'Azul submarino', p: 80, c: ['#2f6bea', '#285fd6'] }, { n: 'Verde pizarra', p: 80, c: ['#1f8f6b', '#1b8261'] },
    { n: 'Uva', p: 100, c: ['#8247d6', '#773dca'] }, { n: 'Noche', p: 140, c: ['#2b2550', '#332c5e'] }, { n: 'Chicle', p: 120, c: ['#e0508f', '#d54584'] }] },
  suelo: { t: 'Alfombras', o: [
    { n: 'Sol', p: 0, c: ['#ffe14a', '#f5c400'] }, { n: 'Charco', p: 50, c: ['#8fd9f2', '#5cc4d6'] }, { n: 'Césped', p: 50, c: ['#a5e05c', '#7cc94f'] }, { n: 'Diana', p: 90, c: ['#fff', '#d9361c'] }, { n: 'Nube', p: 90, c: ['#fff', '#e6ebf2'] }] },
  vista: { t: 'Vistas de la ventana', o: [{ n: 'Campo', p: 0 }, { n: 'Mar', p: 110 }, { n: 'Ciudad', p: 130 }, { n: 'Espacio', p: 200 }] },
  estante: { t: 'Estantería', o: [
    { n: 'Libros', p: 0, s: '<path d="M46 156H60V196H46Z" fill="#2450e0"/><path d="M62 148H73V196H62Z" fill="#ffe14a"/><path d="M75 160H90V196H75Z" fill="#fff"/><path d="M106 172H136L131 196H111Z" fill="#8f2a3e"/><path d="M121 172C104 158 106 142 112 136C122 146 124 158 121 172ZM121 172C120 152 130 142 140 142C140 156 134 166 121 172Z" fill="#1c7a59"/>' },
    { n: 'Pecera', p: 70, s: '<path d="M56 150H124C140 166 138 186 126 196H54C42 186 40 166 56 150Z" fill="#c9f1ff"/><path d="M47 168H133C136 180 134 190 126 196H54C46 190 44 180 47 168Z" fill="#5cc4d6"/><path d="M78 182C86 172 100 174 104 182C100 190 86 192 78 182ZM78 182L68 175V189Z" fill="#ff8a2e"/><circle cx="98" cy="180" r="2" fill="#2a0f1c"/>' },
    { n: 'Trofeos', p: 120, s: '<path d="M50 152H76V168C76 180 50 180 50 168ZM60 176H66V188H60ZM52 188H74V196H52Z" fill="#ffc72e"/><path d="M96 144H128V166C128 182 96 182 96 166ZM109 178H115V188H109ZM100 188H124V196H100Z" fill="#c9d0d8"/>' },
    { n: 'Volcán', p: 150, s: '<path d="M44 196L76 152H106L138 196Z" fill="#6b3a1c"/><path d="M106 152L138 196H104L92 152Z" fill="#4a2510"/><path d="M76 152H106L100 172L94 162L88 178L82 162Z" fill="#ff8a2e"/><circle cx="84" cy="140" r="5" fill="#ff8a2e"/><circle cx="98" cy="134" r="4" fill="#ffe14a"/>' }] }
};

/* ---------- Ramón, el caracol explorador, y lo que trae ---------- */
const PASEOS = [{ n: 'Vuelta a la manzana', min: 20, t: 1 }, { n: 'Al polígono y volver', min: 120, t: 2 }, { n: 'Se ha ido sin decir adónde', min: 480, t: 4 }];
const TRASTOS = [
  ['Calcetín viudo', 'Su pareja se fue en un centrifugado.', '<path d="M22 6H42V34C42 38 58 40 56 50C54 60 34 58 26 50C20 44 22 36 22 30Z" fill="#2450e0"/><path d="M22 6H42V14H22Z" fill="#fff"/>'],
  ['Llave de nada', 'Abre todo lo que no existe.', '<circle cx="18" cy="32" r="13" fill="#dc9d00"/><circle cx="18" cy="32" r="6" fill="#fff"/><path d="M30 28H60V44H54V36H48V42H42V36H30Z" fill="#dc9d00"/>'],
  ['Medio plan', 'La otra mitad la tiene otro.', '<path d="M12 6H40L34 16L42 26L34 36L42 46L36 58H12Z" fill="#fff" stroke="#97a1ad" stroke-width="2"/><path d="M18 18H30M18 28H28M18 38H30" stroke="#2450e0" stroke-width="3"/>'],
  ['Lunes en conserva', 'Consumir preferentemente nunca.', '<path d="M12 14H52V54C52 60 12 60 12 54Z" fill="#c9d0d8"/><path d="M12 24H52V44H12Z" fill="#d9361c"/><ellipse cx="32" cy="14" rx="20" ry="6" fill="#97a1ad"/>'],
  ['Pelusa ilustre', 'Ha visto tres mudanzas.', '<circle cx="32" cy="34" r="18" fill="#97a1ad"/><path d="M14 30L6 24M20 18L16 8M38 16L42 6M50 28L60 24M50 42L60 48M30 52L28 62" stroke="#97a1ad" stroke-width="4" stroke-linecap="round"/><circle cx="26" cy="32" r="3" fill="#2a0f1c"/><circle cx="38" cy="32" r="3" fill="#2a0f1c"/>'],
  ['Botón de no pulsar', 'Ramón lo ha pulsado.', '<path d="M8 40H56V56H8Z" fill="#4a515c"/><path d="M14 40C14 18 50 18 50 40Z" fill="#d9361c"/><path d="M22 28C24 24 28 23 32 23" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none"/>'],
  ['Nube de repuesto', 'Llueve un poco en la mochila.', '<path d="M14 42C2 42 4 26 16 28C18 12 40 12 44 26C58 22 62 42 48 42Z" fill="#8fd9f2"/><path d="M20 48L17 56M32 48L29 58M44 48L41 56" stroke="#2f6bea" stroke-width="4" stroke-linecap="round"/>'],
  ['Cuchara doblada', 'Obra de alguien muy concentrado.', '<path d="M20 6C30 6 32 20 26 28C22 36 40 40 44 58" stroke="#97a1ad" stroke-width="6" fill="none"/><ellipse cx="20" cy="14" rx="10" ry="13" fill="#c9d0d8"/>'],
  ['Mapa de aquí', 'Usted está exactamente aquí.', '<path d="M6 14L24 8L42 14L58 8V50L42 56L24 50L6 56Z" fill="#a5e05c"/><path d="M24 8V50M42 14V56" stroke="#3f8f3a" stroke-width="2"/><path d="M32 18C40 18 42 28 32 40C22 28 24 18 32 18Z" fill="#d9361c"/>'],
  ['Diente de sierra', 'La sierra lo echa de menos.', '<path d="M12 10H52L48 24L32 58L16 24Z" fill="#fff"/><path d="M52 10L48 24L32 58V10Z" fill="#c9d0d8"/>'],
  ['Tornillo sobrante', 'Siempre sobra uno.', '<path d="M18 6H46V18H18Z" fill="#97a1ad"/><path d="M26 18H38V50L32 60L26 50Z" fill="#c9d0d8"/><path d="M24 26L40 22M24 36L40 32M24 46L40 42" stroke="#737d89" stroke-width="3"/>'],
  ['Wifi en bote', 'Dos rayas. Tres, si lo levantas.', '<path d="M16 18H48V58H16Z" fill="#c9f1ff"/><path d="M14 8H50V18H14Z" fill="#6b3a1c"/><path d="M22 36C28 29 36 29 42 36M27 42C30 39 34 39 37 42" stroke="#2450e0" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="32" cy="48" r="3" fill="#2450e0"/>'],
  ['Piedra con nombre', 'Se llama Consuelo.', '<path d="M8 46C6 26 20 12 36 14C52 16 60 32 56 48C50 58 14 58 8 46Z" fill="#97a1ad"/><circle cx="26" cy="34" r="3" fill="#2a0f1c"/><circle cx="40" cy="34" r="3" fill="#2a0f1c"/><path d="M28 44C32 47 36 47 39 44" stroke="#2a0f1c" stroke-width="3" fill="none"/>'],
  ['Trozo de luna', 'Sabe a nevera.', '<path d="M42 6C18 6 8 26 14 42C20 58 40 62 54 50C34 50 26 26 42 6Z" fill="#fff3c4"/><circle cx="22" cy="36" r="4" fill="#dcc98a"/><circle cx="32" cy="50" r="3" fill="#dcc98a"/>'],
  ['Trofeo al octavo', 'Participar era esto.', '<path d="M16 8H48V26C48 44 16 44 16 26Z" fill="#c8762b"/><path d="M28 38H36V50H28ZM20 50H44V58H20Z" fill="#8f4f18"/><circle cx="32" cy="18" r="5" fill="none" stroke="#fff" stroke-width="3"/><circle cx="32" cy="29" r="6" fill="none" stroke="#fff" stroke-width="3"/>'],
  ['La otra zapatilla', 'Ya son dos. De distinto pie, no.', '<path d="M6 30C14 34 22 30 26 20L58 40C62 46 58 52 52 52H6Z" fill="#d9361c"/><path d="M6 46H58V54H6Z" fill="#fff"/><path d="M28 26L22 34M36 31L30 39" stroke="#fff" stroke-width="3"/>']
];
const RAROS = [5, 11, 13, 14]; // salen menos
const caracol = (feliz = true) => `<svg viewBox="0 0 90 60" aria-hidden="true"><ellipse cx="44" cy="56" rx="38" ry="4" fill="#2a0f1c" opacity=".25"/><path d="M6 54C6 48 14 46 24 46H58C64 46 66 36 66 28C66 20 80 20 80 30C80 46 72 54 60 54Z" fill="#ffd9a0"/><path d="M70 22L66 8M77 23L80 9" stroke="#ffd9a0" stroke-width="4" stroke-linecap="round"/><circle cx="66" cy="8" r="4" fill="#2a0f1c"/><circle cx="80" cy="9" r="4" fill="#2a0f1c"/><circle cx="36" cy="30" r="21" fill="#8247d6"/><path d="M36 30C36 24 45 26 43 34C40 42 26 40 26 29C27 17 46 15 51 28" fill="none" stroke="#ffe14a" stroke-width="4" stroke-linecap="round"/>${feliz ? '<path d="M71 36C74 38 77 37 78 34" stroke="#2a0f1c" stroke-width="2.500" fill="none"/>' : ''}</svg>`;

/* ---------- talentos ---------- */
const TALENTOS = {
  cor: { n: 'Corazón grande', d: '+5 de vida en combate' }, chi: { n: 'Chispa', d: 'Empiezas el duelo con más energía' }, fon: { n: 'Fondo', d: 'Entrenar gasta 1 menos de energía' },
  emp: { n: 'Empollón', d: 'Aprendes un 8 % más' }, hor: { n: 'Hormiguita', d: '+10 % de monedas' }, tri: { n: 'Tripa de camello', d: 'El hambre llega un 15 % más despacio' }
};
const TOPE_TALENTO = 3, NIVELES_POR_TALENTO = 3;

/* ---------- misiones y logros ----------
   Se cuentan con yo.tot, que solo sube. La misión del día compara con cómo estaba esta mañana. */
const MISIONES = [
  ['entrenos', 3, 'Entrena 3 veces'], ['nota80', 1, 'Saca 80 o más en un minijuego'], ['duelos', 2, 'Gana 2 combates'], ['comidas', 2, 'Dale de comer 2 veces'],
  ['banos', 1, 'Dale un baño'], ['caricias', 10, 'Acarícialo 10 veces'], ['aventura', 1, 'Gana un combate de la aventura'], ['supers', 2, 'Usa tu ataque final 2 veces'],
  ['paseos', 1, 'Manda a Ramón de expedición'], ['perfectos', 1, 'Consigue 3 estrellas en la aventura'], ['gasto', 20, 'Gasta 20 monedas']
];
const PAGA_MISION = 25, PAGA_TRES = 40;
const LOGROS = [
  ['Primeros pasos', 'Entrena una vez', y => [y.tot.entrenos, 1], 20], ['Agujetas', 'Entrena 25 veces', y => [y.tot.entrenos, 25], 60], ['Gimnasio en casa', 'Entrena 100 veces', y => [y.tot.entrenos, 100], 150],
  ['Sobresaliente', 'Saca un 100', y => [y.tot.nota100, 1], 50], ['Manitas', 'Prueba los 9 minijuegos', y => [y.jugados.length, 9], 60],
  ['Primer porrazo', 'Gana un combate', y => [y.tot.duelos, 1], 20], ['Gallito', 'Gana 25 combates', y => [y.tot.duelos, 25], 80], ['Traca final', 'Usa 20 ataques finales', y => [y.tot.supers, 20], 60],
  ['Hortelano', 'Termina El Huerto', y => [y.av.length, 5], 40], ['Bandera verde', 'Termina La Playa', y => [y.av.length, 10], 60], ['Fichar a la salida', 'Termina La Fábrica', y => [y.av.length, 15], 80], ['Cadena de frío', 'Termina La Nevera', y => [y.av.length, 20], 100], ['Bechamel lunar', 'Vence al Gran Grumo', y => [y.av.length, 25], 250],
  ['Constelación', 'Consigue 60 estrellas', y => [y.av.reduce((a, b) => a + b, 0), 60], 150],
  ['Vértigo', 'Sube 5 pisos de la Torre', y => [y.torre, 5], 50], ['Sin ascensor', 'Sube 15 pisos de la Torre', y => [y.torre, 15], 200],
  ['Mejor con gente', 'Compite con otra persona', y => [y.tot.amigos, 1], 50], ['Campeón', 'Gana un torneo', y => [y.copas, 1], 100], ['Leyenda del barrio', 'Gana 5 torneos', y => [y.copas, 5], 300],
  ['Buen partido', 'Junta 20 prendas', y => [y.ropa.length, 20], 80], ['Fondo de armario', 'Junta 35 prendas', y => [y.ropa.length, 35], 200],
  ['Síndrome de Ramón', 'Junta 8 trastos distintos', y => [y.trastos.length, 8], 60], ['Museo de lo inútil', 'Junta los 16 trastos', y => [y.trastos.length, 16], 200],
  ['Decorador', 'Compra 5 cosas para la casa', y => [Object.values(y.casa.tengo).reduce((a, l) => a + l.length - 1, 0), 5], 80], ['Constancia', 'Entra 7 días seguidos', y => [y.racha, 7], 100], ['Agua va', 'Báñalo 15 veces', y => [y.tot.banos, 15], 40],
  ['Se le da bien', 'Sube un poder al nivel 5', y => [Math.max(1, ...Object.values(y.pod?.xp || {}).map(nivelPoder)), 5], 80], ['Poderoso', 'Sube un poder al nivel 10', y => [Math.max(1, ...Object.values(y.pod?.xp || {}).map(nivelPoder)), 10], 250]
];

/* ---------- lo que dice el grumo ---------- */
const FRASES = {
  siempre: ['¡Ji!', 'Ahí, ahí, justo ahí.', '¿Otra vez tú? ¡Bien!', 'He pensado una cosa. Ya no.', 'Ramón me ha mirado raro.', 'Hoy me siento muy redondo.', '¿Tú también oyes la nevera?', 'Si gano, invitas tú.', 'Estoy practicando estar quieto.', 'Un día tendré rodillas.'],
  fue: ['Toca, toca, puro músculo.', 'He abierto un bote. Yo solo.'], int: ['Técnicamente, sí.', 'He contado los azulejos. Dos veces.'], mot: ['Ya he vuelto. ¿No me has visto irme?', 'Parpadea y verás.'],
  calvo: ['Mira cómo brilla.'], jefe: ['Yo vencí al Gran Grumo, ¿sabes?']
};
