// Wspolna paleta i pomocnicy do rysowania bitmap w kodzie.
(function () {
  'use strict';
  const Robbo = (window.Robbo = window.Robbo || {});

  const PALETA = {
    k: '#0b0b14', w: '#ffffff', g: '#c9cddc', G: '#8a8fa3', d: '#555a70', D: '#2e3144',
    y: '#ffe14d', Y: '#f0a020', n: '#a85a10',
    r: '#ff6a55', R: '#c8202c', q: '#6a0d1c',
    c: '#7ff4ff', C: '#23a7d8', b: '#1f5fb8', B: '#14306e',
    e: '#8cf26a', E: '#2ea043', f: '#12602f',
    m: '#ff9cf4', M: '#c53ac0', p: '#6e1a78',
  };

  // Powtarzalny "los", zeby grafika byla za kazdym razem identyczna.
  function los(ziarno) {
    let s = ziarno;
    return () => ((s = (s * 16807) % 2147483647) / 2147483647);
  }

  function plotno(w, h) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    return c;
  }

  // Powtarzalna liczba 0-1 dla danego miejsca na obrazku.
  function losPola(a, b, c) {
    const v = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453;
    return v - Math.floor(v);
  }

  // Progi mieszania pikseli w szachownice, jak na starych kartach graficznych. Indeks: (y & 3) * 4 + (x & 3).
  const DITHER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);

  function mieszaj(a, b, ile) {
    const x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16);
    return '#' + [16, 8, 0].map((s) => Math.round(((x >> s) & 255) * (1 - ile) + ((y >> s) & 255) * ile).toString(16).padStart(2, '0')).join('');
  }

  // Kolor '#rrggbb' jako liczba do Uint32Array nad ImageData.
  const liczby = new Map();
  function kolor32(hex) {
    if (!liczby.has(hex)) {
      const n = parseInt(hex.slice(1), 16);
      liczby.set(hex, (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0);
    }
    return liczby.get(hex);
  }

  Object.assign(Robbo, { PALETA, DITHER, los, losPola, plotno, mieszaj, kolor32 });
})();
