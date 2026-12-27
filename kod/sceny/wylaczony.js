// Czarny ekran po wylaczeniu komputera na biurku (zob. stanowisko.js).
// Obraz zapada sie do kreski, a potem do punktu, jak w starym monitorze. Gra jest wtedy naprawde wylaczona.
(function () {
  'use strict';
  const Robbo = (window.Robbo = window.Robbo || {});
  const { ekran, dzwiek, plotno, PALETA, zakres, miedzy } = Robbo;
  const KRESKA_MS = 150, PUNKT_MS = 200, GASNIE_MS = 250;

  class Wylaczony {
    constructor() {
      this.t = 0;
      this.ostatni = plotno(ekran.W, ekran.H);
      const { canvas } = ekran.warstwa97.ctx; // obraz wersji z 1997 roku lezy na osobnym plotnie
      this.ostatni.getContext('2d').drawImage(canvas.hidden ? ekran.ctx.canvas : canvas, 0, 0, ekran.W, ekran.H);
    }

    get wylaczony() { return true; }
    get przyciskCofania() { return 'ukryty'; }
    get spoczynek() { return false; }

    start() { dzwiek.muzyka(null); }
    krok(dt) { this.t += dt; }

    // Oprocz wylacznika dziala tez Enter i stukniecie w ekran, zeby nikt nie utknal na czarnym ekranie.
    klawisz(k) { if (k === 'akcja') Robbo.stanowisko.wlacz(); }
    dotknij() { Robbo.stanowisko.wlacz(); }

    rysuj() {
      const { W, H, ctx } = ekran, { t } = this;
      ekran.prostokat(0, 0, W, H, '#000000');
      if (t < KRESKA_MS) {
        const h = Math.max(2, Math.round(miedzy(H, 2, zakres(t / KRESKA_MS))));
        ctx.drawImage(this.ostatni, 0, Math.round((H - h) / 2), W, h);
        ctx.globalAlpha = 0.7 * (t / KRESKA_MS);
        ekran.prostokat(0, (H - h) / 2, W, h, PALETA.w);
      } else if (t < KRESKA_MS + PUNKT_MS) {
        const w = Math.round(miedzy(W, 4, zakres((t - KRESKA_MS) / PUNKT_MS)));
        ekran.prostokat((W - w) / 2, H / 2 - 1, w, 2, PALETA.w);
      } else if (t < KRESKA_MS + PUNKT_MS + GASNIE_MS) {
        ctx.globalAlpha = 1 - (t - KRESKA_MS - PUNKT_MS) / GASNIE_MS;
        ekran.prostokat(W / 2 - 2, H / 2 - 1, 4, 2, PALETA.w);
      }
      ctx.globalAlpha = 1;
    }
  }

  Robbo.Wylaczony = Wylaczony;
})();
