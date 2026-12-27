// Szablony nowych plansz i losowy labirynt.
(function () {
  'use strict';
  const Robbo = (window.Robbo = window.Robbo || {});
  const { KOLUMNY, WIERSZE } = Robbo;
  const { nowyPoziom } = Robbo.edytor;

  const POKOJE = [
    '111111111111111111111',
    '1r        1         1',
    '1         1       t 1',
    '1  t      b         1',
    '1         1         1',
    '1         1         1',
    '11111b11111111 111111',
    '1         1         1',
    '1         1      t  1',
    '1                   1',
    '1   t     1        k1',
    '1         1         1',
    '111111111111111111111',
  ];
  const MAGAZYN = [
    '111111111111111111111',
    '1r   b    b    b    1',
    '1    b    b    b  t 1',
    '1 bb   bb   bb   bb 1',
    '1    b    b    b    1',
    '1 t  b    b    b    1',
    '1 bb   bb   bb   bb 1',
    '1    b    b    b    1',
    '1    b  t b    b  t 1',
    '1 bb   bb   bb   bb 1',
    '1    b    b    b    1',
    '1 t  b    b    b   k1',
    '111111111111111111111',
  ];

  // Labirynt o korytarzach szerokosci jednego pola, za kazdym razem inny. Sruby leza w slepych zaulkach.
  function labirynt(los = Math.random) {
    const pola = Array.from({ length: WIERSZE }, () => Array(KOLUMNY).fill('1')), stos = [[1, 1]];
    pola[1][1] = ' ';
    while (stos.length) {
      const [x, y] = stos[stos.length - 1];
      const dalej = [[-2, 0], [2, 0], [0, -2], [0, 2]].filter(([dx, dy]) => pola[y + dy]?.[x + dx] === '1' && x + dx > 0 && y + dy > 0 && x + dx < KOLUMNY - 1 && y + dy < WIERSZE - 1);
      if (!dalej.length) { stos.pop(); continue; }
      const [dx, dy] = dalej[Math.floor(los() * dalej.length)];
      pola[y + dy / 2][x + dx / 2] = pola[y + dy][x + dx] = ' ';
      stos.push([x + dx, y + dy]);
    }
    const zaulki = [];
    for (let y = 1; y < WIERSZE - 1; y++) for (let x = 1; x < KOLUMNY - 1; x++) {
      const wyjsc = [[-1, 0], [1, 0], [0, -1], [0, 1]].filter(([dx, dy]) => pola[y + dy][x + dx] !== '1').length;
      if (pola[y][x] === ' ' && wyjsc === 1 && x + y > 2 && !(x === KOLUMNY - 2 && y === WIERSZE - 2)) zaulki.push([x, y]);
    }
    zaulki.sort(() => los() - 0.5).slice(0, 5).forEach(([x, y]) => { pola[y][x] = 't'; });
    pola[1][1] = 'r';
    pola[WIERSZE - 2][KOLUMNY - 2] = 'k';
    return pola.map((w) => w.join(''));
  }

  // [nazwa w tekstach, funkcja tworzaca poziom]
  Robbo.edytor.SZABLONY = [
    ['szablon-pusty', () => nowyPoziom()],
    ['szablon-pokoje', () => nowyPoziom([[...POKOJE]])],
    ['szablon-labirynt', () => nowyPoziom([labirynt()])],
    ['szablon-magazyn', () => nowyPoziom([[...MAGAZYN]])],
  ];
  Robbo.edytor.labirynt = labirynt;
})();
