// Impreza po otwarciu tacki CD: plyta wylatuje i kreci sie na sznurku jak dyskotekowa kula, po pokoju
// lataja odbicia od lusterek, na start sypie sie konfetti, a po melodii urodzinowej gra disco.
// Rysuje na dwoch plotnach nad cala strona, w pikselach gry.
(function () {
  'use strict';
  const Robbo = (window.Robbo = window.Robbo || {});
  const { dzwiek, PALETA, zakres, krzywe, miedzy } = Robbo;
  const KOLORY = [PALETA.m, PALETA.c, PALETA.y, PALETA.e, PALETA.r, '#5c80e0'];
  const BIT_MS = 500; // 120 uderzen na minute, tak jak utwor 'disko'
  const TACKA_MS = 700, LOT_MS = 900, POWROT_MS = 450, MELODIA_MS = 4300; // tacka, wylot plyty, powrot, "sto lat"
  const PROMIEN = 20, KONFETTI = 90;
  const W_KREGU = 34, SCIANA = 120; // ile lusterek ma kula dookola i jak daleko za nia jest sciana
  const spokojnie = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Swiatla rozjasniaja to, co pod nimi, a kula i konfetti sa zwyczajnie na wierzchu.
  const [swiatla, wierzch] = ['screen', 'normal'].map((mieszanie) => {
    const c = document.createElement('canvas');
    Object.assign(c.style, { position: 'fixed', inset: '0', zIndex: 2, pointerEvents: 'none', mixBlendMode: mieszanie, display: 'none' });
    return c;
  });

  let trwa = null; // {od, koniec, poWszystkim, miejsca, konfetti, gra, schowana}

  function owal(ctx, cx, cy, rx, ry, kolor) {
    ctx.fillStyle = kolor;
    for (let y = -Math.round(ry); y <= ry; y++) {
      const s = rx * Math.sqrt(Math.max(0, 1 - (y / (ry + 0.5)) ** 2));
      if (s >= 0.5) ctx.fillRect(Math.round(cx - s), Math.round(cy + y), Math.max(1, Math.round(s * 2)), 1);
    }
  }

  // Odbicia od lusterek: lataja wokol kuli, a im dalej od niej, tym sa wieksze i szybsze. moc: 0-1.
  function rysujOdbicia(ctx, w, h, t, moc, [kx, ky]) {
    const obrot = t / (spokojnie ? 130000 : 26000), bit = spokojnie ? 0 : Math.floor(t / BIT_MS);
    for (let r = -5; r <= 5; r++) for (let i = 0; i < W_KREGU; i++) {
      const a = (((i + (r % 2) * 0.5) / W_KREGU + obrot + 1) % 1) * Math.PI * 2 - Math.PI;
      if (Math.abs(a) > 1.5) continue; // ta strona kuli swieci do tylu
      const x = kx + Math.tan(a) * SCIANA, y = ky + (Math.tan(r * 0.24 + 0.1) * SCIANA) / Math.cos(a);
      if (x < -12 || x > w + 12 || y < -8 || y > h + 8) continue;
      const bok = Math.min(12, 5 / Math.cos(a) ** 0.6), blyszczy = (i * 7 + r * 3 + 15 + bit) % 5 === 0; // co uderzenie muzyki inne
      ctx.globalAlpha = (blyszczy ? 0.9 : 0.55) * moc;
      ctx.fillStyle = (i + r) % 2 ? '#e8ebf5' : KOLORY[(i + r + 6) % KOLORY.length];
      ctx.fillRect(Math.round(x - bok / 2), Math.round(y - 2.5), Math.round(bok), 5);
    }
    ctx.globalAlpha = 1;
  }

  // Plyta na tacce lezy plasko, a w powietrzu obraca sie wokol sznurka. p: 0 na tacce, 1 na sznurku.
  function rysujPlyte(ctx, [x0, y0], [x1, y1], t, p) {
    const x = miedzy(x0, x1, p), y = miedzy(y0, y1, p), kat = t / 420;
    const rx = miedzy(26, Math.max(1.5, PROMIEN * Math.abs(Math.cos(kat))), p), ry = miedzy(3, PROMIEN, p);
    if (p > 0.95) { ctx.fillStyle = '#9aa0b4'; ctx.fillRect(Math.round(x), 0, 1, Math.round(y - ry)); }
    owal(ctx, x, y, rx + 1, ry + 1, '#3a4058');
    owal(ctx, x, y, rx, ry, '#c9cddc');
    // Teczowe pasy przesuwaja sie po plycie razem z obrotem.
    ctx.save();
    ctx.globalCompositeOperation = 'source-atop';
    for (let i = 0; i < 6; i++) {
      const s = ((i / 6 + kat / 5) % 1) * 2 - 1;
      ctx.globalAlpha = 0.75;
      ctx.fillStyle = KOLORY[i];
      ctx.fillRect(Math.round(x + s * rx), Math.round(y - ry), Math.max(1, Math.round(rx / 5)), Math.round(ry * 2) + 1);
    }
    ctx.restore();
    owal(ctx, x, y, rx * 0.3, ry * 0.3, '#e8ebf5');
    owal(ctx, x, y, rx * 0.13, ry * 0.13, '#10142a');
    if (p < 1) return;
    for (let i = 0; i < 3; i++) { // blyski na brzegu
      const f = (t / 350 + i * 0.4) % 1, a = Math.floor(t / 350 + i * 0.4) * 2.4 + i * 2, d = f < 0.5 ? 2 : 1;
      const bx = Math.round(x + Math.cos(a) * rx), by = Math.round(y + Math.sin(a) * ry);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(bx - d, by, d * 2 + 1, 1);
      ctx.fillRect(bx, by - d, 1, d * 2 + 1);
    }
  }

  function klatka() {
    if (!trwa) return;
    const teraz = performance.now(), t = teraz - trwa.od;
    if (t >= MELODIA_MS && !trwa.gra && !trwa.koniec && !trwa.schowana) { trwa.gra = true; dzwiek.zamiast('disko'); }
    const piksel = parseFloat(document.getElementById('rama').style.getPropertyValue('--piksel')) || 1;
    const [w, h] = [Math.ceil(innerWidth / piksel), Math.ceil(innerHeight / piksel)];
    for (const c of [swiatla, wierzch]) {
      if (c.width !== w || c.height !== h) Object.assign(c, { width: w, height: h });
      c.style.width = w * piksel + 'px';
      c.style.height = h * piksel + 'px';
      c.getContext('2d').clearRect(0, 0, w, h);
    }
    const powrot = trwa.koniec ? zakres((teraz - trwa.koniec) / POWROT_MS) : 0;
    const wylot = krzywe.wyhamuj(zakres((t - TACKA_MS) / LOT_MS));
    const ctx = wierzch.getContext('2d'), { tacka, kula } = trwa.miejsca(piksel);
    rysujOdbicia(swiatla.getContext('2d'), w, h, t, zakres((t - TACKA_MS - LOT_MS / 2) / 800) * (1 - powrot), kula);
    for (const k of trwa.konfetti) {
      const y = k.y + ((t - TACKA_MS) / 1000) * k.v;
      if (t < TACKA_MS || y < 0 || y > h) continue;
      ctx.fillStyle = k.kolor;
      ctx.fillRect(Math.round(k.x * w + Math.sin(t / 400 + k.y) * 6), Math.round(y), Math.floor(t / 150 + k.y) % 2 ? 3 : 1, 2);
    }
    rysujPlyte(ctx, tacka, kula, t, wylot * (1 - powrot));
    if (powrot === 1) { posprzataj(); return; }
    requestAnimationFrame(klatka);
  }

  function posprzataj() {
    if (!trwa) return;
    const { poWszystkim } = trwa;
    trwa = null;
    swiatla.style.display = wierzch.style.display = 'none';
    dzwiek.zamiast(null);
    poWszystkim?.();
  }

  // W schowanej karcie dzwiek stoi (petla.js), wiec impreza tez czeka. Inaczej disco weszloby na melodie.
  document.addEventListener('visibilitychange', () => {
    if (!trwa) return;
    if (document.hidden) { trwa.schowana = performance.now(); return; }
    if (!trwa.schowana) return;
    const przerwa = performance.now() - trwa.schowana;
    trwa.od += przerwa;
    if (trwa.koniec) trwa.koniec += przerwa;
    trwa.schowana = 0;
  });

  Robbo.impreza = {
    get trwa() { return Boolean(trwa); },
    // Kto stoi, ten tanczy: kierunek, w ktory patrzy teraz robot, i podskok w pikselach.
    taniec() {
      const krok = Math.floor((performance.now() - (trwa?.od || 0)) / (BIT_MS / 2)) % 4;
      return { kierunek: ['lewo', 'dol', 'prawo', 'dol'][krok], dy: krok % 2 ? -2 : 0 };
    },
    // miejsca(piksel): {tacka: [x, y], kula: [x, y]} w pikselach gry od rogu okna, skad wylatuje i gdzie wisi plyta.
    start(miejsca) {
      if (trwa) return;
      document.body.append(swiatla, wierzch);
      swiatla.style.display = wierzch.style.display = 'block';
      dzwiek.zamiast('cisza');
      dzwiek.graj('urodziny');
      trwa = {
        od: performance.now(), koniec: null, gra: false, schowana: 0, miejsca,
        konfetti: Array.from({ length: KONFETTI }, (_, i) => ({ x: Math.random(), y: -Math.random() * 260, v: 45 + Math.random() * 40, kolor: KOLORY[i % KOLORY.length] })),
      };
      requestAnimationFrame(klatka);
    },
    // Plyta wraca na tacke, a potem dzieje sie poWszystkim.
    koniec(poWszystkim) {
      if (!trwa || trwa.koniec) return;
      dzwiek.zamiast(null);
      Object.assign(trwa, { koniec: performance.now(), poWszystkim });
    },
    przerwij() { posprzataj(); }, // od razu, np. po wylaczeniu komputera
  };
})();
