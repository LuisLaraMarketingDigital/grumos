// Los seis poderes. Cada uno gana a los dos siguientes de la lista, pierde con los dos anteriores y empata con el que queda.
// pod: ataque · efe: maña con efecto · sup: ataque final
const PODERES = {
  bra: { n: 'Brasa', c: '#c8320f', d: 'Pega fuerte y deja quemaduras.', pod: 'Soplo picante', efe: ['Chamuscón', 'Le quema 3 asaltos'], sup: 'Barbacoa total', gana: ['Derrite la escarcha', 'Quema el brote'],
    s: '<path d="M34 4C38 18 54 24 52 42C50 54 42 60 32 60C20 60 12 52 12 40C12 30 20 26 22 16C28 20 30 24 30 28C34 22 36 14 34 4Z" fill="#fff"/><path d="M33 32C36 40 42 42 41 49C40 55 36 58 32 58C26 58 22 54 23 48C24 42 30 40 33 32Z" fill="#ff9b52"/>' },
  esc: { n: 'Escarcha', c: '#1a6a9e', d: 'Frena al rival y a veces lo deja tieso.', pod: 'Cubitazo', efe: ['Tembleque', '3 asaltos lento, y a veces se queda tieso'], sup: 'Invierno entero', gana: ['Hiela el brote', 'Congela el charco'],
    s: '<path d="M32 4V60M8 18L56 46M56 18L8 46M24 8L32 16L40 8M24 56L32 48L40 56M8 28L18 24L16 13M56 36L46 40L48 51M56 28L46 24L48 13M8 36L18 40L16 51" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none"/>' },
  bro: { n: 'Brote', c: '#2b7a2e', d: 'Le roba vida al rival poco a poco.', pod: 'Ramazo', efe: ['Raíces pegajosas', 'Le roba vida 3 asaltos'], sup: 'Selva repentina', gana: ['Se bebe el charco', 'Raja el pedrusco'],
    s: '<path d="M32 60V30" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M32 34C30 14 16 8 4 10C4 26 14 36 32 34ZM32 30C34 14 46 6 60 8C60 24 50 34 32 30Z" fill="#fff"/>' },
  cha: { n: 'Charco', c: '#2450e0', d: 'Empapa al rival, que pega menos.', pod: 'Chapuzón', efe: ['Remojón', 'Pega un 35 % menos 3 asaltos'], sup: 'Marejada gorda', gana: ['Desgasta el pedrusco', 'Bajo el agua no hay estruendo'],
    s: '<path d="M32 4C44 22 54 30 54 42C54 54 44 61 32 61C20 61 10 54 10 42C10 30 20 22 32 4Z" fill="#fff"/><path d="M20 42C20 50 26 54 32 54" stroke="#7fb0ff" stroke-width="5" stroke-linecap="round" fill="none"/>' },
  ped: { n: 'Pedrusco', c: '#765434', d: 'Aguanta como nadie.', pod: 'Cantazo', efe: ['Coraza', 'Recibes un 40 % menos 3 asaltos'], sup: 'Desprendimiento', gana: ['El estruendo le rebota', 'Sepulta la brasa'],
    s: '<path d="M8 44L16 20L34 8L52 18L58 42L44 56H18Z" fill="#fff"/><path d="M34 8L30 28L58 42M30 28L8 44M30 28L18 56" stroke="#765434" stroke-width="3" fill="none"/>' },
  est: { n: 'Estruendo', c: '#7a3fce', d: 'Marea al rival, que falla y pierde energía.', pod: 'Berrido', efe: ['Pitido', 'Pierde 1 de energía y falla más 3 asaltos'], sup: 'Concierto', gana: ['Apaga la brasa de un soplo', 'Agrieta la escarcha'],
    s: '<path d="M6 24H18L34 10V54L18 40H6Z" fill="#fff"/><path d="M42 22C48 28 48 36 42 42M50 14C60 24 60 40 50 50" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none"/>' }
};
const TIPOS = Object.keys(PODERES), MAX_PODER = 10;
const vence = t => [1, 2].map(k => TIPOS[(TIPOS.indexOf(t) + k) % 6]), teme = t => [5, 4].map(k => TIPOS[(TIPOS.indexOf(t) + k) % 6]);
const eficacia = (t, contra) => vence(t).includes(contra) ? 1.25 : teme(t).includes(contra) ? .85 : 1;
// Experiencia necesaria para cada nivel, y lo que se aprende
const XP = [0, 3, 8, 15, 24, 35, 48, 63, 80, 99], NIVEL_EFE = 2, NIVEL_SUP = 3, NIVEL_APR = 5;
const nivelPoder = xp => XP.filter(x => xp >= x).length;
const ESTADOS = { quema: 'Quemado', frio: 'Tembloroso', raiz: 'Enraizado', mojado: 'Empapado', coraza: 'Con coraza', pitido: 'Mareado' };
const EFECTO = { bra: 'quema', esc: 'frio', bro: 'raiz', cha: 'mojado', ped: 'coraza', est: 'pitido' };
const icoPoder = t => `<svg class="icp" viewBox="0 0 64 64" style="background:${PODERES[t].c}" aria-hidden="true">${PODERES[t].s}</svg>`;
const chapa = (t, n) => `<span class="chapa" style="background:${PODERES[t].c}">${icoPoder(t)}${PODERES[t].n}${n ? ` ${n}` : ''}</span>`;
