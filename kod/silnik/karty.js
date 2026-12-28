// Karty graficzne z epoki: gotowy obraz gry przeliczony na 16 kolorow EGA, 4 kolory CGA albo jeden kolor Herculesa.
// Lezy na osobnym plotnie nad obrazem gry. VGA to obraz bez zmian.
(function () {
  'use strict';
  const Robbo = (window.Robbo = window.Robbo || {});
  const { ekran, plotno, ustawienia } = Robbo;
  const { W, H } = ekran;
  const zapis = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const piksel = ([r, g, b]) => ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0; // kolejnosc bajtow w ImageData
  const PROGI = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]; // kolejnosc zapalania kropek w kwadracie 4x4

  // rozrzut: jak mocno kropki mieszaja sasiednie kolory. jasniej: mnoznik przed doborem koloru
  const PALETOWE = {
    ega: { rozrzut: 60, jasniej: 1.05, kolory: ['#000000', '#0000aa', '#00aa00', '#00aaaa', '#aa0000', '#aa00aa', '#aa5500', '#aaaaaa', '#555555', '#5555ff', '#55ff55', '#55ffff', '#ff5555', '#ff55ff', '#ffff55', '#ffffff'] },
    cga: { rozrzut: 150, jasniej: 1.25, kolory: ['#000000', '#55ffff', '#ff55ff', '#ffffff'] },
  };
  const [SWIECI, ZGASZONY] = ['#4dff6a', '#04100a'].map((h) => piksel(zapis(h))); // zielony monitor
  const NAZWY = { vga: 'VGA', ega: 'EGA', cga: 'CGA', hercules: 'HERCULES' };

  // Wynik dla kazdego koloru liczy sie raz. Kolor wejsciowy ma po 5 bitow na skladowa.
  const skladowe = (i) => [i & 31, (i >> 5) & 31, i >> 10].map((v) => (v << 3) | (v >> 2));
  const tablice = new Map();
  function tablicaPalety({ rozrzut, jasniej, kolory }) {
    const paleta = kolory.map(zapis), wyjscie = paleta.map(piksel), t = new Uint32Array(16 << 15);
    for (let i = 0; i < 32768; i++) {
      const [r, g, b] = skladowe(i).map((v) => Math.min(255, v * jasniej)), tlo = Math.max(r, g, b) < 54; // ciemne tlo zostaje czarne
      for (let k = 0; k < 16; k++) {
        const o = ((k + 0.5) / 16 - 0.5) * rozrzut;
        let naj = Infinity, ktory = 0;
        if (!tlo) paleta.forEach((z, n) => { const d = 0.3 * (z[0] - r - o) ** 2 + 0.59 * (z[1] - g - o) ** 2 + 0.25 * (z[2] - b - o) ** 2; if (d < naj) { naj = d; ktory = n; } });
        t[(k << 15) | i] = wyjscie[ktory];
      }
    }
    return t;
  }
  // Hercules: dla kazdego koloru, ktore z 16 kropek kwadratu swieca
  function tablicaHerculesa() {
    const t = new Uint16Array(32768);
    for (let i = 0; i < 32768; i++) {
      const [r, g, b] = skladowe(i), l = (0.3 * r + 0.59 * g + 0.11 * b) / 255, jasno = l < 0.125 ? 0 : Math.min(1, l * 1.35) ** 0.85;
      PROGI.forEach((prog, k) => { if (jasno > (prog + 0.5) / 16) t[i] |= 1 << k; });
    }
    return t;
  }
  const tablica = (karta) => {
    if (!tablice.has(karta)) tablice.set(karta, karta === 'hercules' ? tablicaHerculesa() : tablicaPalety(PALETOWE[karta]));
    return tablice.get(karta);
  };

  const obraz = plotno(W, H), ctx = obraz.getContext('2d');
  obraz.id = 'karta';
  obraz.hidden = true;
  ekran.ctx.canvas.after(obraz);
  const zrodlo = plotno(W, H).getContext('2d', { willReadFrequently: true });
  let wynik = null, piksele = null;

  function rysuj(widac) {
    const { karta } = ustawienia, dziala = widac && karta !== 'vga' && karta in NAZWY;
    if (obraz.hidden === dziala) obraz.hidden = !dziala;
    if (!dziala) return;
    const x2 = karta === 'hercules' ? 2 : 1; // kropki Herculesa sa dwa razy drobniejsze niz piksele gry
    if (obraz.width !== W * x2 || !wynik) {
      Object.assign(obraz, { width: W * x2, height: H * x2 });
      wynik = ctx.createImageData(W * x2, H * x2);
      piksele = new Uint32Array(wynik.data.buffer);
    }
    zrodlo.drawImage(ekran.ctx.canvas, 0, 0);
    const we = new Uint32Array(zrodlo.getImageData(0, 0, W, H).data.buffer), t = tablica(karta);
    const kolor = (v) => ((v >> 3) & 31) | ((v >> 6) & 992) | ((v >> 9) & 31744);
    if (x2 === 1) {
      for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) piksele[i] = t[(PROGI[((y & 3) << 2) | (x & 3)] << 15) | kolor(we[i])];
    } else {
      for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) {
        const kropki = t[kolor(we[i])], o = y * 4 * W + x * 2, k = ((y & 1) << 3) | ((x & 1) << 1);
        piksele[o] = (kropki >> k) & 1 ? SWIECI : ZGASZONY;
        piksele[o + 1] = (kropki >> (k + 1)) & 1 ? SWIECI : ZGASZONY;
        piksele[o + 2 * W] = (kropki >> (k + 4)) & 1 ? SWIECI : ZGASZONY;
        piksele[o + 2 * W + 1] = (kropki >> (k + 5)) & 1 ? SWIECI : ZGASZONY;
      }
    }
    ctx.putImageData(wynik, 0, 0);
  }

  const kolejne = Object.keys(NAZWY);
  Robbo.karty = {
    rysuj,
    nazwa: () => NAZWY[ustawienia.karta] || NAZWY.vga,
    zmien(kierunek) { // monitor mruga, jak przy zmianie trybu
      ustawienia.karta = kolejne[(Math.max(0, kolejne.indexOf(ustawienia.karta)) + kierunek + kolejne.length) % kolejne.length];
      document.body.classList.add('zapala-sie');
      setTimeout(() => document.body.classList.remove('zapala-sie'), 350);
    },
  };
})();
