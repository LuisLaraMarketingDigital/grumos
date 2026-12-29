// Dibujo del personaje, piezas del editor y catálogo de recompensas. Todo es SVG original.
const oscuro = (hex, f) => '#' + [1, 3, 5].map(i => Math.round(parseInt(hex.slice(i, i + 2), 16) * f).toString(16).padStart(2, '0')).join('');
const N = '#2a0f1c';

const CABEZAS = [ // forma, ancho relativo y desplazamiento de lo que va encima
  ['M100 40C140 40 162 66 162 100C162 136 138 158 100 158C62 158 38 136 38 100C38 66 60 40 100 40Z', 1, 0],
  ['M100 34C134 34 152 66 152 102C152 138 130 160 100 160C70 160 48 138 48 102C48 66 66 34 100 34Z', .86, -5],
  ['M60 42H140C154 42 160 50 160 64V134C160 150 150 158 136 158H64C50 158 40 150 40 134V64C40 50 46 42 60 42Z', 1, 1],
  ['M100 38C126 38 140 56 146 84C152 100 166 112 164 130C162 152 134 160 100 160C66 160 38 152 36 130C34 112 48 100 54 84C60 56 74 38 100 38Z', .84, -1],
  ['M56 46C74 38 126 38 144 46C164 56 164 88 152 112C140 138 120 162 100 162C80 162 60 138 48 112C36 88 36 56 56 46Z', 1, 0],
  ['M100 50C150 50 174 74 174 104C174 138 146 156 100 156C54 156 26 138 26 104C26 74 50 50 100 50Z', 1.18, 9]
];
const PIEL = ['#ffd9b8', '#f0b483', '#c98352', '#8a5230', '#58331f', '#7fd06a', '#5cc4d6', '#b79aff', '#ff9ac4', '#ffd23f', '#e8583e', '#d9dde3'];
const PELO = ['#2a1a16', '#6b3a1c', '#c8762b', '#f3c64a', '#e2442b', '#f2f0ec', '#2f6bea', '#22a06b', '#ff6fb0', '#8247d6'];
const IRIS = ['#2a0f1c', '#6b3a1c', '#2f6bea', '#1f8f5a', '#d9361c', '#c79a00'];
const TELA = ['#2450e0', '#d9361c', '#0b7f5e', '#ffc72e', '#2a0f1c', '#ffffff', '#ff8fc2', '#7a4bd0'];

// Cada parte es una función de colores; se dibuja en la mitad izquierda y se refleja cuando toca
const espejo = s => s + `<g transform="matrix(-1 0 0 1 200 0)">${s}</g>`;
const linea = (d, k, w) => `<path d="${d}" fill="none" stroke="${k}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const OREJAS = [
  () => '',
  (k, d) => `<circle cx="37" cy="104" r="15" fill="${k}"/><circle cx="36" cy="105" r="8" fill="${d}"/>`,
  (k, d) => `<path d="M46 92L4 74C6 100 22 118 44 120Z" fill="${k}"/><path d="M40 98L16 84C20 100 28 110 40 112Z" fill="${d}"/>`,
  (k, d) => `<path d="M42 74L40 14C60 20 76 32 86 48Z" fill="${k}"/><path d="M50 62L48 28C60 34 68 40 74 48Z" fill="${d}"/>`,
  (k, d) => `<path d="M62 54C38 22 38 -18 54 -18C72 -18 84 14 84 48Z" fill="${k}"/><path d="M66 44C52 18 50 -6 56 -8C66 -6 74 18 76 44Z" fill="${d}"/>`,
  (k, d) => `<path d="M50 60C14 56 4 96 14 130C20 146 36 142 40 124C44 104 46 84 50 60Z" fill="${d}"/>`,
  (k, d) => `<path d="M44 84C10 62 -2 88 4 112C10 134 32 134 44 122Z" fill="${k}"/><path d="M38 94C20 82 12 94 16 110C20 122 32 122 38 116Z" fill="${d}"/>`
];
const raya = k => `<path d="M38 92C36 50 64 28 100 28C136 28 164 50 162 92C150 82 126 70 112 46C100 66 64 80 38 92Z" fill="${k}"/>`;
const PELOS = [ // [detrás, delante]
  () => ['', ''],
  k => ['', `<path d="M38 96C34 52 62 28 100 28C138 28 166 52 162 96C158 84 152 74 144 68C118 74 82 74 56 68C48 74 42 84 38 96Z" fill="${k}"/>`],
  k => ['', `<path d="M36 106C30 48 62 26 100 26C138 26 170 48 164 106C160 96 156 86 152 78L140 84L130 72L116 82L104 72L90 82L76 72L62 84L48 78C44 86 40 96 36 106Z" fill="${k}"/>`],
  (k, d) => ['', `<path d="M82 52C78 30 82 6 72 -10C88 -6 92 2 96 8C98 -2 104 -12 114 -16C113 -4 116 2 118 10C124 6 130 4 136 4C126 20 124 40 118 52C106 56 94 56 82 52Z" fill="${k}"/><path d="M104 52C102 32 108 14 114 -16C113 -4 116 2 118 10C124 6 130 4 136 4C126 20 124 40 118 52Z" fill="${d}"/>`],
  (k, d) => ['', [[46, 82, 15], [50, 58, 18], [70, 40, 20], [100, 32, 22], [130, 40, 20], [150, 58, 18], [154, 82, 15], [84, 54, 14], [116, 54, 14]].map(c => `<circle cx="${c[0]}" cy="${c[1]}" r="${c[2]}" fill="${k}"/>`).join('') + linea('M62 42C66 36 74 36 76 42M94 32C98 26 106 26 108 32M126 42C130 36 138 36 140 42', d, 4)],
  (k, d) => [`<path d="M30 100C24 40 60 22 100 22C140 22 176 40 170 100C172 140 178 170 168 188H32C22 170 28 140 30 100Z" fill="${d}"/>`, raya(k)],
  (k, d) => [`<path d="M36 76C6 62 -8 90 2 120C6 136 18 144 22 134C24 112 28 96 40 92ZM164 76C194 62 208 90 198 120C194 136 182 144 178 134C176 112 172 96 160 92Z" fill="${k}"/><path d="M30 74L42 72L44 94L32 94ZM170 74L158 72L156 94L168 94Z" fill="#ffe14a"/>`, raya(k)],
  (k, d) => ['', `<path d="M40 84C36 56 48 40 62 36C64 12 110 0 142 14C152 20 150 34 138 36C152 44 162 60 160 84C152 72 142 62 128 58C100 62 70 58 56 62C48 66 44 74 40 84Z" fill="${k}"/><path d="M76 40C92 24 120 20 142 14C152 20 150 34 138 36C116 42 96 44 76 40Z" fill="${d}"/>`],
  k => ['', linea('M92 44C88 28 80 22 74 18M100 42C100 26 102 18 100 8M108 44C112 28 122 24 128 20', k, 5)],
  k => ['', `<path d="M40 122C24 108 24 84 38 74C46 86 46 106 44 122ZM160 122C176 108 176 84 162 74C154 86 154 106 156 122Z" fill="${k}"/>`]
];
const bl = (x, rx, ry) => `<ellipse cx="${x}" cy="0" rx="${rx}" ry="${ry}" fill="#fff"/>`;
const OJOS = [ // centrados en y=0, ojo en x; k = iris
  (x, k) => `<ellipse cx="${x}" cy="0" rx="9" ry="12" fill="${k}"/><circle cx="${x + 3}" cy="-5" r="3.500" fill="#fff"/>`,
  (x, k) => bl(x, 16, 17) + `<circle cx="${x}" cy="1" r="9" fill="${k}"/><circle cx="${x}" cy="1" r="4.500" fill="${N}"/><circle cx="${x + 4}" cy="-4" r="3" fill="#fff"/>`,
  (x, k, l) => bl(x, 17, 19) + `<circle cx="${x}" cy="2" r="12" fill="${k}"/><circle cx="${x}" cy="2" r="6" fill="${N}"/><circle cx="${x + 5}" cy="-4" r="4.500" fill="#fff"/><circle cx="${x - 5}" cy="7" r="2.500" fill="#fff"/>` + linea(`M${x - l * 14} -12L${x - l * 21} -19M${x - l * 9} -17L${x - l * 13} -25`, N, 3.5),
  (x, k, l) => `<path d="M${x - l * 18} -13L${x + l * 16} -1C${x + l * 14} 13 ${x - l * 14} 15 ${x - l * 18} -13Z" fill="#fff"/><circle cx="${x}" cy="3" r="6" fill="${k}"/><circle cx="${x}" cy="3" r="2.500" fill="${N}"/>` + linea(`M${x - l * 18} -13L${x + l * 16} -1`, N, 4),
  (x, k) => bl(x, 16, 15) + `<circle cx="${x}" cy="5" r="7" fill="${k}"/><path d="M${x - 17} 1C${x - 16} -20 ${x + 16} -20 ${x + 17} 1Z" fill="var(--parp)"/>` + linea(`M${x - 17} 1H${x + 17}M${x - 11} 19C${x - 4} 22 ${x + 4} 22 ${x + 11} 19`, N, 3),
  (x, k) => `<ellipse cx="${x}" cy="0" rx="16" ry="14" fill="${k === N ? '#ffd23f' : k}"/><ellipse cx="${x}" cy="0" rx="4" ry="12" fill="${N}"/><circle cx="${x + 6}" cy="-6" r="2.500" fill="#fff"/>`,
  (x, k, l) => l > 0 ? bl(x, 19, 20) + `<circle cx="${x + 2}" cy="2" r="6" fill="${k}"/>` : bl(x, 11, 11) + `<circle cx="${x + 2}" cy="-2" r="5" fill="${k}"/>`,
  x => linea(`M${x - 12} 4C${x - 7} -8 ${x + 7} -8 ${x + 12} 4`, N, 5)
];
const CEJAS = [
  () => '', k => linea('M60 0C68 -7 80 -7 88 -2', k, 4), k => linea('M58 1C68 -8 80 -8 90 -2', k, 10), k => linea('M58 -9L90 4', k, 8),
  k => linea('M60 5L86 -8', k, 6), k => `<path d="M58 2C70 -10 90 -6 100 0V9C88 5 70 2 58 2Z" fill="${k}"/>`
];
const NARICES = [
  () => '', d => `<ellipse cx="100" cy="0" rx="7" ry="5.500" fill="${d}"/>`, d => `<path d="M96 -16C92 0 88 8 92 12C98 17 112 15 112 8C112 2 104 0 104 -16Z" fill="${d}"/>`,
  d => `<ellipse cx="100" cy="0" rx="17" ry="12" fill="${d}"/><ellipse cx="94" cy="0" rx="3.500" ry="5.500" fill="${N}"/><ellipse cx="106" cy="0" rx="3.500" ry="5.500" fill="${N}"/>`,
  d => `<path d="M100 -14L112 10H88Z" fill="${d}"/>`, d => `<path d="M100 -13C114 -13 120 0 116 8C112 16 88 16 84 8C80 0 86 -13 100 -13Z" fill="${d}"/><ellipse cx="94" cy="-4" rx="4" ry="3" fill="#fff" opacity=".5"/>`
];
const BOCAS = [ // centradas en (100, 0)
  () => linea('M82 -4C90 8 110 8 118 -4', N, 5),
  () => '<path d="M78 -6C80 20 120 20 122 -6Z" fill="#6e1b2e"/><path d="M80 -6H120L118 2H82Z" fill="#fff"/><path d="M88 9C94 4 106 4 112 9C106 15 94 15 88 9Z" fill="#ff7b8f"/>',
  () => `<path d="M76 -5C88 3 112 3 124 -5C122 14 78 14 76 -5Z" fill="${N}"/><path d="M83 -1L87 11L92 1ZM117 -1L113 11L108 1Z" fill="#fff"/>`,
  () => linea('M80 4C94 8 110 4 122 -9M118 -12L126 -8', N, 5),
  () => linea('M84 2H116', N, 5),
  () => linea('M80 -4C90 6 110 6 120 -4', N, 5) + '<path d="M98 3H114V12C114 21 98 21 98 12Z" fill="#ff6f7d"/><path d="M106 4V12" stroke="#c23a4e" stroke-width="2.500"/>',
  () => '<path d="M78 -7H122C122 16 78 16 78 -7Z" fill="#6e1b2e"/><path d="M83 -7H93V3H83ZM107 -7H117V1H107Z" fill="#fff"/><path d="M95 12V3H103V12Z" fill="#fff"/>',
  () => '<path d="M78 0C86 -10 94 -10 100 -5C106 -10 114 -10 122 0C112 15 88 15 78 0Z" fill="#d9304c"/><path d="M80 0C92 4 108 4 120 0" stroke="#8c1230" stroke-width="3" fill="none"/>',
  () => `<path d="M76 -6H124L120 8H80Z" fill="#fff" stroke="${N}" stroke-width="4" stroke-linejoin="round"/><path d="M88 -6V8M100 -6V8M112 -6V8" stroke="${N}" stroke-width="2.500"/>`,
  () => linea('M82 6C90 -5 110 -5 118 6', N, 5)
];
const BARBAS = [
  () => '', k => `<path d="M100 122C90 114 74 117 64 129C74 135 92 134 100 128C108 134 126 135 136 129C126 117 110 114 100 122Z" fill="${k}"/>`,
  k => `<path d="M88 150C94 146 106 146 112 150C112 166 104 176 100 178C96 176 88 166 88 150Z" fill="${k}"/>`,
  k => `<path fill-rule="evenodd" d="M42 108C46 124 62 122 74 120C90 116 110 116 126 120C138 122 154 124 158 108C164 150 134 176 100 176C66 176 36 150 42 108ZM74 134C78 154 122 154 126 134C118 126 82 126 74 134Z" fill="${k}"/>`
];
const MARCAS = [
  () => '', d => [[58, 122], [66, 128], [54, 131], [142, 122], [134, 128], [146, 131]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="2.600" fill="${d}"/>`).join(''),
  () => '<ellipse cx="58" cy="126" rx="11" ry="7" fill="#ff5a6e" opacity=".5"/><ellipse cx="142" cy="126" rx="11" ry="7" fill="#ff5a6e" opacity=".5"/>',
  d => linea('M132 74L146 128M128 88L142 84M132 104L146 100M136 120L150 116', d, 4),
  d => `<circle cx="60" cy="130" r="6" fill="${d}"/><circle cx="138" cy="76" r="5" fill="${d}"/><circle cx="130" cy="140" r="4" fill="${d}"/>` + linea('M60 126V119M138 72V66', N, 2),
  d => linea('M78 62H122M84 54H116M54 116L48 122M146 116L152 122', d, 3),
  () => '<g transform="rotate(-24 142 126)"><rect x="126" y="120" width="32" height="13" rx="6.500" fill="#f7c59b"/><rect x="136" y="121" width="12" height="11" fill="#e2a071"/></g>'
];
const EXTRAS = [
  () => '', () => espejo('<path d="M58 60C38 46 34 22 42 8C50 26 66 34 80 48Z" fill="#8c1c2c"/><path d="M58 60C46 50 40 34 42 8C46 32 58 46 68 54Z" fill="#c8384a"/>'),
  k => espejo(linea('M80 50C76 28 66 18 60 8', k, 5) + `<circle cx="58" cy="4" r="9" fill="#ffe14a"/>`),
  () => '<ellipse cx="100" cy="4" rx="36" ry="9" fill="none" stroke="#ffd21f" stroke-width="7"/>'
];
const CUERPOS = [[17, 19], [27, 27], [36, 45], [44, 26]]; // medio ancho de hombros y de cadera

// Catálogo del editor: clave → [título, número de opciones o lista de colores]
const PARTES = {
  cab: ['Cabeza', CABEZAS.length], piel: ['Piel', PIEL], ore: ['Orejas', OREJAS.length], pelo: ['Pelo', PELOS.length], cpelo: ['Color de pelo', PELO],
  ojo: ['Ojos', OJOS.length], cojo: ['Color de ojos', IRIS], ceja: ['Cejas', CEJAS.length], nar: ['Nariz', NARICES.length], boca: ['Boca', BOCAS.length],
  barba: ['Barba', BARBAS.length], marca: ['Marcas', MARCAS.length], extra: ['Extras', EXTRAS.length], cuerpo: ['Cuerpo', CUERPOS.length], tela: ['Color de ropa', TELA]
};
const AJUSTES = { tojo: 'Tamaño', sojo: 'Separación', aojo: 'Altura', tnar: 'Tamaño', tboca: 'Tamaño', aboca: 'Altura', tore: 'Tamaño' }; // 0 a 10, 5 es el centro
const cuantos = k => Array.isArray(PARTES[k][1]) ? PARTES[k][1].length : PARTES[k][1];
const sorteo = n => Math.floor(Math.random() * n);
// Con un generador con semilla sale siempre el mismo aspecto: así tienen cara fija los rivales de la aventura
const lookAzar = (azarDe = Math.random) => {
  const l = {}, sorteo = n => Math.floor(azarDe() * n);
  for (const k in PARTES) l[k] = sorteo(cuantos(k));
  for (const k in AJUSTES) l[k] = 2 + sorteo(7);
  if (azarDe() < .6) l.barba = 0; if (azarDe() < .5) l.extra = 0; if (azarDe() < .4) l.marca = 0;
  return l;
};
const ESTILOS = {
  Bonito: () => ({ ojo: 2, tojo: 6, sojo: 5, aojo: 5, ceja: 1, nar: 1, tnar: 4, boca: sorteo(2), tboca: 4, aboca: 5, marca: 2, barba: 0, extra: 0, cab: sorteo(2) }),
  Feo: () => ({ ojo: [4, 6][sorteo(2)], tojo: 7, sojo: 9, aojo: 3, ceja: 5, nar: [2, 3, 5][sorteo(3)], tnar: 9, boca: 6, tboca: 8, aboca: 6, marca: 4, pelo: [8, 9][sorteo(2)], cab: 3 }),
  Bueno: () => ({ ojo: [0, 1, 7][sorteo(3)], ceja: 4, boca: [0, 1][sorteo(2)], extra: 3, marca: 2, barba: 0 }),
  Malo: () => ({ ojo: [3, 5][sorteo(2)], ceja: 3, boca: [2, 3, 8][sorteo(3)], extra: 1, marca: 3, cojo: 4 })
};

// t: 1 primer premio de torneo, 2 segundo · p: precio en la tienda · a: zona de la aventura que la da · sin nada: se gana entrenando
const ROPA = [
  { id: 'vikingo', n: 'Casco vikingo', z: 'cabeza', s: '<path d="M40 52C14 46 10 18 22 2C28 20 40 28 56 32ZM160 52C186 46 190 18 178 2C172 20 160 28 144 32Z" fill="#fff2d6"/><path d="M44 66C44 30 70 14 100 14C130 14 156 30 156 66Z" fill="#97a1ad"/><path d="M118 17C144 26 156 42 156 66H130C132 44 126 28 118 17Z" fill="#737d89"/><path d="M38 58H162V72H38ZM92 14H108V64H92Z" fill="#dc9d00"/>' },
  { id: 'auriculares', n: 'Auriculares', z: 'cabeza', s: '<path d="M36 100C28 40 62 16 100 16C138 16 172 40 164 100" fill="none" stroke="#2a0f1c" stroke-width="10"/><rect x="22" y="78" width="26" height="44" rx="12" fill="#2450e0"/><rect x="152" y="78" width="26" height="44" rx="12" fill="#2450e0"/><rect x="28" y="86" width="8" height="28" rx="4" fill="#8fb0ff"/><rect x="164" y="86" width="8" height="28" rx="4" fill="#8fb0ff"/>', aire: 1 },
  { id: 'flor', n: 'Flor gigante', z: 'cabeza', p: 60, s: '<path d="M100 48V28" stroke="#0b7f5e" stroke-width="7"/><g fill="#ff8fc2"><circle cx="100" cy="0" r="12"/><circle cx="118" cy="12" r="12"/><circle cx="111" cy="31" r="12"/><circle cx="89" cy="31" r="12"/><circle cx="82" cy="12" r="12"/></g><circle cx="100" cy="17" r="11" fill="#ffc72e"/>', aire: 1 },
  { id: 'cocinero', n: 'Gorro de chef', z: 'cabeza', p: 90, s: '<path d="M58 60C30 52 34 14 62 16C70 -8 130 -8 138 16C166 14 170 52 142 60Z" fill="#fff"/><path d="M118 0C130 4 136 10 138 16C166 14 170 52 142 60H124C146 40 134 12 118 0Z" fill="#dfe3e8"/><rect x="54" y="50" width="92" height="22" rx="6" fill="#fff"/><path d="M54 58H146V63H54Z" fill="#dfe3e8"/>' },
  { id: 'pirata', n: 'Sombrero pirata', z: 'cabeza', p: 140, s: '<path d="M22 66C30 30 62 34 78 10C92 2 108 2 122 10C138 34 170 30 178 66C140 54 60 54 22 66Z" fill="#2a0f1c"/><path d="M22 66C60 54 140 54 178 66L176 72C140 61 60 61 24 72Z" fill="#ffc72e"/><circle cx="100" cy="30" r="10" fill="#fff"/><path d="M94 36H106V44H94Z" fill="#fff"/><circle cx="96" cy="30" r="3" fill="#2a0f1c"/><circle cx="104" cy="30" r="3" fill="#2a0f1c"/>' },
  { id: 'lazo', n: 'Lazo enorme', z: 'cabeza', p: 70, s: '<path d="M100 34L58 6C48 20 48 48 58 60ZM100 34L142 6C152 20 152 48 142 60Z" fill="#d9361c"/><path d="M100 34L58 60C54 54 52 46 51 38ZM100 34L142 60C146 54 148 46 149 38Z" fill="#9c220e"/><circle cx="100" cy="34" r="12" fill="#ff7b61"/>', aire: 1 },
  { id: 'zanahoria', n: 'Zanahoria de guerra', z: 'cabeza', a: 0, s: '<path d="M92 -2C80 -8 78 -14 80 -18C90 -16 96 -10 100 -4C102 -12 108 -18 118 -20C118 -12 112 -4 106 0Z" fill="#0b7f5e"/><path d="M50 66C56 30 74 0 100 0C126 0 144 30 150 66Z" fill="#ff8a2e"/><path d="M112 2C134 10 146 36 150 66H126C128 40 124 18 112 2Z" fill="#d96a1c"/><path d="M66 40H90M98 22H116M100 52H130" stroke="#d96a1c" stroke-width="4" stroke-linecap="round"/><path d="M44 62H156V74H44Z" fill="#0b7f5e"/>' },
  { id: 'laurel', n: 'Laurel dorado', z: 'cabeza', t: 1, s: '<path d="M44 78C36 50 56 28 82 24M156 78C164 50 144 28 118 24" fill="none" stroke="#dc9d00" stroke-width="5"/><g fill="#ffc72e"><path d="M42 74C26 68 24 54 30 48C42 52 46 62 42 74ZM44 56C32 46 34 32 42 28C52 36 52 48 44 56ZM56 40C50 26 56 14 66 12C72 24 68 34 56 40ZM74 28C74 14 84 6 94 8C94 20 88 28 74 28Z"/><path d="M158 74C174 68 176 54 170 48C158 52 154 62 158 74ZM156 56C168 46 166 32 158 28C148 36 148 48 156 56ZM144 40C150 26 144 14 134 12C128 24 132 34 144 40ZM126 28C126 14 116 6 106 8C106 20 112 28 126 28Z"/></g>', aire: 1 },
  { id: 'birrete', n: 'Birrete', z: 'cabeza', t: 2, s: '<path d="M56 34H144V66C120 74 80 74 56 66Z" fill="#2a0f1c"/><path d="M100 0L176 28L100 54L24 28Z" fill="#43202f"/><path d="M100 28L158 34V62" fill="none" stroke="#ffc72e" stroke-width="4"/><path d="M152 60H164L162 78H154Z" fill="#ffc72e"/>' },
  { id: 'monoculo', n: 'Monóculo', z: 'cara', s: '<circle cx="125" cy="0" r="21" fill="#fff" fill-opacity=".25" stroke="#dc9d00" stroke-width="5"/><path d="M142 14C152 30 150 44 146 56" fill="none" stroke="#dc9d00" stroke-width="3"/><path d="M116 -8L122 -14" stroke="#fff" stroke-width="4" stroke-linecap="round"/>' },
  { id: 'corazones', n: 'Gafas de corazón', z: 'cara', p: 80, s: '<path d="M75 22C50 4 50 -18 64 -18C71 -18 75 -12 75 -8C75 -12 79 -18 86 -18C100 -18 100 4 75 22ZM125 22C100 4 100 -18 114 -18C121 -18 125 -12 125 -8C125 -12 129 -18 136 -18C150 -18 150 4 125 22Z" fill="#d9304c"/><path d="M95 -6H105M52 -6L38 -10M148 -6L162 -10" stroke="#d9304c" stroke-width="5"/><path d="M62 -10L68 -4M112 -10L118 -4" stroke="#fff" stroke-width="4" stroke-linecap="round"/>' },
  { id: 'buzo', n: 'Máscara de buzo', z: 'cara', p: 110, s: '<path d="M36 -10H164V2H36Z" fill="#2a0f1c"/><rect x="46" y="-26" width="108" height="50" rx="22" fill="#ffc72e"/><rect x="54" y="-19" width="92" height="36" rx="16" fill="#8fd9f2" fill-opacity=".55"/><path d="M66 -10L80 -14" stroke="#fff" stroke-width="5" stroke-linecap="round"/>' },
  { id: 'soldador', n: 'Gafas de inventor', z: 'cara', a: 2, s: '<path d="M36 -7H164V5H36Z" fill="#6b3a1c"/><circle cx="75" cy="0" r="24" fill="#c8762b"/><circle cx="125" cy="0" r="24" fill="#c8762b"/><circle cx="75" cy="0" r="16" fill="#4fd6a5" fill-opacity=".8"/><circle cx="125" cy="0" r="16" fill="#4fd6a5" fill-opacity=".8"/><path d="M66 -6L74 -11M116 -6L124 -11" stroke="#fff" stroke-width="4" stroke-linecap="round"/>' },
  { id: 'carambano', n: 'Barba de carámbanos', z: 'cara', a: 3, s: '<path d="M52 20C70 14 130 14 148 20L140 58L130 36L120 70L110 40L100 80L90 40L80 70L70 36L60 58Z" fill="#c9f1ff"/><path d="M100 17C120 17 138 17 148 20L140 58L130 36L120 70L110 40L100 80Z" fill="#8fd9f2"/><path d="M82 24C92 32 108 32 118 24" stroke="#2a0f1c" stroke-width="5" fill="none" stroke-linecap="round"/>' },
  { id: 'poncho', n: 'Poncho', z: 'cuerpo', s: '<path d="M70 154H130L166 206L100 226L34 206Z" fill="#d9361c"/><path d="M130 154L166 206L100 226L112 154Z" fill="#a8260f"/><path d="M52 180L100 194L148 180L153 188L100 203L47 188Z" fill="#ffe14a"/><path d="M40 198L100 216L160 198" fill="none" stroke="#4fd6a5" stroke-width="5"/>' },
  { id: 'corbata', n: 'Corbata seria', z: 'cuerpo', s: '<path d="M72 154L100 172L128 154L122 176L100 170L78 176Z" fill="#fff"/><path d="M92 166H108L104 176L114 206L100 220L86 206L96 176Z" fill="#2450e0"/><path d="M104 176L114 206L100 220V176Z" fill="#1838a6"/>' },
  { id: 'alas', n: 'Alas de cartón', z: 'cuerpo', detras: '<g fill="#c8965a"><path d="M78 166C50 128 14 128 2 146C14 150 16 156 14 164C24 166 26 172 24 180C36 180 40 186 42 194C58 196 72 186 78 176Z"/><path d="M122 166C150 128 186 128 198 146C186 150 184 156 186 164C176 166 174 172 176 180C164 180 160 186 158 194C142 196 128 186 122 176Z"/></g><path d="M20 148C40 144 60 156 74 170M180 148C160 144 140 156 126 170" fill="none" stroke="#8f6230" stroke-width="4"/>', s: '<path d="M74 156L88 206M126 156L112 206" stroke="#8f6230" stroke-width="6"/>' },
  { id: 'collar', n: 'Collar de macarrones', z: 'cuerpo', p: 50, s: '<path d="M66 158C74 190 126 190 134 158" fill="none" stroke="#8f6230" stroke-width="3"/><g fill="#ffc72e" stroke="#dc9d00" stroke-width="2"><rect x="62" y="164" width="14" height="9" rx="4" transform="rotate(60 69 168)"/><rect x="74" y="175" width="14" height="9" rx="4" transform="rotate(32 81 179)"/><rect x="93" y="179" width="14" height="9" rx="4"/><rect x="112" y="175" width="14" height="9" rx="4" transform="rotate(-32 119 179)"/><rect x="124" y="164" width="14" height="9" rx="4" transform="rotate(-60 131 168)"/></g>' },
  { id: 'delantal', n: 'Delantal con lamparones', z: 'cuerpo', p: 75, torso: 1, s: '<path d="M78 150H122V178H150V230H50V178H78Z" fill="#fff"/><path d="M80 196H120V212H80Z" fill="#dfe3e8"/><circle cx="110" cy="172" r="6" fill="#d9361c"/><circle cx="90" cy="186" r="4" fill="#0b7f5e"/>' },
  { id: 'chaleco', n: 'Chaleco reflectante', z: 'cuerpo', p: 120, torso: 1, s: '<path d="M40 150H88V230H40ZM112 150H160V230H112Z" fill="#c8f03c"/><path d="M40 184H88V194H40ZM112 184H160V194H112ZM70 150H78V230H70ZM122 150H130V230H122Z" fill="#fff"/>' },
  { id: 'concha', n: 'Concha de sirena', z: 'cuerpo', a: 1, s: '<path d="M100 214C72 206 62 186 66 172C78 162 90 160 100 166C110 160 122 162 134 172C138 186 128 206 100 214Z" fill="#ff9ac4"/><path d="M100 212V168M100 212L80 170M100 212L120 170M100 212L69 182M100 212L131 182" stroke="#d9608f" stroke-width="3" fill="none"/>' },
  { id: 'estrellas', n: 'Capa de estrellas', z: 'cuerpo', a: 4, detras: '<path d="M66 156H134C156 180 170 210 180 238C152 230 128 246 100 236C72 246 48 230 20 238C30 210 44 180 66 156Z" fill="#24306e"/><g fill="#ffe14a"><circle cx="46" cy="212" r="4"/><circle cx="60" cy="190" r="3"/><circle cx="152" cy="206" r="4"/><circle cx="140" cy="186" r="3"/><circle cx="36" cy="230" r="3"/><circle cx="164" cy="228" r="3"/></g>', s: '<path d="M66 156C84 168 116 168 134 156L136 166C116 178 84 178 64 166Z" fill="#24306e"/><path d="M100 162L103 169L110 170L105 175L106 182L100 178L94 182L95 175L90 170L97 169Z" fill="#ffe14a"/>' },
  { id: 'alasoro', n: 'Alas doradas', z: 'cuerpo', t: 1, detras: '<g fill="#ffc72e"><path d="M80 170C60 120 14 112 -4 124C6 132 8 140 4 148C16 150 18 158 16 166C28 168 32 176 32 186C48 190 70 188 80 180Z"/><path d="M120 170C140 120 186 112 204 124C194 132 192 140 196 148C184 150 182 158 184 166C172 168 168 176 168 186C152 190 130 188 120 180Z"/></g><path d="M16 130C44 130 64 150 76 172M22 152C44 152 60 164 74 176M184 130C156 130 136 150 124 172M178 152C156 152 140 164 126 176" fill="none" stroke="#dc9d00" stroke-width="4"/>', s: '<circle cx="100" cy="172" r="8" fill="#ffc72e"/>' },
  { id: 'banda', n: 'Banda de gala', z: 'cuerpo', t: 2, torso: 1, s: '<path d="M50 150H84L150 214V232H128Z" fill="#7a1fa8"/><path d="M58 150H66L146 226V232H138Z" fill="#ffc72e"/>' },
  { id: 'gorro', n: 'Gorro de lana', z: 'cabeza', s: '<path d="M46 68C46 30 72 14 100 14C128 14 154 30 154 68Z" fill="#2450e0"/><path d="M118 17C142 26 154 42 154 68H128C130 44 126 28 118 17Z" fill="#1838a6"/><rect x="38" y="56" width="124" height="20" rx="10" fill="#fff"/><circle cx="100" cy="12" r="12" fill="#fff"/>' },
  { id: 'gorra', n: 'Gorra al revés', z: 'cabeza', s: '<path d="M46 68C46 32 72 20 100 20C128 20 154 32 154 68Z" fill="#0b7f5e"/><path d="M46 58C20 58 10 68 8 76C28 80 46 76 60 70Z" fill="#075a42"/><path d="M80 68C82 54 118 54 120 68Z" fill="#ffe14a"/>' },
  { id: 'casco', n: 'Casco de obra', z: 'cabeza', s: '<path d="M44 66C44 32 70 16 100 16C130 16 156 32 156 66Z" fill="#ff9b52"/><path d="M90 15H110V62H90Z" fill="#ffd0a8"/><rect x="30" y="58" width="140" height="14" rx="7" fill="#d96a1c"/>' },
  { id: 'cinta', n: 'Cinta de gimnasio', z: 'cabeza', s: '<path d="M40 70C68 58 132 58 160 70L162 84C132 72 68 72 38 84Z" fill="#d9361c"/><path d="M39 76C68 66 132 66 161 76V79C132 69 68 69 39 79Z" fill="#fff"/>' },
  { id: 'corona', n: 'Corona de campeón', z: 'cabeza', t: 1, s: '<path d="M56 66L48 18L75 40L100 6L125 40L152 18L144 66Z" fill="#ffc72e"/><path d="M125 40L152 18L144 66H122Z" fill="#dc9d00"/><circle cx="100" cy="48" r="8" fill="#d9361c"/><circle cx="74" cy="53" r="5" fill="#2450e0"/><circle cx="126" cy="53" r="5" fill="#2450e0"/>' },
  { id: 'chistera', n: 'Chistera', z: 'cabeza', t: 2, s: '<path d="M62 60L58 -2H142L138 60Z" fill="#2a0f1c"/><path d="M122 -2H142L138 60H120Z" fill="#12040b"/><path d="M61 42H139L138 57H62Z" fill="#d9361c"/><rect x="30" y="54" width="140" height="14" rx="7" fill="#2a0f1c"/>' },
  { id: 'sol', n: 'Gafas de sol', z: 'cara', s: '<path d="M40 -11H160V-6H40Z" fill="#2a0f1c"/><path d="M50 -12H95C96 14 85 20 72 20C57 20 49 10 50 -12Z" fill="#2a0f1c"/><path d="M105 -12H150C151 10 143 20 128 20C115 20 104 14 105 -12Z" fill="#2a0f1c"/><path d="M60 -7H74L62 9ZM114 -7H128L116 9Z" fill="#7d5b8f"/>' },
  { id: 'redondas', n: 'Gafas de sabio', z: 'cara', s: '<g fill="none" stroke="#2a0f1c" stroke-width="5"><circle cx="75" cy="0" r="21"/><circle cx="125" cy="0" r="21"/><path d="M96 -2C98 -6 102 -6 104 -2M54 -4L38 -10M146 -4L162 -10"/></g>' },
  { id: 'parche', n: 'Parche', z: 'cara', s: '<path d="M38 -26L162 6" stroke="#2a0f1c" stroke-width="5"/><path d="M104 -14C118 -20 138 -16 147 -8C148 12 138 22 126 22C112 22 103 8 104 -14Z" fill="#2a0f1c"/>' },
  { id: 'payaso', n: 'Nariz de payaso', z: 'cara', s: '<circle cx="100" cy="20" r="16" fill="#d9361c"/><circle cx="94" cy="14" r="5" fill="#fff" opacity=".7"/>' },
  { id: 'antifaz', n: 'Antifaz de leyenda', z: 'cara', t: 1, s: '<path fill-rule="evenodd" d="M32 -16C60 -28 84 -22 100 -13C116 -22 140 -28 168 -16C168 14 142 26 122 21C110 18 106 11 100 11C94 11 90 18 78 21C58 26 32 14 32 -16ZM75 -14A14 14 0 1 0 75 14A14 14 0 1 0 75 -14ZM125 -14A14 14 0 1 0 125 14A14 14 0 1 0 125 -14Z" fill="#ffc72e"/><path d="M100 -10L104 -2L100 6L96 -2Z" fill="#d9361c"/>' },
  { id: 'bufanda', n: 'Bufanda', z: 'cuerpo', s: '<path d="M62 158C80 168 120 168 138 158L140 174C120 184 80 184 60 174Z" fill="#ffc72e"/><path d="M112 174L130 170L134 208L114 210Z" fill="#dc9d00"/><path d="M114 198L133 196V201L114 203Z" fill="#fff"/>' },
  { id: 'pajarita', n: 'Pajarita', z: 'cuerpo', s: '<path d="M100 172L76 160V186ZM100 172L124 160V186Z" fill="#d9361c"/><path d="M100 172L76 186V178ZM100 172L124 186V178Z" fill="#9c220e"/><circle cx="100" cy="172" r="7" fill="#ff7b61"/>' },
  { id: 'rayas', n: 'Camiseta de rayas', z: 'cuerpo', torso: 1, s: '<path d="M40 150H160V166H40ZM40 180H160V194H40ZM40 208H160V222H40Z" fill="#d9361c"/><path d="M40 166H160V180H40ZM40 194H160V208H40Z" fill="#fff"/>' },
  { id: 'tirantes', n: 'Tirantes', z: 'cuerpo', torso: 1, s: '<path d="M40 204H160V230H40Z" fill="#6b3a1c"/><path d="M80 150H90V210H80ZM110 150H120V210H110Z" fill="#6b3a1c"/><circle cx="85" cy="206" r="4" fill="#ffe14a"/><circle cx="115" cy="206" r="4" fill="#ffe14a"/>' },
  { id: 'capa', n: 'Capa de campeón', z: 'cuerpo', t: 1, detras: '<path d="M66 156H134C152 180 166 210 174 236C150 228 128 244 100 234C72 244 50 228 26 236C34 210 48 180 66 156Z" fill="#7a1fa8"/><path d="M134 156C152 180 166 210 174 236C160 232 148 234 136 236C140 208 134 180 124 156Z" fill="#5a1280"/>', s: '<path d="M66 156C84 168 116 168 134 156L136 166C116 178 84 178 64 166Z" fill="#7a1fa8"/><circle cx="100" cy="171" r="8" fill="#ffc72e"/>' },
  { id: 'medalla', n: 'Medalla de plata', z: 'cuerpo', t: 2, s: '<path d="M74 156L96 186L102 180L84 156ZM126 156L104 186L98 180L116 156Z" fill="#2450e0"/><circle cx="100" cy="192" r="15" fill="#c9d0d8"/><circle cx="100" cy="192" r="9.500" fill="#97a1ad"/>' },
  { id: 'flotador', n: 'Flotador', z: 'cuerpo', t: 2, s: '<path d="M34 204C34 188 166 188 166 204C166 230 34 230 34 204Z" fill="#fff"/><path d="M34 204C34 198 44 195 56 194L62 219C44 216 34 211 34 204ZM86 192H114L112 224H88ZM166 204C166 198 156 195 144 194L138 219C156 216 166 211 166 204Z" fill="#d9361c"/>' }
];
const ropa = id => ROPA.find(r => r.id === id);
const icono = s => `<svg viewBox="0 0 64 64" aria-hidden="true">${s}</svg>`;
const OBJETOS = {
  bocata: { n: 'Bocadillo', d: 'Recuperas 45 de vida', s: '<path d="M6 30C6 14 58 14 58 30Z" fill="#dc9d4a"/><path d="M4 32H60L54 40H48L42 36L34 41L26 36L18 41L10 38Z" fill="#2a9c4c"/><path d="M8 42H56V46C56 54 8 54 8 46Z" fill="#c07f30"/>' },
  escudo: { n: 'Tapa de olla', d: 'Paras el golpe entero', s: '<circle cx="32" cy="32" r="26" fill="#97a1ad"/><circle cx="32" cy="32" r="19" fill="#c9d0d8"/><circle cx="32" cy="32" r="7" fill="#2a0f1c"/>' },
  petardo: { n: 'Petardo', d: 'Quitas 32 seguro', s: '<path d="M22 26H42V58H22Z" fill="#d9361c"/><path d="M22 34H42V40H22Z" fill="#ffe14a"/><path d="M32 26C32 16 40 18 42 10" stroke="#2a0f1c" stroke-width="4" fill="none"/><path d="M42 2L45 8L52 8L46 12L48 19L42 14L36 18L38 11L33 7L40 7Z" fill="#ff9b52"/>' },
  cafe: { n: 'Café triple', d: 'Tu próximo ataque pega el doble', s: '<path d="M10 22H46V42C46 54 38 58 28 58C18 58 10 54 10 42Z" fill="#fff"/><path d="M10 22H46V30H10Z" fill="#6b3a1c"/><path d="M46 28C60 26 60 46 45 46" fill="none" stroke="#fff" stroke-width="5"/><path d="M20 16C16 10 24 8 20 2M34 16C30 10 38 8 34 2" fill="none" stroke="#97a1ad" stroke-width="4" stroke-linecap="round"/>' },
  espejo: { n: 'Espejo de bolsillo', d: 'Le devuelves casi todo su golpe', s: '<path d="M28 40H36V62H28Z" fill="#c8762b"/><circle cx="32" cy="24" r="22" fill="#c8762b"/><circle cx="32" cy="24" r="16" fill="#c9f1ff"/><path d="M22 26L34 12M28 32L42 16" stroke="#fff" stroke-width="4" stroke-linecap="round"/>' },
  platano: { n: 'Piel de plátano', d: 'Se resbala y casi no te da', s: '<path d="M30 14H36L38 28C54 32 60 46 58 56C48 52 42 46 36 38C36 50 30 58 20 60C18 48 22 40 28 32C20 36 12 36 4 32C10 24 20 22 29 26Z" fill="#ffe14a"/><path d="M38 28C54 32 60 46 58 56C52 46 46 38 35 32Z" fill="#dc9d00"/><path d="M30 10H36V16H30Z" fill="#6b3a1c"/>' }
};
const HABILIDADES = {
  piel: { n: 'Piel dura', d: 'Recibes un 12 % menos de daño', s: '<path d="M32 4L56 12V32C56 46 46 56 32 61C18 56 8 46 8 32V12Z" fill="#d9361c"/><path d="M32 4L56 12V32C56 46 46 56 32 61Z" fill="#a8260f"/>' },
  ojo: { n: 'Ojo de lince', d: 'Pegas aún más a quien es débil contra ti', s: '<path d="M4 32C16 12 48 12 60 32C48 52 16 52 4 32Z" fill="#2450e0"/><circle cx="32" cy="32" r="12" fill="#ffe14a"/><ellipse cx="32" cy="32" rx="3.500" ry="11" fill="#2a0f1c"/>' },
  furia: { n: 'Último aliento', d: 'Con poca vida pegas mucho más fuerte', s: '<path d="M34 4C38 18 54 24 52 42C50 54 42 60 32 60C20 60 12 52 12 40C12 30 20 26 22 16C28 20 30 24 30 28C34 22 36 14 34 4Z" fill="#ff7a2e"/><path d="M33 32C36 40 42 42 41 49C40 55 36 58 32 58C26 58 22 54 23 48C24 42 30 40 33 32Z" fill="#ffe14a"/>' },
  madruga: { n: 'Madrugador', d: 'En el primer asalto vas antes y pegas un 40 % más', s: '<circle cx="32" cy="36" r="22" fill="#d9361c"/><circle cx="32" cy="36" r="16" fill="#fff"/><path d="M32 26V36L40 41" stroke="#2a0f1c" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M8 18C8 8 18 6 24 10ZM56 18C56 8 46 6 40 10Z" fill="#ffc72e"/>' },
  calma: { n: 'Sangre fría', d: 'Quemaduras, temblores y mareos te duran menos', s: '<path d="M32 4C44 22 52 30 52 42C52 54 44 61 32 61C20 61 12 54 12 42C12 30 20 22 32 4Z" fill="#8fd9f2"/><path d="M32 20V54M18 30L46 46M46 30L18 46" stroke="#fff" stroke-width="4" stroke-linecap="round"/>' },
  vampiro: { n: 'Chupóptero', d: 'Recuperas una quinta parte del daño que haces', s: '<path d="M6 20C18 12 46 12 58 20C56 44 44 54 32 54C20 54 8 44 6 20Z" fill="#6e1b2e"/><path d="M16 19L22 38L28 18ZM48 19L42 38L36 18Z" fill="#fff"/><path d="M42 42C46 48 47 52 42 54C37 52 38 48 42 42Z" fill="#d9361c"/>' }
};
// Diez niveles por entrenamiento. La recompensa no se enseña hasta superarlo.
const ESCALERA = { fue: ['casco', 'bocata', 'cinta', 'piel', 'rayas', 'parche', 'cafe', 'vikingo', 'madruga', 'poncho'], int: ['redondas', 'escudo', 'gorra', 'ojo', 'pajarita', 'payaso', 'espejo', 'monoculo', 'calma', 'corbata'], mot: ['gorro', 'petardo', 'sol', 'furia', 'bufanda', 'tirantes', 'platano', 'auriculares', 'vampiro', 'alas'] };
const verRopa = r => `<svg viewBox="${{ cabeza: '0 -20 200 110', cara: '20 -34 160 90', cuerpo: '20 146 160 92' }[r.z]}" aria-hidden="true">${r.detras || ''}${r.torso ? `<svg x="55" y="150" width="90" height="72" viewBox="55 150 90 72">${r.s}</svg>` : r.s}</svg>`;
function premioInfo(id) {
  if (ropa(id)) return { tipo: 'Prenda nueva', n: ropa(id).n, d: 'Póntela en el Armario', ico: verRopa(ropa(id)) };
  if (OBJETOS[id]) return { tipo: 'Objeto nuevo', ...OBJETOS[id], ico: icono(OBJETOS[id].s) };
  return { tipo: 'Ventaja nueva', ...HABILIDADES[id], ico: icono(HABILIDADES[id].s) };
}

let clipN = 0;
// animo: 'feliz' | 'normal' | 'triste' | 'duerme' | 'esfuerzo' · soloCara recorta el dibujo a la cabeza
function bicho(c, animo = 'normal', vivo = false, soloCara = false) {
  const l = c.look, w = c.puesto || {}, id = 'k' + (++clipN), k = PIEL[l.piel], d = oscuro(k, .76), h = PELO[l.cpelo], hd = oscuro(h, .72), t = TELA[l.tela], td = oscuro(t, .74);
  const [forma, an, dy] = CABEZAS[l.cab], esc = (v, a = .6, b = 1.4) => a + (b - a) * v / 10;
  const enc = s => s ? `<g transform="translate(${100 - 100 * an} ${dy}) scale(${an} 1)">${s}</g>` : '';
  const en = (cy, e, s) => `<g transform="translate(${100 - 100 * e} ${cy}) scale(${e})">${s}</g>`;
  const pone = z => ropa(w[z]) || null, gorro = pone('cabeza'), cara = pone('cara'), cu = pone('cuerpo');
  const [atras, delante] = PELOS[l.pelo](h, hd), tapado = gorro && !gorro.aire && !['cinta', 'corona'].includes(gorro.id);
  const sep = 17 + l.sojo * 1.6, yo = 90 + l.aojo * 2, eo = esc(l.tojo, .65, 1.25), yn = yo + 22, yb = Math.max(yn + 8, 124 + l.aboca * 1.6), eb = esc(l.tboca, .6, 1.3);
  const ojo = lado => { const x = 100 + lado * sep; return `<g transform="translate(${x} ${yo}) scale(${eo})">${animo === 'duerme' ? linea('M-12 0C-7 8 7 8 12 0', N, 5) : OJOS[l.ojo](0, IRIS[l.cojo], lado)}</g>`; };
  const boca = animo === 'duerme' ? `<ellipse cx="100" cy="0" rx="6" ry="5" fill="#6e1b2e"/>` : animo === 'triste' ? BOCAS[9]() : BOCAS[l.boca]();
  const [ho, ca] = CUERPOS[l.cuerpo], torso = `M${100 - ho} 152H${100 + ho}C${100 + ho + 7} 170 ${100 + ca + 5} 190 ${100 + ca} 214C${100 + ca / 2} 222 ${100 - ca / 2} 222 ${100 - ca} 214C${100 - ca - 5} 190 ${100 - ho - 7} 170 ${100 - ho} 152Z`;
  const gordo = l.cuerpo === 3 ? 17 : l.cuerpo === 0 ? 9 : 12, sube = animo === 'esfuerzo' ? 148 : 204;
  const pierna = ca * .5, brazo = espejo(linea(`M${100 - ho + 2} 164C${100 - ho - 22} 172 ${100 - ho - 26} 184 ${100 - ho - 24} ${sube}`, k, gordo));
  return `<svg class="bicho${vivo ? ' vivo' : ''}${soloCara ? ' cara' : ''}" viewBox="${soloCara ? '-6 -22 212 200' : '0 -20 200 270'}" style="--parp:${d}" aria-hidden="true">
${soloCara ? '' : `<ellipse cx="100" cy="242" rx="62" ry="8" fill="${N}" opacity=".28"/>`}<g class="cuerpo">${cu?.detras || ''}
${linea(`M${100 - pierna} 212V234M${100 + pierna} 212V234`, oscuro(k, .9), 14)}<ellipse cx="${96 - pierna}" cy="238" rx="14" ry="8" fill="${N}"/><ellipse cx="${104 + pierna}" cy="238" rx="14" ry="8" fill="${N}"/>
${enc(atras)}${brazo}<clipPath id="${id}t"><path d="${torso}"/></clipPath><path d="${torso}" fill="${t}"/><g clip-path="url(#${id}t)">${cu?.torso ? cu.s : ''}<path d="M${108 + ho * .3} 150H170V230H92C112 210 118 180 ${108 + ho * .3} 150Z" fill="${cu?.torso ? N : td}" opacity="${cu?.torso ? .18 : 1}"/><ellipse cx="100" cy="154" rx="54" ry="13" fill="${N}" opacity=".22"/></g>${cu && !cu.torso ? cu.s : ''}
${enc(`<g transform="translate(0 ${100 - 100 * esc(l.tore, .8, 1.15)}) scale(1 ${esc(l.tore, .8, 1.15)})">${espejo(OREJAS[l.ore](k, d))}</g>`)}${tapado || l.extra === 3 ? '' : enc(EXTRAS[l.extra](d))}
<clipPath id="${id}"><path d="${forma}"/></clipPath><path d="${forma}" fill="${k}"/><g clip-path="url(#${id})"><path d="M184 30C176 104 140 150 40 158V176H200Z" fill="${d}" opacity=".55"/><ellipse cx="66" cy="62" rx="18" ry="9" fill="#fff" opacity=".4" transform="rotate(-32 66 62)"/></g>
${enc(MARCAS[l.marca](oscuro(k, .6)))}${enc(BARBAS[l.barba](h))}<g class="ojos" style="transform-origin:100px ${yo}px">${ojo(-1)}${ojo(1)}</g>
<g transform="translate(0 ${yo - 22 * eo - 3}) translate(100 0) scale(${sep / 25} 1) translate(-100 0)">${espejo(CEJAS[l.ceja](l.pelo && l.cpelo !== 5 ? hd : '#4a2a20'))}</g>
${en(yn, esc(l.tnar, .6, 1.5), NARICES[l.nar](oscuro(k, .66)))}${en(yb, eb, boca)}
${tapado ? '' : enc(delante)}${cara ? `<g transform="translate(${100 - 4 * sep} ${yo}) scale(${sep / 25} 1)">${cara.s}</g>` : ''}${gorro ? enc(gorro.s) : ''}${l.extra === 3 && !gorro ? enc(`<g transform="translate(0 -12)">${EXTRAS[3]()}</g>`) : ''}</g></svg>`;
}

const ICO = {
  fue: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M14 28C14 18 22 14 32 14C46 14 54 22 54 34C54 46 46 52 34 52H22C16 52 14 48 14 44Z" fill="#fff"/><path d="M14 30H34C40 30 40 40 34 40H20" stroke="#d9361c" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M26 15V28M38 15V27" stroke="#d9361c" stroke-width="3"/></svg>',
  int: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 8C18 8 11 18 11 28C11 38 20 40 22 48H42C44 40 53 38 53 28C53 18 46 8 32 8Z" fill="#fff"/><path d="M24 53H40M27 59H37" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M25 32L30 38L40 24" stroke="#2450e0" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  mot: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M36 6L14 36H29L25 58L50 26H34Z" fill="#fff"/></svg>'
};
