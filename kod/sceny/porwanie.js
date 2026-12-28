// Trafiony statek z menu porywa jednego z robotow. Potem jest plansza "A FEW MOMENTS LATER" i menu jak gdyby nigdy nic,
// tylko robot ma wrazenie, ze o czyms zapomnial. Scenki nie da sie przerwac.
(function () {
  'use strict';
  const Robbo = (window.Robbo = window.Robbo || {});
  const { ekran, dzwiek, plotno, PALETA, zakres, krzywe, miedzy } = Robbo;
  const { W, H } = ekran;
  const spokojnie = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Kolejne chwile w ms: gasnie swiatlo, statek nadlatuje, zapala promien, porywa, gasi promien, ucieka w blysku, ciemnosc, plansza.
  const [NADLATUJE, PROMIEN, PORYWA, MA_GO, UCIEKA, CIEMNO, PLANSZA, KONIEC] = [900, 2500, 3100, 5900, 6300, 7000, 7500, 10300];
  const NAD_ROBOTEM = 52;
  // Przygasanie napisow: [od kiedy, jak ciemno]. Najwyzej trzy mrugniecia, zeby nikomu nie zaszkodzic.
  const GASNIE = [[0, 0], [150, 0.6], [330, 0.1], [520, 0.7], [700, 0.25], [900, 0.72]];

  class Porwanie {
    // od: {x, y} trafionego statku, cel: {x, y} robota, strona: -1 lewy, 1 prawy
    constructor(od, cel, strona) {
      Object.assign(this, { od, cel, strona, t: 0, zagrane: 0 });
      this.pyl = Array.from({ length: 16 }, () => ({ x: Math.random() * 2 - 1, y: Math.random(), v: 0.25 + Math.random() * 0.35 }));
      this.dzwieki = [[0, 'ufoGwizd'], [PROMIEN, 'ufoPromien'], [UCIEKA, 'ufoUcieka'], [PLANSZA, 'poChwili']];
      dzwiek.muzyka(null);
    }
    get koniec() { return this.t >= KONIEC; }
    get ciemno() { return this.t >= CIEMNO; } // menu juz nie widac

    krok(dt) {
      this.t += dt;
      while (this.zagrane < this.dzwieki.length && this.t >= this.dzwieki[this.zagrane][0]) dzwiek.graj(this.dzwieki[this.zagrane++][1]);
    }

    statek() {
      const { t, od, cel } = this, p = krzywe.plynnie(zakres((t - NADLATUJE) / (PROMIEN - NADLATUJE)));
      const nad = { x: cel.x, y: cel.y - NAD_ROBOTEM + Math.sin(t / 260) * 1.5 };
      if (t < UCIEKA) return { x: miedzy(od.x, nad.x, p), y: miedzy(od.y, nad.y, p), skala: 1 + p };
      const u = zakres((t - UCIEKA) / 450) ** 2; // znika w rogu po swojej stronie
      return { x: miedzy(nad.x, this.strona < 0 ? -30 : W + 14, u), y: miedzy(nad.y, -40, u), skala: 2 - u };
    }

    rysuj() {
      if (this.t >= PLANSZA) { ekran.ctx.drawImage(plansza(), 0, 0); return; }
      if (this.ciemno) { ekran.prostokat(0, 0, W, H, '#000000'); return; }
      const { ctx } = ekran, { t, cel } = this, statek = this.statek();
      const mrok = spokojnie ? 0.72 * zakres(t / NADLATUJE) : GASNIE.findLast(([od]) => t >= od)[1];
      ekran.prostokat(-8, -8, W + 16, H + 16, `rgba(2, 4, 12, ${mrok})`);

      const jasny = zakres((t - PROMIEN) / 350) * (1 - zakres((t - MA_GO) / 300)), dol = cel.y + 17;
      if (jasny > 0) this.rysujPromien(statek, dol, jasny);
      // Porywany robot odrywa sie powoli, lekko sie kolysze i maleje, im blizej jest statku.
      const p = zakres((t - PORYWA) / (MA_GO - PORYWA)) ** 1.5;
      if (p < 1) {
        const kafel = t < PROMIEN ? (this.strona < 0 ? 'robot-prawo0' : 'robot-lewo0') : 'robot-dol0';
        ekran.kafel(kafel, cel.x + Math.sin(t / 230) * 3 * zakres(p * 5), miedzy(cel.y, statek.y + 6, p), 1 - 0.65 * zakres((p - 0.45) / 0.55));
      }
      ekran.kafel('statek' + (Math.floor(t / 90) % 3), statek.x, statek.y, statek.skala);
      if (t > PROMIEN + 250 && t < UCIEKA) dymek(W - 16 - cel.x, cel.y, '!'); // drugi robot wszystko widzi

      const blysk = Math.sin(zakres((t - UCIEKA) / (CIEMNO - UCIEKA)) * Math.PI) * (spokojnie ? 0.35 : 1);
      if (blysk > 0) { ctx.globalAlpha = blysk; ekran.prostokat(-8, -8, W + 16, H + 16, '#f4fff8'); ctx.globalAlpha = 1; }
    }

    rysujPromien(statek, dol, jasny) {
      const { ctx } = ekran, sx = statek.x + 8, gora = Math.round(statek.y + 16), wys = dol - gora, szer = (y) => miedzy(5, 15, (y - gora) / wys);
      for (let y = gora; y < dol; y++) {
        const s = Math.round(szer(y) * jasny);
        ekran.prostokat(sx - s, y, s * 2, 1, `rgba(190, 255, 220, ${(y % 2 ? 0.34 : 0.26) * jasny})`);
        ekran.prostokat(sx - s / 2, y, s, 1, `rgba(240, 255, 246, ${0.22 * jasny})`);
      }
      ekran.prostokat(sx - 17 * jasny, dol, 34 * jasny, 1, `rgba(190, 255, 220, ${0.6 * jasny})`);
      ctx.globalAlpha = jasny;
      for (const z of this.pyl) {
        const y = dol - ((z.y + (this.t / 1000) * z.v) % 1) * wys;
        ekran.prostokat(sx + z.x * szer(y) * 0.85, y, 1, 1, PALETA.w);
      }
      ctx.globalAlpha = 1;
    }
  }

  // Dymek nad robotem, ktorego kafel zaczyna sie w (x, y).
  function dymek(x, y, tekst) {
    const w = ekran.szerokosc(tekst) + 7, lewo = Math.round(x + 8 - w / 2), gora = Math.round(y) - 14;
    ekran.prostokat(lewo + 1, gora - 1, w - 2, 13, '#0a1030'); ekran.prostokat(lewo - 1, gora + 1, w + 2, 9, '#0a1030'); ekran.prostokat(lewo, gora, w, 11, '#0a1030');
    ekran.prostokat(lewo + 1, gora, w - 2, 11, PALETA.w); ekran.prostokat(lewo, gora + 1, w, 9, PALETA.w); ekran.prostokat(lewo + w / 2 - 1, gora + 11, 3, 2, PALETA.w);
    ekran.tekst(tekst, lewo + 4, gora + 2, '#20263f', 1, false);
  }

  // Robot, ktory o czyms zapomnial: rozglada sie i mysli, potem wraca do pracy, a po jakims czasie znowu mu sie cos przypomina.
  const MYSLI_CO = 13000, MYSLI = [[1300, 'robot-dol0', ''], [1900, 'robot-dol0', '...'], [3300, 'robot-lewo0', '...'], [4100, 'robot-prawo0', '...'], [4900, 'robot-dol0', '?'], [6700, null]];
  function mysl(t) { // co widac w danej chwili od powrotu do menu: {kafel, tekst} albo null
    const [, kafel, tekst] = MYSLI.findLast(([od]) => t % MYSLI_CO >= od) || [];
    return kafel ? { kafel, tekst } : null;
  }

  // --- Plansza z napisem: krzywo wyciete litery na tkaninie we wzory ---
  // Litery: [szerokosc, obrys, dziurka], wysokosc 28.
  const LITERY = {
    A: [20, [0, 28, 7, 0, 13, 1, 20, 27, 14, 28, 12, 21, 7, 21, 6, 28], [8, 16, 10, 7, 12, 16]],
    F: [17, [1, 0, 17, 1, 16, 7, 7, 6, 7, 11, 14, 11, 14, 17, 7, 17, 8, 28, 1, 28]],
    E: [17, [1, 1, 16, 0, 17, 6, 7, 7, 7, 11, 14, 11, 14, 16, 7, 17, 7, 22, 17, 21, 17, 27, 1, 28]],
    W: [27, [0, 1, 6, 0, 8, 18, 11, 6, 15, 6, 18, 18, 21, 0, 27, 1, 22, 28, 16, 27, 13, 15, 10, 28, 4, 27]],
    M: [26, [1, 28, 3, 0, 9, 1, 13, 13, 18, 0, 24, 1, 25, 28, 19, 28, 19, 12, 15, 22, 11, 22, 8, 12, 7, 28]],
    O: [20, [8, 0, 15, 1, 20, 8, 20, 19, 15, 27, 7, 28, 1, 20, 0, 9], [9, 7, 13, 7, 14, 13, 13, 20, 9, 21, 6, 15, 7, 9]],
    N: [20, [1, 28, 1, 1, 7, 0, 14, 16, 14, 0, 20, 1, 19, 28, 13, 27, 7, 13, 7, 28]],
    T: [20, [0, 1, 20, 0, 20, 6, 13, 7, 14, 28, 7, 28, 7, 7, 0, 7]],
    S: [18, [17, 2, 16, 8, 10, 6, 7, 8, 9, 11, 16, 14, 18, 20, 14, 27, 6, 28, 0, 25, 2, 19, 8, 22, 11, 21, 10, 18, 3, 15, 1, 8, 5, 1, 11, 0]],
    L: [17, [1, 0, 8, 1, 7, 21, 17, 20, 17, 27, 1, 28]],
    R: [19, [1, 1, 12, 0, 18, 5, 17, 12, 13, 16, 19, 28, 12, 28, 7, 18, 7, 28, 1, 28], [7, 6, 11, 6, 12, 9, 10, 12, 7, 12]],
  };
  const PRZECHYL = [-5, 4, -2, 6, -4, 3, -6, 5, -3, 4, -5, 2, 5, -4], PODSKOK = [0, 2, -2, 1, -1, 3, 0, -2, 2, -1, 1, -3, 2, 0];
  function wiersz(ctx, tekst, y, skala, nr) {
    const odstep = 3, szer = [...tekst].reduce((n, z) => n + (z === ' ' ? 13 : LITERY[z][0] + odstep), -odstep) * skala;
    let x = (W - szer) / 2;
    for (const z of tekst) {
      if (z === ' ') { x += 13 * skala; continue; }
      const [w, ...obrysy] = LITERY[z], n = nr++ % PRZECHYL.length;
      ctx.save();
      ctx.translate(x + (w * skala) / 2, y + PODSKOK[n] + 14 * skala);
      ctx.rotate((PRZECHYL[n] * Math.PI) / 180);
      ctx.scale(skala, skala);
      ctx.beginPath();
      for (const o of obrysy) { for (let i = 0; i < o.length; i += 2) ctx.lineTo(o[i] - w / 2, o[i + 1] - 14); ctx.closePath(); if (o !== obrysy.at(-1)) ctx.moveTo(obrysy.at(-1)[0] - w / 2, obrysy.at(-1)[1] - 14); }
      ctx.fill('evenodd');
      ctx.restore();
      x += (w + odstep) * skala;
    }
    return nr;
  }
  // Ostre piksele zamiast wygladzonych brzegow, w jednym kolorze.
  function wKolorze(obraz, kolor) {
    const { width, height } = obraz, c = plotno(width, height), ctx = c.getContext('2d'), dane = obraz.getContext('2d').getImageData(0, 0, width, height);
    for (let i = 3; i < dane.data.length; i += 4) dane.data[i] = dane.data[i] > 127 ? 255 : 0;
    ctx.putImageData(dane, 0, 0);
    ctx.globalCompositeOperation = 'source-in'; ctx.fillStyle = kolor; ctx.fillRect(0, 0, width, height);
    return c;
  }
  let gotowa = null;
  function plansza() {
    if (gotowa) return gotowa;
    gotowa = plotno(W, H);
    const ctx = gotowa.getContext('2d'), p = (x, y, w, h, kolor) => { ctx.fillStyle = kolor; ctx.fillRect(x, y, w, h); };
    const BOK = 24, TLA = ['#6e1410', '#82200f', '#5c0f14', '#74260c'], WZOR = ['#a03a14', '#430a0c'];
    for (let j = 0; j * BOK < H; j++) for (let i = 0; i * BOK < W; i++) { // tkanina: kwadraty z roznymi wzorami
      const x = i * BOK, y = j * BOK, nr = (i * 5 + j * 3 + ((i * j) % 4)) % 4;
      p(x, y, BOK, BOK, TLA[(i + j * 2) % 4]); p(x, y, BOK, 1, WZOR[1]); p(x, y, 1, BOK, WZOR[1]);
      if (nr === 0) for (let k = 3; k < 12; k += 4) { p(x + k, y + k, BOK - 2 * k, 1, WZOR[0]); p(x + k, y + BOK - 1 - k, BOK - 2 * k, 1, WZOR[0]); p(x + k, y + k, 1, BOK - 2 * k, WZOR[0]); p(x + BOK - 1 - k, y + k, 1, BOK - 2 * k, WZOR[0]); }
      if (nr === 1) for (let k = 0; k < BOK - 4; k++) for (const m of [4, 10, 16]) p(x + 2 + k, y + m + Math.abs((k % 8) - 4) - 1, 1, 2, WZOR[0]);
      if (nr === 2) for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) p(x + 3 + a * 5, y + 3 + b * 5, 3, 3, WZOR[(a + b) % 2]);
      if (nr === 3) for (let k = 0; k < 10; k++) { p(x + 12 - k, y + 2 + k, 1 + 2 * k, 1, k % 3 ? TLA[1] : WZOR[0]); p(x + 12 - k, y + 21 - k, 1 + 2 * k, 1, k % 3 ? TLA[1] : WZOR[0]); }
    }
    const napis = plotno(W, H), k = napis.getContext('2d');
    wiersz(k, 'MOMENTS LATER', 122, 1.08, wiersz(k, 'A FEW', 78, 1.3, 0));
    ctx.drawImage(wKolorze(napis, '#33060a'), 3, 3);
    ctx.drawImage(wKolorze(napis, '#ffa6ee'), 0, 0);
    return gotowa;
  }

  Object.assign(Robbo, { Porwanie, porwanyMysli: mysl, dymekRobota: dymek });
})();
