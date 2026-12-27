// Obrazki w wyborze kampanii: okladki kampanii (duza liczba, a wokol niej rzeczy z gry), plansze graczy i edytor.
(function () {
  'use strict';
  const Robbo = (window.Robbo = window.Robbo || {});
  const { plotno, kafelNa, bitZnaku } = Robbo;
  const W = 126, H = 66;
  const M = 6, X = 28, Y = 15, GLEBIA = 3; // cyfry stoja na kazdej okladce w tym samym miejscu, M: punkt cyfry
  const ZERO = ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.']; // bez kreski z czcionki, bo w srodku stoi robot
  const CIEN = '#04050a', GWIAZDY = ['#3a4058', '#7a82a0', '#e8ebf5'];

  // rzeczy: [kafel, x, y]. Na podlodze y = 44, na cyfrze y = -1, w srodku zera x = 71 i y od 20 do 35.
  const OKLADKI = {
    97: {
      cyfry: ['#ffffff', '#7ff4ff', '#23a7d8'], bok: '#123a6a', niebo: ['#06070f', '#0a1030', '#0f1a4a'], mur: 0, ziarno: 5643,
      rzeczy: [['robot-prawo1', 63, -1], ['blok', 79, -1], ['statek0', 5, 44], ['sruba0', 104, 44]],
    },
    30: {
      cyfry: ['#ffffff', '#ff9cf4', '#c53ac0'], bok: '#5a1a6a', niebo: ['#06070f', '#1a0a30', '#3a1048'], mur: 3, ziarno: 5049, wZerze: '#12061f',
      rzeczy: [['przejscie0', 71, 35], ['robot-dol0', 71, 20], ['bomba0', 37, -1], ['teleportCD0', 5, 44], ['klucz7', 107, 44]],
    },
  };

  function okladka(liczba) {
    const { cyfry, bok, niebo, mur, ziarno, wZerze, rzeczy } = OKLADKI[liczba];
    const c = plotno(W, H), ctx = c.getContext('2d');
    const p = (x, y, w, h, kolor) => { ctx.fillStyle = kolor; ctx.fillRect(Math.floor(x), Math.floor(y), w, h); };
    const punkty = (rysuj) => [...liczba].forEach((znak, i) => {
      for (let y = 0; y < 7; y++) for (let x = 0; x < 5; x++) if (znak === '0' ? ZERO[y][x] === '#' : bitZnaku(znak, x, y)) rysuj(X + (i * 6 + x) * M, Y + y * M, y);
    });

    niebo.forEach((kolor, i) => p(0, i * (H / 3), W, H / 3, kolor));
    let s = ziarno;
    const los = () => (s = (s * 16807) % 2147483647) / 2147483647; // zawsze te same gwiazdy
    for (let i = 0; i < 40; i++) p(los() * W, los() * 44, 1, 1, GWIAZDY[Math.floor(los() * 3)]);
    for (let i = 0; i * 8 < W; i++) kafelNa(ctx, `mur${mur}-${(i * 3) % 4}`, i * 8, 60, 8);

    for (let g = GLEBIA + 2; g > 0; g--) punkty((x, y) => p(x + g, y + g, M, M, g > GLEBIA ? CIEN : bok));
    punkty((x, y, wiersz) => p(x, y, M, M, cyfry[wiersz < 2 ? 0 : wiersz < 5 ? 1 : 2]));
    if (wZerze) p(X + 7 * M, Y + M, 3 * M, 5 * M, wZerze);
    for (const [kafel, x, y] of rzeczy) kafelNa(ctx, kafel, x, y, 16);
    return c;
  }

  // Male obrazki 46 x 44: kratka planszy ma 8 pikseli.
  function obrazek(rysuj) {
    const c = plotno(46, 44), ctx = c.getContext('2d');
    rysuj((x, y, w, h, kolor) => { ctx.fillStyle = kolor; ctx.fillRect(x, y, w, h); }, (wiersze, x, y) => wiersze.forEach((wiersz, j) => wiersz.forEach((kafel, i) => {
      kafelNa(ctx, 'podloga' + ((i + j) % 2), x + i * 8, y + j * 8, 8);
      if (kafel) kafelNa(ctx, kafel, x + i * 8, y + j * 8, 8);
    })));
    return c;
  }
  // Trzy plansze jedna na drugiej.
  const obrazekPlansz = () => obrazek((p, plansza) => [['mur3-1', 'klucz7', 14, 0], ['mur2-1', 'bomba0', 7, 8], ['mur0-1', 'robot-dol0', 0, 16]].forEach(([m, rzecz, x, y]) => {
    p(x, y, 30, 26, '#7ff4ff');
    p(x + 1, y + 1, 29, 25, '#23a7d8');
    p(x + 1, y + 1, 28, 24, '#000000');
    plansza([[m, m, m], [m, rzecz, m], [m, m, m]], x + 3, y + 1);
  }));
  // Okno edytora jak w Windows 95, z kursorem.
  const KURSOR = ['#', '##', '#.#', '#..#', '#...#', '#....#', '#.....#', '#....###', '#..#.#', '#.# #.#', '##  #.#', '     #'];
  const obrazekEdytora = () => obrazek((p, plansza) => {
    const m = 'mur0-1';
    p(0, 0, 46, 44, '#000000'); p(0, 0, 45, 43, '#ffffff'); p(1, 1, 44, 42, '#808080'); p(1, 1, 43, 41, '#c0c0c0');
    p(3, 3, 40, 6, '#000080'); p(5, 5, 14, 1, '#ffffff'); p(37, 4, 5, 4, '#c0c0c0'); p(39, 5, 1, 2, '#000000');
    plansza([[m, m, m, m, m], [m, 'robot-prawo0', null, 'sruba0', m], [m, m, 'blok', 'statek0', m], [m, m, m, m, m]], 3, 9);
    KURSOR.forEach((wiersz, y) => [...wiersz].forEach((z, x) => { if (z !== ' ') p(27 + x, 26 + y, 1, 1, z === '#' ? '#000000' : '#ffffff'); }));
  });

  Object.assign(Robbo, { okladka, obrazekPlansz, obrazekEdytora });
})();
