// Intro i ekran tytulowy z 1997 roku. Wspolrzedne, kolory i kolejnosc sa z ROBBO.PAS.
// Z intra wypadl adres autora, a nazwisko jest tylko na szyldzie, bo gra jest publiczna.
(function () {
  'use strict';
  const Robbo = (window.Robbo = window.Robbo || {});
  const { ekran, dzwiek, petla, plotno, rok1997, litery97, oryginal, zakres } = Robbo;
  const { ctx } = ekran.warstwa97;
  const { EGA } = oryginal;
  const [BLEKIT, NIEBIESKI, CZERWONY, ROZ, ZOLTY] = [11, 9, 12, 13, 14];

  // Ekran z 1997 roku zalezny od czasu. Dowolny klawisz od razu przechodzi dalej.
  class Ekran97 {
    constructor() { this.t = 0; }
    get naWarstwie97() { return true; }
    get przyciskCofania() { return 'ukryty'; }
    start() { dzwiek.muzyka(null); }
    krok(dt) { this.t += dt; }
    klawisz() { this.dalej(); }
    klik() { this.dalej(); }
    dotknij() { this.dalej(); }
    rysuj() {
      ekran.prostokat(0, 0, ekran.W, ekran.H, '#000000');
      rok1997.czysc(ctx);
      this.obraz();
    }
  }

  // --- Logo G.I.L. STUDIO prezentuje ---
  const ZNAK_MS = 300, STUDIO_OD = 2300;
  // [chwila, postep]: do 6 pojawiaja sie litery, potem T rozklada daszek, I rosnie, a O sie nadyma.
  const STUDIO = [[STUDIO_OD, 1], [STUDIO_OD + 5 * ZNAK_MS, 6], [4700, 6], [5200, 7], [6600, 8], [6700, 8.2], [7050, 8.83], [7100, 9], [7500, 10]];
  const PREZENTUJE = 'PREZENTUJE', PREZENTUJE_OD = 7900, PREZENTUJE_CO = 130, INTRO_MS = 10800;
  function postep(t) {
    const i = STUDIO.findIndex(([kiedy]) => t < kiedy);
    if (i === 0) return 0;
    if (i < 0) return 10;
    const [[t0, f0], [t1, f1]] = [STUDIO[i - 1], STUDIO[i]];
    return f0 + ((f1 - f0) * (t - t0)) / (t1 - t0);
  }

  class Intro97 extends Ekran97 {
    get spoczynek() { return false; }
    krok(dt) { super.krok(dt); if (this.t > INTRO_MS) this.dalej(); }
    dalej() { petla.natychmiast(() => new Tytul97()); }
    obraz() {
      const { t } = this;
      ctx.fillStyle = EGA[ROZ];
      for (const znak of oryginal.LOGO.slice(0, Math.floor(t / ZNAK_MS) + 1)) for (const k of znak) oryginal.kreska(ctx, k);
      ctx.fillStyle = EGA[ZOLTY];
      for (const litera of oryginal.studio(postep(t))) for (const k of litera) oryginal.kreska(ctx, k);
      // Napis odslania sie od obu koncow do srodka.
      const pary = Math.floor((t - PREZENTUJE_OD) / PREZENTUJE_CO) + 1;
      [...PREZENTUJE].forEach((z, i) => { if (Math.min(i, PREZENTUJE.length - 1 - i) < pary) rok1997.tekst(ctx, z, 172 + i * 32, 396, CZERWONY, 2); });
    }
  }

  // --- Szyld autora: linie i wypelnienia z oryginalu ---
  let szyldObraz = null;
  function szyld(x, y) {
    if (!szyldObraz) {
      const { w, h, mapa, kolory } = oryginal.szyld(), k = (szyldObraz = plotno(w, h)).getContext('2d');
      mapa.forEach((n, i) => { if (n) { k.fillStyle = EGA[n === 11 ? BLEKIT : kolory[n]]; k.fillRect(i % w, Math.floor(i / w), 1, 1); } });
    }
    ctx.drawImage(szyldObraz, x, y);
  }

  // --- Tytul: slowa po kolei nadlatuja i rosna ---
  const SKALA = [0, 0.6, 2 / 3, 0.75, 1, 4 / 3, 5 / 3, 2, 2.5, 3, 4]; // rozmiary napisow w bibliotece Graph
  const { pisz, kontur, PROSTE, GOTYCKIE } = litery97;
  const SLOWA = [ // [ile krokow, rysowanie kroku n]. 'new' stoi nad 'wor', tuz przed wysokim 'l'.
    [9, (n) => pisz(ctx, 'The', 145 - n * 13, 105 - n * 8, BLEKIT, { s: SKALA[n] })],
    [7, (n) => pisz(ctx, 'new', 285, -66 + n * 17, NIEBIESKI, { zestaw: PROSTE })],
    [10, (n) => pisz(ctx, 'world', 620 - n * 40, 61, ZOLTY, { s: 2.2, skos: 0.3 })],
    [10, (n) => pisz(ctx, 'of', 560 - n * 13, 85 - n * 8, CZERWONY, { s: SKALA[n], zestaw: GOTYCKIE })],
    [10, (n) => kontur(ctx, 'Robbo', 295 - n * 27, 220 - n * 15 + 13 * SKALA[n], NIEBIESKI, SKALA[n])],
    [5, (n) => ramkaAutora((5 - n) * 60, (5 - n) * 20)],
  ];
  const KROK_MS = 65, CALOSC_MS = SLOWA.reduce((suma, [ile]) => suma + ile, 0) * KROK_MS;

  function ramkaAutora(dx, dy) {
    ctx.fillStyle = EGA[ROZ];
    for (const d of [0, 3]) {
      oryginal.linia(ctx, 446 + d + dx, 386 + d + dy, 446 + d + dx, 480 + dy);
      oryginal.linia(ctx, 466 + d + dx, 366 + d + dy, 676 + dx, 366 + d + dy);
      oryginal.kreska(ctx, { luk: [466 + d, 386 + d, 90, 180, 20, 20] }, { dx, dy });
    }
    rok1997.tekst(ctx, 'Program by', 505 + dx, 388 + dy, CZERWONY);
    szyld(451 + dx, 402 + dy);
  }

  class Tytul97 extends Ekran97 {
    dalej() { petla.natychmiast(() => new Robbo.Menu97()); }
    obraz() {
      let krok = Math.floor(this.t / KROK_MS) + 1;
      for (const [ile, rysuj] of SLOWA) {
        if (krok <= 0) return;
        rysuj(Math.min(ile, krok));
        krok -= ile;
      }
      if (this.t > CALOSC_MS + 300) rok1997.tekst(ctx, '(c) Copyright G.I.L. Studio 1997', 50, 452, BLEKIT, 2);
    }
  }

  Object.assign(Robbo, { Ekran97, Intro97, Tytul97, szyld97: szyld });
})();
