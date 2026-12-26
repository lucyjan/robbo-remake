// Sekwencja autora: szyld z klockow -> neon -> szyld jedzie do gory -> wieczor przy komputerze.
(function () {
  'use strict';
  const Robbo = (window.Robbo = window.Robbo || {});
  const { ekran, dzwiek, plotno, losPola, mieszaj, kolor32, DITHER, zakres } = Robbo;
  const { W, H } = ekran;
  const SZ = Robbo.oryginal.szyld(), PX = Math.round((W - SZ.w) / 2);
  const Y_START = 82, Y_GORA = 20;
  const plynnie = (p) => p * p * (3 - 2 * p);

  const JASNE = { 1: '#3c5cf0', 2: '#2fae4a', 3: '#23a7d8', 4: '#d02c38', 5: '#b03ac0', 6: '#c87830', 7: '#c9cddc', 8: '#6c7694', 9: '#7488ff', 10: '#8cf26a', 11: '#7ff4ff', 12: '#ff6a55', 13: '#ff9cf4', 14: '#ffe14d' };
  const TECZA = ['#ff6a55', '#f0a020', '#ffe14d', '#8cf26a', '#23a7d8', '#5c80e0', '#c53ac0', '#ff9cf4'];
  const TECZA_CIEMNA = TECZA.map((k) => mieszaj(k, '#060818', 0.72));

  // Szyld z klockow: wypukle litery, liczone raz.
  const klocki = plotno(SZ.w, SZ.h);
  {
    const ctx = klocki.getContext('2d');
    const nr = (x, y) => (x < 0 || y < 0 || x >= SZ.w || y >= SZ.h ? 0 : SZ.mapa[y * SZ.w + x]);
    for (let y = 0; y < SZ.h; y++) for (let x = 0; x < SZ.w; x++) {
      const n = nr(x, y);
      if (!n) continue;
      const baza = JASNE[SZ.kolory[n]];
      ctx.fillStyle = n === 11 ? '#0a0c18'
        : nr(x, y - 1) !== n || nr(x - 1, y) !== n ? mieszaj(baza, '#ffffff', 0.6)
          : nr(x, y + 1) !== n || nr(x + 1, y) !== n ? mieszaj(baza, '#000020', 0.55)
            : losPola(x, y, 9) > 0.86 ? mieszaj(baza, '#000020', 0.22) : baza;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  // Neon: kolory plyna przez litery. doK: ile kolumn juz sie zmienilo.
  const T32 = TECZA.map(kolor32), C32 = TECZA_CIEMNA.map(kolor32), TLO32 = kolor32('#141a3c');
  const neonowy = plotno(SZ.w, SZ.h), neonDane = new ImageData(SZ.w, SZ.h), neon32 = new Uint32Array(neonDane.data.buffer);
  function neon(ctx, y0, t, doK) {
    for (let y = 0; y < SZ.h; y++) for (let x = 0; x < SZ.w; x++) {
      const k = y * SZ.w + x, n = SZ.mapa[k];
      if (!n) continue;
      const i = Math.floor((((x + y * 1.5) / 18 - t / 260) % 8 + 8) % 8);
      neon32[k] = n === 11 ? T32[i] : (x + y) % 2 ? TLO32 : C32[i];
    }
    neonowy.getContext('2d').putImageData(neonDane, 0, 0);
    ctx.drawImage(neonowy, 0, 0, doK, SZ.h, PX, y0, doK, SZ.h);
  }

  // Zachod slonca nad blokami za oknem, liczony raz.
  const OKNO = { x: 14, y: 106, w: 76, h: 60 };
  const widok = plotno(OKNO.w, OKNO.h);
  {
    const ctx = widok.getContext('2d'), NIEBO = ['#141038', '#2a1a5c', '#5c2a78', '#a03c78', '#e0605c', '#ff9c48', '#ffd060'];
    for (let y = 0; y < OKNO.h; y++) for (let x = 0; x < OKNO.w; x++) {
      ctx.fillStyle = NIEBO[Math.min(6, Math.floor((y / 46) * 6 + DITHER[(y & 3) * 4 + (x & 3)]))];
      ctx.fillRect(x, y, 1, 1);
    }
    for (let i = 0; i < 14; i++) { ctx.fillStyle = i % 3 ? '#8c84c0' : '#ffffff'; ctx.fillRect(Math.floor(losPola(i, 1, 2) * OKNO.w), Math.floor(losPola(i, 2, 2) * 16), 1, 1); }
    [[0, 30, 17], [19, 22, 13], [40, 34, 22], [64, 26, 12]].forEach(([x, y, w], b) => {
      ctx.fillStyle = '#1a1230';
      ctx.fillRect(x, y, w, OKNO.h);
      for (let oy = y + 3; oy < OKNO.h - 3; oy += 5) for (let ox = x + 2; ox < x + w - 2; ox += 4) {
        ctx.fillStyle = losPola(ox, oy, b) > 0.55 ? '#ffd860' : '#2c2048';
        ctx.fillRect(ox, oy, 2, 2);
      }
    });
  }

  const tapeta = plotno(W, H);
  {
    const ctx = tapeta.getContext('2d');
    ctx.fillStyle = '#120e26';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#1c1638';
    for (let y = 100; y < 206; y++) for (let x = (y & 3) * 2; x < W; x += 8) ctx.fillRect(x, y, 1, 1);
  }

  const EKRAN = ['1111111111', '1   t  b 1', '1 11 1 z 1', '1 t  1 t 1', '1111   k 1', '1  t b   1', '1111111111'];
  // wlaczony: ms od wlaczenia monitora (ujemne: jeszcze ciemny).
  function pokoj(ctx, t, wlaczony) {
    const r = (x, y, w, h, k) => { ctx.fillStyle = k; ctx.fillRect(x, y, w, h); };
    const BEZ = ['#e8dcc0', '#c4b592', '#8a7c5c', '#544a34'];
    ctx.drawImage(tapeta, 0, 0);
    // okno
    r(OKNO.x - 3, OKNO.y - 3, OKNO.w + 6, OKNO.h + 6, '#6a4a34');
    ctx.drawImage(widok, OKNO.x, OKNO.y);
    r(OKNO.x + 37, OKNO.y, 2, OKNO.h, '#6a4a34'); r(OKNO.x - 5, OKNO.y + OKNO.h + 3, OKNO.w + 10, 3, '#8a6444');
    // biurko
    r(0, 206, W, 34, '#5c3a20'); r(0, 206, W, 2, '#a06a3c'); r(0, 222, W, 1, '#40260f');
    // monitor
    r(120, 112, 96, 78, BEZ[2]); r(120, 112, 96, 3, BEZ[0]); r(120, 115, 3, 75, BEZ[0]); r(123, 115, 90, 72, BEZ[1]);
    r(148, 190, 40, 8, BEZ[2]); r(136, 198, 64, 8, BEZ[1]); r(128, 120, 80, 60, '#05060c');
    if (wlaczony > 0 && wlaczony < 350) { // obraz rozjezdza sie z jednej linii
      const h = Math.max(1, Math.round((wlaczony / 350) ** 3 * 56));
      r(130, 150 - h / 2, 76, h, '#c8f4ff');
    } else if (wlaczony >= 350) {
      EKRAN.forEach((w, y) => [...w].forEach((z, x) => {
        const n = { 1: 'mur0-' + ((x * 7 + y * 3) % 4), b: 'blok', t: 'sruba0', z: 'krata', k: 'statek' + (Math.floor(t / 150) % 3) }[z];
        if (n) ekran.kafel(n, 124 + x * 8, 118 + y * 8, 0.5);
      }));
      const krok = Math.floor(t / 260) % 6;
      ekran.kafel('robot-' + (krok < 3 ? 'prawo' : 'lewo') + (Math.floor(t / 130) % 2), 132 + (krok < 3 ? krok : 5 - krok) * 8, 126, 0.5);
    }
    r(204, 183, 3, 2, wlaczony > 0 ? '#8cf26a' : '#f0a020');
    // komputer
    r(232, 134, 42, 72, BEZ[1]); r(232, 134, 42, 2, BEZ[0]); r(271, 136, 3, 70, BEZ[2]);
    r(237, 142, 28, 6, BEZ[2]); r(237, 143, 28, 1, BEZ[3]); r(237, 153, 28, 5, BEZ[2]); r(248, 155, 10, 1, BEZ[3]);
    r(238, 192, 4, 4, '#8cf26a'); r(246, 192, 4, 4, Math.floor(t / 90) % 3 ? '#a02020' : '#ff6a55');
    // kubek z para
    r(286, 192, 14, 14, '#c8202c'); r(286, 192, 14, 2, '#ff6a55'); r(300, 195, 4, 7, '#c8202c');
    for (let i = 0; i < 3; i++) r(290 + i * 3 + Math.round(Math.sin(t / 300 + i)), 186 - ((Math.floor(t / 120) + i * 3) % 7), 1, 2, '#8f96b4');
    // autor od tylu, z obwodka od swiatla ekranu
    const glowa = Math.round(Math.sin(t / 700)), blask = wlaczony > 0 ? '#7ff4ff' : '#2c2850';
    const owal = (cx, cy, rx, ry, k) => { for (let y = -ry; y <= ry && cy + y < H; y++) { const s = Math.round(rx * Math.sqrt(1 - (y / ry) ** 2)); r(cx - s, cy + y, s * 2, 1, typeof k === 'function' ? k(y) : k); } };
    owal(168, 240, 45, 43, blask); owal(168, 242, 45, 43, (y) => (((y % 6) + 6) % 6 < 3 ? '#7a2434' : '#5c1826'));
    r(161, 188, 14, 12, '#c88a64');
    owal(168 + glowa, 177, 16, 18, blask); owal(168 + glowa, 178, 16, 18, '#4a2c18');
    for (let i = 0; i < 26; i++) r(154 + glowa + Math.floor(losPola(i, 4, 4) * 28), 166 + Math.floor(losPola(i, 5, 4) * 22), 1, 4, i % 2 ? '#6c4426' : '#341d0e');
    r(150 + glowa, 177, 3, 7, '#c88a64'); r(183 + glowa, 177, 3, 7, '#c88a64');
  }

  // 0-2,8 s szyld z klockow, 2,8-3,8 s zmiana w neon, 4,6-5,8 s w gore, 5,4-7,0 s zapada wieczor, 7,4 s monitor.
  function sekwencja(ctx, t) {
    const wieczor = zakres((t - 5400) / 1600);
    if (wieczor > 0) {
      pokoj(ctx, t, t - 7400);
      if (wieczor < 1) { // rozjasnianie osmioma skokami, jak zmiana palety
        ctx.globalAlpha = 1 - Math.floor(wieczor * 8) / 8;
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, W, H);
        ctx.globalAlpha = 1;
      }
    }
    const gora = plynnie(zakres((t - 4600) / 1200)), y0 = Math.round(Y_START + (Y_GORA - Y_START) * gora);
    const granica = Math.round(zakres((t - 2800) / 1000) * SZ.w); // na lewo od niej jest juz neon
    ekran.tekstSrodek('PROGRAM BY', y0 - 14 - Math.round((1 - gora) * 6), granica > SZ.w / 2 ? '#ffe14d' : '#7ff4ff');
    if (granica < SZ.w) {
      for (let x = granica - (granica % 5); x < SZ.w; x += 5) {
        const p = zakres((t - 200 - x * 6) / 350);
        if (p > 0) ctx.drawImage(klocki, x, 0, 5, SZ.h, PX + x, y0 + Math.round((1 - p) ** 2 * -90), 5, SZ.h);
      }
    }
    if (granica > 0) {
      if (granica < SZ.w) { ctx.fillStyle = '#000000'; ctx.fillRect(PX, y0, granica, SZ.h); }
      neon(ctx, y0, t, granica);
      if (granica < SZ.w) { ctx.fillStyle = '#ffffff'; ctx.fillRect(PX + granica, y0 - 4, 2, SZ.h + 6); }
    }
  }

  class Autor extends Robbo.Film {
    constructor() {
      super({
        dlugosc: 14500,
        dalej: () => new Robbo.Tytul(),
        dzwieki: [
          ...Array.from({ length: 14 }, (_, i) => [420 + i * 82, 'klocek']),
          [2800, 'wiazka'], [4600, 'przejscie'], [5400, () => dzwiek.muzyka('tytul')], [7400, 'monitor'],
          ...Array.from({ length: 26 }, (_, i) => [8300 + i * 210 + losPola(i, 1, 1) * 160, 'stuk']).filter((_, i) => i % 7 !== 6),
        ],
      });
    }
    start() { dzwiek.muzyka(null); }
    obraz(ctx, t) { sekwencja(ctx, t); }
  }

  Robbo.Autor = Autor;
})();
