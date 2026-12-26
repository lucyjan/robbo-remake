// Animacja logo studia: wektor z 1997 -> nalozona bitmapa -> obrot do widoku z przodu.
// Wierzcholki startuja dokladnie z ROBBO.PAS, a koncza na zwyklym napisie G.I.L. ze STUDIO rowno pod spodem.
(function () {
  'use strict';
  const Robbo = (window.Robbo = window.Robbo || {});
  const { plotno, losPola, kolor32, DITHER, zakres, miedzy } = Robbo;
  const { LOGO, studio, kreska, EGA } = Robbo.oryginal;
  const { W, H } = Robbo.ekran;
  const S = 0.5, DX = 8; // ekran 640x480 zmniejszony o polowe i wysrodkowany w 336
  const plynnie = (p) => p * p * (3 - 2 * p);

  // --- Model: [x, y z oryginalu, u, v, w]. u, v: miejsce na scianie z literami (v: 0 gora, 1 dol), w: 1 = tylna krawedz ---
  const kropka = (g, p, b) => ({ gora: g, przod: p, bok: b });
  const LITERY = [
    { znak: 'G', u: 0, sciany: [
      ['gora', [[60, 80, 0, 0, 1], [170, 68, 104, 0, 1], [200, 68, 104, 0, 0], [100, 80, 0, 0, 0]]],
      ['wnetrze', [[130, 140, 50, 0.4, 1], [170, 130, 104, 0.4, 1], [200, 130, 104, 0.4, 0], [145, 145, 50, 0.4, 0], [130, 145, 50, 0.4, 0.4]]],
      ['wnetrze', [[130, 175, 50, 0.58, 1], [141, 175, 50, 0.58, 0.3], [141, 205, 50, 0.8, 0.3], [130, 211, 50, 0.8, 1]]],
      ['gora', [[130, 226, 30, 0.8, 0], [130, 211, 30, 0.8, 0.4], [141, 205, 45, 0.8, 1], [175, 205, 74, 0.8, 0]]],
      ['cien', [[130, 145, 50, 0.4, 1], [145, 145, 50, 0.4, 0], [145, 175, 50, 0.58, 0], [130, 175, 50, 0.58, 1]]],
      ['przod', [[60, 80, 0, 0, 1], [100, 80, 0, 0, 0], [100, 280, 0, 1, 0], [60, 280, 0, 1, 1]]],
      ['bok', [[100, 80, 0, 0, 0], [200, 68, 104, 0, 0], [200, 99, 104, 0.2, 0], [130, 114, 30, 0.2, 0], [130, 226, 30, 0.8, 0], [175, 205, 74, 0.8, 0], [175, 165, 74, 0.58, 0], [145, 175, 50, 0.58, 0], [145, 145, 50, 0.4, 0], [200, 130, 104, 0.4, 0], [200, 223, 104, 1, 0], [100, 280, 0, 1, 0]]],
    ] },
    { znak: '.', u: 114, sciany: Object.entries(kropka(
      [[200, 182, 0, 0.8, 1], [200, 179, 4, 0.8, 1], [219, 171, 30, 0.8, 1], [246, 171, 30, 0.8, 0], [223, 182, 0, 0.8, 0]],
      [[200, 182, 0, 0.8, 1], [223, 182, 0, 0.8, 0], [223, 210, 0, 1, 0], [200, 210, 0, 1, 1]],
      [[223, 182, 0, 0.8, 0], [246, 171, 30, 0.8, 0], [246, 198, 30, 1, 0], [223, 210, 0, 1, 0]])) },
    { znak: 'I', u: 158, sciany: [
      ['gora', [[230, 60, 0, 0, 1], [257, 57, 30, 0, 1], [280, 57, 30, 0, 0], [257, 60, 0, 0, 0]]],
      ['przod', [[230, 60, 0, 0, 1], [257, 60, 0, 0, 0], [257, 191, 0, 1, 0], [246, 191, 0, 1, 0.4], [246, 171, 0, 0.85, 0.4], [230, 171, 0, 0.85, 1]]],
      ['bok', [[257, 60, 0, 0, 0], [280, 57, 30, 0, 0], [280, 179, 30, 1, 0], [257, 191, 0, 1, 0]]],
    ] },
    { znak: '.', u: 198, sciany: Object.entries(kropka(
      [[280, 145, 0, 0.8, 1], [280, 143, 4, 0.8, 1], [298, 136, 30, 0.8, 1], [318, 136, 30, 0.8, 0], [299, 145, 0, 0.8, 0]],
      [[280, 145, 0, 0.8, 1], [299, 145, 0, 0.8, 0], [299, 168, 0, 1, 0], [280, 168, 0, 1, 1]],
      [[299, 145, 0, 0.8, 0], [318, 136, 30, 0.8, 0], [318, 157, 30, 1, 0], [299, 168, 0, 1, 0]])) },
    { znak: 'L', u: 242, sciany: [
      ['gora', [[307, 51, 0, 0, 1], [329, 48, 30, 0, 1], [348, 48, 30, 0, 0], [330, 51, 0, 0, 0]]],
      ['gora', [[348, 113, 30, 0.8, 0.6], [363, 107, 84, 0.8, 1], [380, 107, 84, 0.8, 0], [348, 121, 30, 0.8, 0]]],
      ['przod', [[307, 51, 0, 0, 1], [330, 51, 0, 0, 0], [330, 151, 0, 1, 0], [318, 151, 0, 1, 0.5], [318, 136, 0, 0.86, 0.5], [307, 136, 0, 0.86, 1]]],
      ['bok', [[330, 51, 0, 0, 0], [348, 48, 30, 0, 0], [348, 121, 30, 0.8, 0], [380, 107, 84, 0.8, 0], [380, 122, 84, 1, 0], [330, 151, 0, 1, 0]]],
    ] },
    { znak: '.', u: 336, sciany: Object.entries(kropka(
      [[378, 100, 0, 0.8, 1], [393, 94, 30, 0.8, 1], [407, 94, 30, 0.8, 0], [393, 100, 0, 0.8, 0]],
      [[378, 100, 0, 0.8, 1], [393, 100, 0, 0.8, 0], [393, 115, 0, 1, 0], [380, 115, 0, 1, 0.9], [380, 107, 0, 0.9, 0.9], [378, 107, 0, 0.9, 1]],
      [[393, 100, 0, 0.8, 0], [407, 94, 30, 0.8, 0], [407, 107, 30, 1, 0], [393, 115, 0, 1, 0]])) },
  ];

  // Kamera: s = 0 to kat z oryginalu (punkt zbiegu 553, 21), s = 1 to widok na wprost.
  const kamera = (s) => ({ s, a: miedzy(2.6, 1, s), b: miedzy(0.00573, 0, s), x0: miedzy(100, 137, s), wys: miedzy(200, 150, s), yh: miedzy(21.5, 6.1, s) });
  function rzut(k, u, v, w) {
    const d = 1 / (1 + k.b * u), h = k.wys * d;
    return [k.x0 + k.a * u * d - w * 40 * (h / 200) * (1 - k.s), k.yh + (0.2925 + v) * h];
  }
  const START = kamera(0);
  // Rysunek z 1997 nie jest idealna perspektywa. Roznica zanika w trakcie obrotu.
  function punkt(k, u0, [x, y, u, v, w]) {
    const [sx, sy] = rzut(START, u0 + u, v, w), [px, py] = rzut(k, u0 + u, v, w);
    return [px + (x - sx) * (1 - k.s), py + (y - sy) * (1 - k.s)];
  }

  // --- Rysowanie do mapy numerow, a potem kolorowanie ---
  const TYPY = { bok: 1, przod: 2, gora: 3, wnetrze: 4, cien: 5, glebia: 6 };
  const NAPIS = 200, NAPIS_GLEBIA = 201;
  const mapa = new Uint8Array(W * H);

  function wypelnij(punkty, numer, dx = 0, dy = 0) {
    const p = punkty.map(([x, y]) => [x * S + DX + dx, y * S + dy]);
    const ys = p.map((q) => q[1]);
    for (let y = Math.max(0, Math.floor(Math.min(...ys))); y <= Math.min(H - 1, Math.ceil(Math.max(...ys))); y++) {
      const c = y + 0.5, przeciecia = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        if (p[i][1] > c !== p[j][1] > c) przeciecia.push(p[i][0] + ((c - p[i][1]) / (p[j][1] - p[i][1])) * (p[j][0] - p[i][0]));
      }
      przeciecia.sort((a, b) => a - b);
      for (let i = 0; i + 1 < przeciecia.length; i += 2) {
        for (let x = Math.max(0, Math.round(przeciecia[i])); x < Math.min(W, Math.round(przeciecia[i + 1])); x++) mapa[y * W + x] = numer;
      }
    }
  }

  // STUDIO jako testy "czy punkt lezy w literze". r: rozciagniecie, 1 = jak na koncu animacji z 1997, 0 = zwykle litery.
  const pierscien = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 && ((x - cx) / (rx - 10)) ** 2 + ((y - cy) / (ry - 10)) ** 2 >= 1;
  const prost = (x, y, a, b, c, d) => x >= a && x < c && y >= b && y < d;
  const STUDIO = [
    { od: 218, zasieg: () => [218, 262, 260, 320], w: (x, y) => (pierscien(x, y, 240, 302, 22, 17) && !(x < 240 && y < 302)) || (pierscien(x, y, 240, 277, 22, 17) && !(x > 240 && y > 277)) },
    { od: 280, zasieg: (r) => [280 - 60 * r, 330 + 140 * r, 260 - 25 * r, 320], w: (x, y, r) => prost(x, y, 300, 262 - 25 * r, 310, 320) || prost(x, y, 280 - 60 * r, 260 - 25 * r, 330 + 140 * r, 270 - 25 * r) },
    { od: 350, zasieg: () => [350, 400, 260, 320], w: (x, y) => prost(x, y, 350, 260, 360, 300) || prost(x, y, 390, 260, 400, 300) || (y >= 300 && pierscien(x, y, 375, 300, 25, 20)) },
    { od: 420, zasieg: () => [420, 465, 260, 320], w: (x, y) => prost(x, y, 420, 260, 430, 320) || (x >= 430 && pierscien(x, y, 430, 290, 35, 30)) },
    { od: 485, zasieg: (r) => [485, 495, 260 - 25 * r, 320], w: (x, y, r) => prost(x, y, 485, 260 - 25 * r, 495, 320) },
    { od: 515, zasieg: (r) => [515, 565 + 24 * r, 260 - 24 * r, 320], w: (x, y, r) => pierscien(x, y, 540 + 12 * r, 290 - 12 * r, 25 + 12 * r, 30 + 12 * r) },
  ];
  const CELE = [137, 204, 278, 351, 420, 453]; // lewe krawedzie liter: rowno od G do ostatniej kropki
  function rysujStudio(r, m, numer, dx = 0, dy = 0) {
    STUDIO.forEach((l, i) => {
      const px = (CELE[i] - l.od) * m, py = -36 * m, [x0, x1, y0, y1] = l.zasieg(r);
      for (let y = Math.floor((y0 + py) * S); y <= (y1 + py) * S; y++) for (let x = Math.floor((x0 + px) * S) + DX; x <= (x1 + px) * S + DX; x++) {
        if (l.w((x + 0.5 - DX) / S - px, (y + 0.5) / S - py, r)) mapa[(y + dy) * W + x + dx] = numer;
      }
    });
  }

  const drabinka = (d, v, x, y) => d[Math.min(d.length - 1, Math.floor(zakres(v) * (d.length - 1) + DITHER[(y & 3) * 4 + (x & 3)]))];

  // Klatka bitmapowego logo. s: obrot, r: rozciagniecie STUDIO, m: przesuniecie STUDIO na miejsce.
  const obraz = new ImageData(W, H), piksele = new Uint32Array(obraz.data.buffer);
  function bitmapa(ctx, styl, { s = 0, r = 1, m = 0, t = 0 }) {
    const k = kamera(s), glebia = Math.round(styl.glebia * s);
    mapa.fill(0);
    LITERY.forEach((l, i) => l.sciany.forEach(([typ, p]) => {
      const q = p.map((w) => punkt(k, l.u, w));
      if (typ === 'bok') for (let g = glebia; g > 0; g--) wypelnij(q, i * 8 + TYPY.glebia, g, g);
      if (typ === 'bok' || s < 1) wypelnij(q, i * 8 + TYPY[typ]);
    }));
    for (let g = Math.round(styl.glebiaNapisu * m); g > 0; g--) rysujStudio(r, m, NAPIS_GLEBIA, g, g);
    rysujStudio(r, m, NAPIS);

    piksele.fill(0);
    const p = { s, t }; // jeden obiekt na cala klatke, bo pikseli sa dziesiatki tysiecy
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      const i = y * W + x, n = mapa[i];
      if (!n) {
        if (mapa[i - 1] || mapa[i + 1] || mapa[i - W] || mapa[i + W]) piksele[i] = kolor32(styl.obrys);
        continue;
      }
      p.x = x; p.y = y;
      p.lewa = mapa[i - 1] !== n; p.gora = mapa[i - W] !== n; p.prawa = mapa[i + 1] !== n; p.dol = mapa[i + W] !== n;
      if (n >= NAPIS) {
        p.v = zakres(((y + 0.5) / S + 36 * m - 260) / 60);
        piksele[i] = kolor32(n === NAPIS ? styl.napis(p) : styl.glebiaNapis);
        continue;
      }
      p.typ = n & 7;
      const X = (x + 0.5 - DX) / S - k.x0; // miejsce na scianie, zeby faktura obracala sie razem z litera
      p.u = X / (k.a - k.b * X);
      const h = k.wys / (1 + k.b * p.u);
      p.v = zakres(((y + 0.5) / S - k.yh) / h - 0.2925);
      piksele[i] = kolor32(styl.kolor(p));
    }
    ctx.putImageData(obraz, 0, 0);
  }

  // --- Style: A roz i zloto, B chrom i neon ---
  const ROZ = ['#2a0a30', '#5c1a62', '#8a2a8c', '#c53ac0', '#ec6ae4', '#ff9cf4', '#ffd8fb'];
  const ZLOTO = ['#7a3a08', '#a85a10', '#d88018', '#f0a020', '#ffc838', '#ffe14d', '#fff6b0'];
  const CHROM = ['#1c3f9c', '#3c78d8', '#7fc0f4', '#d8f2ff', '#ffffff', '#5a2a14', '#a85a10', '#f0a020', '#ffe9a0'];
  const JASNOSC = { 2: 0.62, 3: 0.95, 4: 0.2, 5: 0.08, 6: 0.12 };

  const STYLE = {
    A: {
      obrys: '#16061a', glebia: 6, glebiaNapisu: 2, glebiaNapis: '#5c2c08',
      kolor: (p) => (p.typ < 3 && (p.gora || p.lewa) ? ROZ[6] : drabinka(ROZ, (p.typ === 1 ? miedzy(0.42, 0.66, p.s) : JASNOSC[p.typ]) + (p.typ === 6 ? 0 : (0.5 - p.v) * 0.5), p.x, p.y)),
      napis: (p) => (p.gora || p.lewa ? ZLOTO[6] : p.dol || p.prawa ? ZLOTO[0] : drabinka(ZLOTO, 1 - p.v, p.x, p.y)),
    },
    B: {
      obrys: '#0a1c50', glebia: 5, glebiaNapisu: 1, glebiaNapis: '#6e1a78',
      kolor(p) {
        if (p.typ === 3) return '#ffffff';
        if (p.typ > 3) return '#0f1f5c';
        const blask = p.u + p.v * 60 - ((p.t - 7000) / 900) * 460;
        if (p.t > 7000 && blask > -14 && blask < 14) return '#ffffff';
        if (p.gora || p.lewa) return '#ffffff';
        if (p.dol || p.prawa) return '#0f1f5c';
        return CHROM[Math.max(0, Math.min(8, Math.floor(p.v * 8 + DITHER[(p.y & 3) * 4 + (p.x & 3)])))];
      },
      napis: (p) => (p.gora || p.lewa || p.dol || p.prawa ? '#7ff4ff' : p.y & 1 ? '#c53ac0' : '#ff9cf4'),
    },
  };
  // --- Przebieg: 0-3,3 s kreski, 3,5-4,7 s nakladanie bitmapy, 5,0-6,8 s obrot, dalej gotowe logo ---
  const NAKLADANIE = 3500, NAKLADANIE_MS = 1200, OBROT = 5000, OBROT_MS = 1800;
  const KRESKI = LOGO.flatMap((znak, z) => znak.map((k, i) => ({ k, start: z * 330 + (i / znak.length) * 300 })));
  function wektor(ctx, t) {
    ctx.fillStyle = EGA[13];
    for (const { k, start } of KRESKI) if (t > start) kreska(ctx, k, { s: S, dx: DX, ile: zakres((t - start) / 80) });
    ctx.fillStyle = EGA[14];
    if (t > 2000) for (const znak of studio((t - 2000) / 140)) for (const k of znak) kreska(ctx, k, { s: S, dx: DX });
  }

  const NAKLADKI = {
    A(ctx, bmp, p, t) { // wiazka swiatla
      const x = Math.round(-6 + p * (W + 12));
      if (x > 0) { ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, x, H); ctx.drawImage(bmp, 0, 0, x, H, 0, 0, x, H); }
      ctx.fillStyle = '#ffffff'; ctx.fillRect(x, 16, 2, 156);
      ctx.fillStyle = '#ff9cf4'; ctx.fillRect(x - 2, 16, 2, 156);
      for (let i = 0; i < 26; i++) {
        const w = (t / 300 + losPola(i, 1, 5)) % 1;
        ctx.fillStyle = ['#ffffff', '#ff9cf4', '#ffe14d'][i % 3];
        ctx.fillRect(Math.round(x - w * 26 * losPola(i, 2, 5)), Math.round(16 + losPola(i, 3, 5) * 154 + w * w * 14), w < 0.5 ? 2 : 1, 1);
      }
    },
    B(ctx, bmp, p) { // blysk i ostrzenie z wielkich pikseli
      const blok = p < 0.3 ? 16 : p < 0.5 ? 8 : p < 0.7 ? 4 : p < 0.85 ? 2 : 1;
      const maly = plotno(W / blok, H / blok), k = maly.getContext('2d');
      k.imageSmoothingQuality = 'high';
      k.drawImage(bmp, 0, 0, maly.width, maly.height);
      ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, W, H);
      ctx.drawImage(maly, 0, 0, W, H);
      if (p < 0.35) { ctx.globalAlpha = 1 - p / 0.35; ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
    },
  };

  // Zwraca funkcje rysujaca logo w chwili t (w milisekundach).
  function animacja(nazwa) {
    const styl = STYLE[nazwa], bmp = plotno(W, H), bmpCtx = bmp.getContext('2d');
    let ostatnia = '';
    return (ctx, t) => {
      const p = (t - NAKLADANIE) / NAKLADANIE_MS;
      if (p < 1) wektor(ctx, t);
      if (p <= 0) return;
      const o = (t - OBROT) / OBROT_MS;
      const poza = { s: plynnie(zakres(o)), r: 1 - plynnie(zakres(o / 0.65)), m: plynnie(zakres((o - 0.3) / 0.7)), t: nazwa === 'B' && t > 7000 && t < 8200 ? t : 0 };
      const klucz = Object.values(poza).join();
      if (klucz !== ostatnia) { bitmapa(bmpCtx, styl, poza); ostatnia = klucz; } // stojace logo liczymy tylko raz
      if (p < 1) NAKLADKI[nazwa](ctx, bmp, p, t);
      else ctx.drawImage(bmp, 0, 0);
    };
  }

  Robbo.logoStudia = animacja;
})();
