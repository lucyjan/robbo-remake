// Dwanascie pisanek, po jednej za kazdy sekret, i wytlaczanka na nie.
(function () {
  'use strict';
  const Robbo = (window.Robbo = window.Robbo || {});
  const { plotno, PALETA } = Robbo;
  const W = 22, H = 28;

  // Szerokosc jajka w wierszu j. Najszersze jest troche ponizej srodka.
  const szerokosc = (w, h, j) => {
    const t = (j + 0.5) / h, d = (t - 0.58) / (t < 0.58 ? 0.58 : 0.42);
    return Math.max(1, Math.round(w * Math.sqrt(Math.max(0, 1 - d * d))));
  };
  function jajko(p, x, y, w, h, kolor) {
    for (let j = 0; j < h; j++) { const s = szerokosc(w, h, j); p(x + Math.round((w - s) / 2), y + j, s, 1, kolor); }
  }
  const zet = (p, x, y, s, kolor) => { p(x, y, s, 1, kolor); p(x, y + s - 1, s, 1, kolor); for (let i = 1; i < s - 1; i++) p(x + s - 1 - i, y + i, 1, 1, kolor); };

  // Plyta CD: okragla, z teczowymi odblaskami rozchodzacymi sie od srodka.
  function plyta(p) {
    const TECZA = ['#ff5a78', '#ffb13d', '#ffe14d', '#8cf26a', '#7ff4ff', '#8aa4ff', '#ff9cf4'];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const dx = x - 10.5, dy = y - 15, d = Math.hypot(dx, dy);
      if (d > 9.6) continue;
      const kat = ((Math.atan2(dy, dx) / Math.PI) * 180 + 360 + 60) % 180; // po obu stronach srodka tak samo
      const odblask = kat < 77 ? TECZA[Math.floor(kat / 11)] : '#d4d8e6';
      p(x, y, 1, 1, d < 1.7 ? '#28306a' : d < 3.3 ? '#f4f6fc' : d < 4.2 ? '#8a90a8' : d > 8.8 ? '#f4f6fc' : odblask);
    }
  }
  const DROBNE = { E: '111100110100111', R: '110101110101101', O: '111101101101111', 6: '111100111101111', '/': '001001010100100', 4: '101101111001001' }; // 3x5
  const drobne = (p, tekst, x, y, kolor) => [...tekst].forEach((z, n) => [...DROBNE[z]].forEach((bit, i) => { if (bit === '1') p(x + n * 4 + (i % 3), y + Math.floor(i / 3), 1, 1, kolor); }));
  // Grube litery i splaszczona plyta pod nimi, 17x13.
  const GRUBE = { D: ['####.', '##.##', '##.##', '##.##', '##.##', '####.'], V: ['##.##', '##.##', '##.##', '##.##', '.###.', '..#..'] };
  function dvd(p, x, y, kolor) {
    [...'DVD'].forEach((z, n) => GRUBE[z].forEach((w, b) => [...w].forEach((c, a) => { if (c === '#') p(x + n * 6 + a, y + b, 1, 1, kolor); })));
    [[4, 9], [1, 15], [0, 17], [1, 15], [4, 9]].forEach(([od, ile], b) => p(x + od, y + 8 + b, ile, 1, kolor));
    p(x + 7, y + 10, 3, 1, '#0c1024');
  }
  // Grube GIL przez cale jajko, 19x11. Srodek litery I wypada w polowie jajka. Kolory co dwa wiersze.
  const ROZ = ['#ffd0f8', '#ffb0f4', '#ff9cf4', '#ffb060', '#ffd24d', '#ffe14d'], CHROM = ['#ffffff', '#e0f8ff', '#bff0ff', '#6ab8e8', '#9fe8ff', '#7ff4ff'];
  const gil = (p) => {
    p(2, 0, 5, 2); p(1, 1, 2, 9); p(2, 9, 5, 2); p(6, 6, 2, 4); p(5, 5, 3, 2); p(6, 1, 2, 2);
    p(9, 0, 4, 2); p(10, 2, 2, 7); p(9, 9, 4, 2);
    p(14, 0, 2, 11); p(16, 9, 5, 2);
  };

  // nazwa: [kolor tla, kolor dodatkowy, wzor(p)]. Kolejnosc to miejsca w wytlaczance.
  const WZORY = {
    dyskietka: ['#2a3f92', '#f4f0e0', (p) => { p(7, 2, 9, 7, '#aab0c4'); p(12, 3, 2, 5, '#2a3f92'); p(4, 12, 14, 11, '#f4f0e0'); p(4, 12, 14, 2, '#ff5a78'); p(6, 17, 10, 1, '#1c2350'); p(6, 20, 7, 1, '#1c2350'); }],
    turbo: ['#ffb13d', '#8cf26a', (p) => { p(0, 8, 22, 12, '#0b140b'); p(0, 7, 22, 1, '#8a4a10'); p(0, 20, 22, 1, '#8a4a10'); for (const x of [4, 12]) { p(x, 10, 6, 1, '#8cf26a'); p(x, 10, 1, 8, '#8cf26a'); p(x, 13, 6, 1, '#8cf26a'); p(x + 5, 13, 1, 5, '#8cf26a'); p(x, 17, 6, 1, '#8cf26a'); } }],
    cd: ['#28306a', '#d4d8e6', plyta],
    reset: ['#1f3fc0', '#ffffff', (p) => { // niebieski ekran, trzy kropki za trzy nacisniecia
      drobne(p, 'ERROR', 1, 9, '#ffffff'); p(4, 17, 14, 1, '#c9d4ff'); p(4, 19, 10, 1, '#c9d4ff'); for (const x of [5, 10, 15]) p(x, 22, 2, 2, '#ff5a78');
    }],
    zamek: ['#a8324a', '#e8ebf5', (p) => { // okragly, srebrny zamek z dziurka od klucza
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const d = Math.hypot(x - 10.5, y - 14.5);
        if (d < 9.2) p(x, y, 1, 1, d > 7.7 ? '#1c0a12' : x + y > 30 ? '#b4bacd' : '#eef0f7');
      }
      p(9, 9, 4, 1, '#10142a'); p(8, 10, 6, 4, '#10142a'); p(9, 14, 4, 1, '#10142a'); p(10, 15, 2, 2, '#10142a'); p(9, 17, 4, 3, '#10142a');
    }],
    zasilanie: ['#c4b592', '#e03c3c', (p) => { // podswietlany wlacznik I/O
      p(4, 4, 14, 20, '#2c2a26'); p(5, 5, 12, 9, '#f04848'); p(5, 5, 12, 1, '#ff9a8a'); p(5, 15, 12, 8, '#9c1f2c');
      p(8, 6, 6, 1, '#ffffff'); p(10, 7, 2, 5, '#ffffff'); p(8, 12, 6, 1, '#ffffff');
      p(9, 16, 4, 1, '#ffffff'); p(8, 17, 1, 4, '#ffffff'); p(13, 17, 1, 4, '#ffffff'); p(9, 21, 4, 1, '#ffffff');
    }],
    ekran: ['#2f8f8a', '#c4b592', (p) => { // monitor CRT z biurka, w ktorym obraz wlasnie zapada sie do kreski
      p(2, 5, 18, 15, '#544a34'); p(2, 5, 17, 14, '#c4b592'); p(2, 5, 17, 1, '#f6f0e0'); p(2, 5, 1, 14, '#f6f0e0'); p(18, 6, 1, 13, '#8a7c5c');
      p(4, 7, 14, 9, '#544a34'); p(5, 8, 12, 7, '#0a0c16'); for (const [x, y] of [[5, 8], [16, 8], [5, 14], [16, 14]]) p(x, y, 1, 1, '#544a34'); // zaokraglone szklo
      p(6, 9, 2, 1, '#3a4058'); p(6, 11, 10, 1, '#ffffff'); p(9, 10, 4, 3, '#ffffff');
      p(10, 17, 1, 1, '#544a34'); p(12, 17, 1, 1, '#544a34'); p(15, 17, 2, 1, '#4cc23a');
      p(8, 20, 6, 2, '#8a7c5c'); p(4, 22, 14, 1, '#f6f0e0'); p(4, 23, 14, 1, '#c4b592'); p(4, 24, 14, 1, '#544a34');
    }],
    kawa: ['#d8953c', '#3c1f0e', (p) => { // kawa po polsku: w szklance z koszyczkiem, z fusami i odrobina mleka
      p(8, 2, 1, 2, '#ffffff'); p(9, 4, 1, 1, '#ffffff'); p(12, 1, 1, 2, '#ffffff'); p(13, 3, 1, 2, '#ffffff');
      p(5, 6, 12, 18, '#ffffff'); p(6, 6, 10, 17, '#cfe4ec'); p(6, 8, 10, 11, '#5c3216'); p(6, 8, 10, 2, '#fff6e0'); p(7, 10, 2, 1, '#c99a62'); p(12, 10, 3, 1, '#c99a62'); p(13, 11, 1, 2, '#8a5a30');
      p(6, 18, 10, 5, '#180a04'); p(8, 17, 1, 1, '#180a04'); p(11, 16, 1, 1, '#180a04'); p(14, 17, 1, 1, '#180a04');
      p(4, 14, 14, 1, '#f4f6fc'); p(4, 23, 14, 2, '#aab0c4'); for (const x of [4, 8, 13, 17]) p(x, 15, 1, 8, '#dfe3ee'); p(18, 15, 2, 1, '#dfe3ee'); p(19, 16, 1, 5, '#dfe3ee'); p(18, 21, 2, 1, '#dfe3ee');
    }],
    nuda: ['#28306a', '#7ff4ff', (p) => { zet(p, 5, 15, 7, '#7ff4ff'); zet(p, 11, 9, 5, '#bff9ff'); zet(p, 9, 4, 3, '#ffffff'); for (const [x, y] of [[4, 11], [17, 14], [15, 20], [6, 24], [16, 6]]) p(x, y, 1, 1, '#ffe14d'); }],
    wygaszacz: ['#0c1024', '#ff9cf4', (p) => { // logo jak z odtwarzacza DVD, ktore odbija sie od brzegow
      dvd(p, 3, 7, '#ff9cf4');
      for (const [x, y, k] of [[5, 3, '#7ff4ff'], [8, 4, '#7ff4ff'], [11, 5, '#7ff4ff'], [14, 4, '#7ff4ff'], [17, 3, '#7ff4ff'], [5, 22, '#ffe14d'], [8, 23, '#ffe14d'], [11, 24, '#ffe14d'], [14, 23, '#ffe14d'], [17, 22, '#ffe14d']]) p(x, y, 1, 1, k);
    }],
    pomoc: ['#ffe14d', '#b0202c', (p) => { // strona pomocy, ktorej nie ma
      const k = '#b0202c'; p(0, 3, 22, 2, '#7ff4ff'); p(0, 25, 22, 2, '#7ff4ff');
      p(8, 6, 6, 2, k); p(7, 7, 2, 3, k); p(13, 7, 2, 4, k); p(11, 11, 3, 1, k); p(10, 12, 2, 2, k); p(10, 15, 2, 2, k);
      drobne(p, '6/4', 6, 19, '#1c2350');
    }],
    loga: ['#4a1458', '#9fe8ff', (p) => { // jeden napis GIL: lewa polowa rozowo-zlota, prawa chromowa
      p(11, 0, 11, 28, '#0e2450'); p(10, 0, 2, 7, '#ffffff'); p(10, 22, 2, 6, '#ffffff');
      gil((x, y, w, h) => { for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) p(x + a, y + b + 9, 1, 1, (x + a < 11 ? ROZ : CHROM)[Math.floor((y + b) / 2)]); });
    }],
  };
  const SEKRETY = Object.keys(WZORY);

  // Co pokazuje etykieta po kliknieciu pisanki: [nazwa, opis w jednym albo dwoch wierszach]
  const OPISY = {
    dyskietka: ['FLOPPY EGG', '1.44 MB OF PURE CHOLESTEROL.'],
    turbo: ['TURBO EGG', 'HARD-BOILED IN 33 MHZ.'],
    cd: ['PARTY EGG', "IT WAS SOMEBODY'S BIRTHDAY.", 'PROBABLY.'],
    reset: ['FATAL EGGCEPTION', 'YOU WERE TOLD NOT TO PRESS IT.'],
    zamek: ['LOCKED EGG', 'THE CAT COULD NOT OPEN IT.'],
    zasilanie: ['POWER EGG', 'HAVE YOU TRIED TURNING IT OFF?'],
    ekran: ['BLIND EGG', 'BEST PLAYED WITH EYES CLOSED.'],
    kawa: ['COFFEE EGG', 'BLOOD PRESSURE: 486 / 97.'],
    nuda: ['LAZY EGG', 'YOU DID NOTHING.', 'WELL DONE!'],
    wygaszacz: ['BOUNCING EGG', 'IT NEVER HITS THE CORNER.'],
    pomoc: ['EGG 6/4', 'THIS EGG DOES NOT EXIST.'],
    loga: ['TWO-FACED EGG', 'YOU WATCHED THE INTRO.', 'FOUR TIMES.'],
  };

  // Pelna pisanka 22x28.
  const gotowe = new Map();
  function pisanka(nazwa) {
    if (gotowe.has(nazwa)) return gotowe.get(nazwa);
    const c = plotno(W, H), ctx = c.getContext('2d'), [tlo, , wzor] = WZORY[nazwa];
    const p = (x, y, w, h, kolor) => { ctx.fillStyle = kolor; ctx.fillRect(x, y, w, h); };
    jajko(p, 0, 0, W, H, tlo);
    ctx.globalCompositeOperation = 'source-atop'; // wzor nie wychodzi poza jajko
    wzor(p);
    for (let j = 0; j < H; j++) { // cien z prawej i z dolu
      const s = szerokosc(W, H, j), prawy = Math.round((W + s) / 2);
      p(prawy - 3, j, 3, 1, 'rgba(0, 0, 0, 0.22)'); p(prawy - 1, j, 1, 1, 'rgba(0, 0, 0, 0.25)');
    }
    p(0, H - 3, W, 3, 'rgba(0, 0, 0, 0.18)');
    p(3, 8, 1, 5, 'rgba(255, 255, 255, 0.55)'); p(4, 6, 1, 2, 'rgba(255, 255, 255, 0.55)'); p(5, 5, 1, 1, 'rgba(255, 255, 255, 0.55)');
    gotowe.set(nazwa, c);
    return c;
  }
  // Mala, na biurku. mala: [szerokosc, wysokosc]
  function pisankaNaBiurku(p, nazwa, x, y, w, h) {
    const [tlo, dodatek] = WZORY[nazwa];
    jajko(p, x, y, w, h, tlo);
    const pas = Math.round(h * 0.45), s = szerokosc(w, h, pas);
    p(x + Math.round((w - s) / 2), y + pas, s, Math.max(1, Math.round(h / 6)), dodatek);
    if (w > 6) { p(x + 3, y + 3, 1, 3, 'rgba(255, 255, 255, 0.7)'); p(x + w - 2, y + pas, 1, Math.round(h / 3), 'rgba(0, 0, 0, 0.25)'); }
  }

  // Druk bez obrysu, na papierze. Obsluguje S z kreska i Z z kropka.
  function druk(ctx, tekst, x, y, kolor, s = 1) {
    ctx.fillStyle = kolor;
    [...tekst].forEach((znak, i) => {
      const litera = { '\u015a': 'S', '\u017b': 'Z' }[znak] || znak, lx = x + i * 6 * s;
      for (let b = 0; b < 7; b++) for (let a = 0; a < 5; a++) if (Robbo.bitZnaku(litera, a, b)) ctx.fillRect(lx + a * s, y + b * s, s, s);
      if (znak === '\u017b') ctx.fillRect(lx + 2 * s, y - 2 * s, s, s);
      if (znak === '\u015a') { ctx.fillRect(lx + 3 * s, y - 3 * s, s, s); ctx.fillRect(lx + 2 * s, y - 2 * s, s, s); }
    });
  }
  const drukSrodek = (ctx, tekst, x, y, kolor, s = 1) => druk(ctx, tekst, Math.round(x - ((tekst.length * 6 - 1) * s) / 2), y, kolor, s);

  // Drobny druk malymi literami, tylko te znaki, ktore sa na etykiecie. Wiersze od gory: 2 na kreski, 5 na litere, 2 na ogonek.
  const MALE_LITERY = {
    s: '....|....|.###|#...|.##.|...#|###.', p: '....|....|###.|#..#|#..#|#..#|###.|#...|#...', o: '....|....|.##.|#..#|#..#|#..#|.##.',
    '\u017c': '..#.|....|####|..#.|.#..|#...|####', y: '....|....|#..#|#..#|#..#|#..#|.###|...#|.##.', '\u0107': '...#|..#.|.###|#...|#...|#...|.###',
    r: '...|...|#.#|##.|#..|#..|#..', z: '....|....|####|..#.|.#..|#...|####', e: '....|....|.##.|#..#|####|#...|.###', d: '...#|...#|.###|#..#|#..#|#..#|.###',
    k: '#...|#...|#..#|#.#.|##..|#.#.|#..#', '\u0144': '...#|..#.|###.|#..#|#..#|#..#|#..#', c: '....|....|.###|#...|#...|#...|.###', m: '.....|.....|####.|#.#.#|#.#.#|#.#.#|#.#.#',
    t: '.#.|.#.|###|.#.|.#.|.#.|.##', '.': '.|.|.|.|.|.|#', 2: '.##.|#..#|...#|..#.|.#..|#...|####',
    1: '.#.|##.|.#.|.#.|.#.|.#.|###', 9: '.##.|#..#|#..#|.###|...#|...#|.##.', 7: '####|...#|..#.|..#.|.#..|.#..|.#..', ' ': '..',
  };
  function drobnyDruk(ctx, tekst, x, y, kolor) {
    ctx.fillStyle = kolor;
    for (const znak of tekst) {
      const wiersze = MALE_LITERY[znak].split('|');
      wiersze.forEach((w, b) => [...w].forEach((c, a) => { if (c === '#') ctx.fillRect(x + a, y + b, 1, 1); }));
      x += wiersze[0].length + 1;
    }
  }


  const [PAPIER, JASNY, CIEMNY, GLEBOKI] = ['#92948b', '#b0b2a8', '#74766e', '#4c4e48'];
  function makulatura(p, x, y, w, h) { // powierzchnia z paproszkami, zawsze takimi samymi
    p(x, y, w, h, PAPIER);
    for (let i = 0; i < (w * h) / 26; i++) {
      const a = (i * 7919) % (w - 2), b = (i * 104729 + (i >> 3)) % (h - 1);
      p(x + a, y + b, 1 + (i % 2), 1, i % 3 ? CIEMNY : JASNY);
    }
  }

  // Mala na biurku, 34x24. otwarcie: 0 zamknieta, 1 otwarta. sa: ktore pisanki leza w srodku.
  // uchyl: o ile pikseli cos od srodka unosi zamkniete wieko.
  function wytlaczankaNaBiurku(p, otwarcie, sa, uchyl = 0) {
    const wieko = Math.round(9 * otwarcie);
    if (otwarcie < 0.5) {
      const g = -uchyl;
      if (uchyl) { p(2, 16 + g, 30, uchyl, '#0c0d0b'); if (uchyl > 2) for (const x of [9, 13]) { p(x, 16 + g + 1, 2, 2, '#ffffff'); p(x, 16 + g + 2, 1, 1, '#0c0d0b'); } }
      p(1, 10 + g, 32, 6, PAPIER); p(2, 9 + g, 30, 1, JASNY); p(1, 15 + g, 32, 1, CIEMNY);
      p(3, 10 + g, 19, 6, '#e9e4cf'); // etykieta
      [['J', 5], ['A', 9], ['J', 13], ['A', 17]].forEach(([z, x]) => {
        const c = (a, b, w, h) => p(x + a, b + g, w, h, '#b0202c');
        if (z === 'J') { c(2, 11, 1, 3); c(0, 13, 1, 1); c(0, 14, 3, 1); } else { c(0, 11, 3, 1); c(0, 12, 1, 3); c(2, 12, 1, 3); c(0, 13, 3, 1); }
      });
    } else {
      p(1, 13 - wieko, 32, wieko, CIEMNY); p(1, 13 - wieko, 32, 1, JASNY); p(1, 13, 32, 4, GLEBOKI);
      SEKRETY.forEach((nazwa, i) => { if (sa.includes(nazwa)) pisankaNaBiurku(p, nazwa, 2 + (i % 6) * 5, i < 6 ? 10 : 12, 5, 6); });
    }
    p(0, 16, 34, 6, PAPIER); p(0, 16, 34, 1, JASNY);
    for (let i = 0; i < 6; i++) { p(1 + i * 5.5, 18, 4, 4, CIEMNY); p(2 + i * 5.5, 18, 3, 3, PAPIER); }
    p(1, 22, 32, 2, 'rgba(0, 0, 0, 0.35)');
  }

  const gniazdo = (i) => [13 + (i % 6) * 36, i < 6 ? 89 : 134];
  const TRZASK = 0.42; // w ktorej chwili rozbijania peka skorupka
  function owal(p, cx, cy, rx, ry, kolor) {
    for (let y = -ry; y <= ry; y++) { const s = Math.round(rx * Math.sqrt(1 - (y / (ry + 0.5)) ** 2)); p(cx - s, cy + y, s * 2 + 1, 1, kolor); }
  }
  // Polowa skorupki, peknietej zygzakiem.
  function polowka(nazwa, gorna) {
    const c = plotno(W, H), ctx = c.getContext('2d'), obraz = pisanka(nazwa);
    for (let a = 0; a < W; a++) { const g = 13 + Math.abs((a % 6) - 3); if (gorna) ctx.drawImage(obraz, a, 0, 1, g, a, 0, 1, g); else ctx.drawImage(obraz, a, g, 1, H - g, a, g, 1, H - g); }
    return c;
  }
  // Rozbija pisanke jak do jajecznicy. x, y: jej miejsce, q: 0-1. Unosi sie i kladzie na boku, peka, srodek spada, a skorupki leca na boki.
  function rozbij(ctx, nazwa, x, y, q) {
    const unosi = Math.min(1, q / 0.3), gladko = unosi * unosi * (3 - 2 * unosi), s = Math.max(0, (q - TRZASK) / (1 - TRZASK)), trzesie = q > 0.3 && !s ? Math.round(Math.sin(q * 160)) : 0;
    const cx = x + 11 + trzesie, cy = y + 14 - gladko * 36, p = (a, b, w, h, kolor) => { ctx.fillStyle = kolor; ctx.fillRect(Math.round(a), Math.round(b), w, h); };
    const rysuj = (obraz, sx, sy, kat, ox, oy) => { ctx.save(); ctx.imageSmoothingEnabled = false; ctx.translate(Math.round(sx), Math.round(sy)); ctx.rotate(kat); ctx.drawImage(obraz, -ox, -oy); ctx.restore(); };
    if (!s) { rysuj(pisanka(nazwa), cx, cy, (-Math.PI / 2) * gladko, 11, 14); return; }
    const spada = cy + 1 + s * s * 190, dlugie = Math.round(4 + s * 5), waskie = Math.round(s * 2); // bialko sie rozciaga
    owal(p, cx, spada, 8 - waskie, dlugie + 1, '#cfc4a4'); owal(p, cx, spada, 7 - waskie, dlugie, '#fffdf2'); owal(p, cx, spada + 2, 4, 3, '#ffb81c'); p(cx - 2, spada, 2, 1, '#fff0a8');
    ctx.globalAlpha = 1 - Math.max(0, (s - 0.65) / 0.35);
    for (const strona of [-1, 1]) rysuj(polowka(nazwa, strona < 0), cx + strona * (6 + s * 46), cy - Math.sin(s * 2.4) * 16 + s * s * 60, -Math.PI / 2 + strona * s * 3.4, 11, strona < 0 ? 8 : 20);
    ctx.globalAlpha = 1;
  }

  // Krzywo przybita pieczatka. Jaj klasy A naprawde sie nie myje.
  // Pochyla sie schodkami, po pikselu na litere, zeby litery zostaly ostre.
  function pieczatka(ctx, x, y) {
    const TUSZ = '#2f3a78', schodek = (a) => 7 - Math.floor((a + 4) / 8);
    ctx.fillStyle = TUSZ;
    for (let a = 0; a < 63; a++) { const rog = a % 62 ? 0 : 1; ctx.fillRect(x + a, y + schodek(a) + rog, 1, 13 - 2 * rog); }
    [...'NIEMYTE'].forEach((litera, i) => druk(ctx, litera, x + 5 + i * 8, y + 3 + schodek(7 + i * 8), '#fff6d8'));
  }

  // Duza, otwarta, 236x186. Miejsce kazdej pisanki jest stale, a puste zostaje puste.
  // pekaja: funkcja, ktora dla numeru gniazda mowi, jak bardzo rozbita jest pisanka (0-1).
  // wskazana: nazwa pisanki, ktorej opis jest na etykiecie. uniesienie: o ile pikseli wystaje z gniazda.
  function wytlaczankaOtwarta(ctx, otwarcie, sa, { pekaja = () => 0, wskazana = null, uniesienie = 0 } = {}) {
    const p = (x, y, w, h, kolor) => { ctx.fillStyle = kolor; ctx.fillRect(x, y, w, h); };
    const gora = Math.round(78 - 72 * otwarcie), wys = 80 - gora;
    ctx.save();
    ctx.beginPath(); ctx.rect(0, gora, 236, wys); ctx.clip();
    makulatura(p, 10, 6, 216, 76);
    p(10, 6, 216, 2, JASNY); p(10, 6, 2, 76, JASNY); p(224, 6, 2, 76, CIEMNY); p(12, 78, 212, 4, CIEMNY);
    p(30, 14, 176, 58, 'rgba(0, 0, 0, 0.25)'); p(29, 13, 176, 58, '#ece6d0'); p(29, 13, 176, 3, '#b0202c'); p(29, 68, 176, 3, '#2c6a34');
    if (wskazana) { // szersza karteczka z opisem przyklejona na etykiecie
      const [nazwa, ...opis] = OPISY[wskazana];
      p(18, 13, 200, 58, '#fff6d8'); p(18, 13, 200, 3, WZORY[wskazana][0]); p(18, 68, 200, 3, WZORY[wskazana][0]);
      drukSrodek(ctx, nazwa, 118, 22, '#7a2a3c', 2);
      opis.forEach((wiersz, i) => drukSrodek(ctx, wiersz, 118, (opis.length > 1 ? 44 : 49) + i * 11, '#4a2812'));
    } else {
      drukSrodek(ctx, '\u015aWIE\u017bE JAJA', 117, 24, '#b0202c', 2);
      druk(ctx, 'ROLNIKA', 51, 41, '#2c6a34', 2);
      drobnyDruk(ctx, '12 szt.', 51, 59, '#5a5344');
      drobnyDruk(ctx, 'spo\u017cy\u0107 przed ko\u0144cem 1997', 89, 59, '#5a5344');
      pieczatka(ctx, 139, 38);
    }
    ctx.restore();

    p(16, 80, 204, 5, GLEBOKI); // zawias
    makulatura(p, 4, 84, 228, 98);
    p(4, 84, 228, 2, JASNY); p(4, 180, 228, 2, CIEMNY);
    SEKRETY.forEach((nazwa, i) => {
      const [x, y] = gniazdo(i);
      jajko(p, x, y + 5, 30, 36, CIEMNY); jajko(p, x + 2, y + 7, 26, 32, GLEBOKI);
      if (sa.includes(nazwa) && !pekaja(i)) ctx.drawImage(pisanka(nazwa), x + 4, y + 2 - (nazwa === wskazana ? uniesienie : 0));
      for (let j = 0; j < 13; j++) { // przedni brzeg gniazda zaslania dol jajka
        const s = szerokosc(30, 36, 23 + j), l = x + Math.round((30 - s) / 2);
        if (j > 1) p(l, y + 28 + j, s, 1, j < 4 ? JASNY : PAPIER); else { p(l, y + 28 + j, 4, 1, JASNY); p(l + s - 4, y + 28 + j, 4, 1, JASNY); }
      }
    });
    SEKRETY.forEach((nazwa, i) => { const [x, y] = gniazdo(i); if (sa.includes(nazwa) && pekaja(i) && pekaja(i) < 1) rozbij(ctx, nazwa, x + 4, y + 2, pekaja(i)); });
  }

  // Robot przebrany za krolika: uszy (jedno klapniete), bialy pyszczek z zebami, wasy i brzuszek.
  const KOLORY_KROLIKA = { a: '#0b0b14', b: '#ff9cf4', d: '#c53ac0', p: '#ffd9fa', w: '#ffffff', n: '#ff5a78', e: '#7ff4ff', f: '#23a7d8', g: '#ffe14d', h: '#ff6a55', j: '#8a8fa3', k: '#555a70', s: '#8a7c5c' };
  const KROLIK = [
    '...aa......aaa..',
    '..abba....abbba.',
    '..abppa..abpabba',
    '..abppa..abpaaba',
    '..abppa..abppaa.',
    '...abppa.abppa..',
    '...abppa.abppa..',
    '...abppa.abppa..',
    '....abbaabbba...',
    '...abbbbbbbbba..',
    '..abbwbbbbbbbda.',
    '..abaaaaaaaaada.',
    '..abaweaaaewada.',
    '..abafeaaaefada.',
    'ssabawwnnnwwadas',
    '..abbwwwnwwwbda.',
    'ss.abdwawawdda.s',
    '.aa.aawawaaa.aa.',
    'abdabbwwwwwdabda',
    'abdabggwwwhdabda',
    'adiabbwwwwwdadia',
    '.aa.adddddda.aa.',
    '..aajkjkjkjkaa..',
  ].map((w) => w.replace(/i/g, 'd'));

  // Zwykla pisanka 18x23: 0 paski, 1 kropki, 2 zygzak, 3 kratka.
  function zwykla(nr) {
    const c = plotno(18, 23), ctx = c.getContext('2d'), [tlo, k1, k2] = [['#ff7a8c', '#ffffff', '#ffe14d'], ['#5aa8e8', '#ffffff', '#ffe14d'], ['#ffd24d', '#e0483c', '#ffffff'], ['#7cc85a', '#ffffff', '#ff9cf4']][nr];
    const p = (x, y, w, h, kolor) => { ctx.fillStyle = kolor; ctx.fillRect(x, y, w, h); };
    jajko(p, 0, 0, 18, 23, tlo);
    ctx.globalCompositeOperation = 'source-atop';
    if (nr === 0) { p(0, 6, 18, 2, k1); p(0, 10, 18, 4, k2); p(0, 16, 18, 2, k1); }
    if (nr === 1) for (let y = 3; y < 23; y += 4) for (let x = (y % 8 === 3 ? 2 : 5); x < 18; x += 6) p(x, y, 2, 2, y % 8 === 3 ? k1 : k2);
    if (nr === 2) for (let x = 0; x < 18; x++) { const z = Math.abs((x % 6) - 3); p(x, 7 + z, 1, 2, k1); p(x, 12 + z, 1, 2, k2); }
    if (nr === 3) { for (const y of [6, 11, 16]) p(0, y, 18, 1, k1); for (const x of [4, 9, 14]) p(x, 0, 1, 23, k2); }
    for (let j = 0; j < 23; j++) { const s = szerokosc(18, 23, j); p(Math.round((18 + s) / 2) - 2, j, 2, 1, 'rgba(0, 0, 0, 0.22)'); }
    p(4, 6, 1, 4, 'rgba(255, 255, 255, 0.7)');
    return c;
  }
  // Obrocony obrazek z ostrymi pikselami.
  function przechylona(obraz, stopnie) {
    const { width: w, height: h } = obraz, bok = Math.ceil(Math.hypot(w, h)), c = plotno(bok, bok), ctx = c.getContext('2d'), kat = (stopnie * Math.PI) / 180, [co, si] = [Math.cos(kat), Math.sin(kat)];
    for (let y = 0; y < bok; y++) for (let x = 0; x < bok; x++) {
      const dx = x - bok / 2 + 0.5, dy = y - bok / 2 + 0.5, sx = Math.floor(dx * co + dy * si + w / 2), sy = Math.floor(dy * co - dx * si + h / 2);
      if (sx >= 0 && sx < w && sy >= 0 && sy < h) ctx.drawImage(obraz, sx, sy, 1, 1, x, y, 1, 1);
    }
    return c;
  }

  // Dyplom 336x240. data: tekst, np. 27 DEC 2026.
  function dyplom(ctx, data) {
    const p = (x, y, w, h, kolor) => { ctx.fillStyle = kolor; ctx.fillRect(x, y, w, h); }, sr = (t, y, k, s) => drukSrodek(ctx, t, 168, y, k, s);
    p(0, 0, 336, 240, '#8a5a2c'); p(3, 3, 330, 234, '#f4ecd0'); p(10, 10, 316, 220, '#b08a4a'); p(11, 11, 314, 218, '#f4ecd0');
    const nazwa = (n) => SEKRETY[n % SEKRETY.length], male = (n, x, y) => pisankaNaBiurku(p, nazwa(n), x, y, 9, 12);
    for (let i = 0; i < 16; i++) { male(i, 17 + i * 19.6, 15); male(i + 5, 17 + i * 19.6, 213); }
    for (let i = 0; i < 9; i++) { male(i + 3, 17, 35 + i * 20); male(i + 8, 311, 35 + i * 20); }
    sr('CERTIFICATE', 38, '#7a2a3c', 3); sr('OF THE GRAND EGG HUNTER', 66, '#4a2812');
    for (let x = 84; x < 252; x += 3) { const h = 2 + ((x * 7) % 5); p(x, 123 - h, 1, h, x % 2 ? '#4c9a3a' : '#6cb955'); p(x + 1, 121, 1, 2, '#3a7a2c'); } // trawa
    [[104, -24, 0], [131, -11, 1], [205, 12, 2], [232, 25, 3]].forEach(([x, kat, nr]) => { const j = przechylona(zwykla(nr), kat); ctx.drawImage(j, Math.round(x - j.width / 2), 122 - j.height + 5); });
    KROLIK.forEach((w, b) => [...w].forEach((z, a) => { if (z !== '.') p(152 + a * 2, 76 + b * 2, 2, 2, KOLORY_KROLIKA[z]); }));
    sr('YOU FOUND ALL 12 SECRETS OF THIS MACHINE.', 127, '#4a2812'); sr('THE ROBOT IS PROUD. HE EVEN GREW EARS.', 139, '#4a2812');
    for (const [x, gora, dol] of [[60, data, 'DATE'], [192, 'ROBBO', 'CHIEF ROBOT']]) { drukSrodek(ctx, gora, x + 42, 157, '#1c2350'); p(x, 167, 84, 1, '#4a2812'); drukSrodek(ctx, dol, x + 42, 171, '#8a7c5c'); }
    sr('VOID IF YOU ALREADY HOLD THE CERTIFICATE', 188, '#b0404c'); sr('OF THE OFFICIAL SPOILER OF FUN.', 198, '#b0404c');
  }

  Robbo.pisanki = { SEKRETY, pisanka, pisankaNaBiurku, wytlaczankaNaBiurku, wytlaczankaOtwarta, gniazdo, dyplom, drukSrodek, TRZASK };
})();