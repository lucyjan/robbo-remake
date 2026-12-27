// Krzywe ruchu, iskry, wstrzas ekranu i gwiezdne tlo.
(function () {
  'use strict';
  const Robbo = (window.Robbo = window.Robbo || {});
  const { ekran, PALETA } = Robbo;

  const zakres = (v) => Math.max(0, Math.min(1, v));
  const miedzy = (a, b, p) => a + (b - a) * p;
  const krzywe = {
    plynnie: (p) => p * p * (3 - 2 * p),
    wyhamuj: (p) => 1 - (1 - p) ** 3,
    przestrzel: (p) => 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2,
  };

  let czastki = [];
  let wstrzas = { ms: 0, moc: 0 };

  const efekty = {
    iskry(x, y, kolory, ile, moc = 60) {
      for (let i = 0; i < ile; i++) {
        const kat = Math.random() * Math.PI * 2, v = moc * (0.4 + Math.random());
        czastki.push({ x, y, vx: Math.cos(kat) * v, vy: Math.sin(kat) * v, ms: 0, zycie: 300 + Math.random() * 400, kolor: kolory[i % kolory.length] });
      }
    },
    wstrzas(ms, moc) { wstrzas = { ms, moc }; },
    czysc() { czastki = []; wstrzas.ms = 0; },

    krok(dt) {
      wstrzas.ms -= dt;
      czastki = czastki.filter((c) => {
        c.ms += dt;
        c.x += (c.vx * dt) / 1000;
        c.y += (c.vy * dt) / 1000;
        c.vy += dt * 0.12;
        return c.ms < c.zycie;
      });
    },
    przesun() {
      if (wstrzas.ms <= 0) return;
      const los = () => Math.round((Math.random() * 2 - 1) * wstrzas.moc);
      ekran.ctx.translate(los(), los());
    },
    rysuj() {
      for (const c of czastki) ekran.prostokat(c.x, c.y, 2, 2, c.kolor);
    },
  };

  class Gwiazdy {
    constructor(ile = 70) {
      this.lista = Array.from({ length: ile }, (_, i) => ({
        x: Math.random() * ekran.W, y: Math.random() * ekran.H, v: 8 + (i % 3) * 14, kolor: [PALETA.d, PALETA.G, PALETA.w][i % 3],
      }));
    }
    krok(dt, tempo = 1) {
      for (const g of this.lista) {
        g.x -= (g.v * tempo * dt) / 1000;
        if (g.x < 0) g.x += ekran.W;
      }
    }
    rysuj() {
      for (const g of this.lista) ekran.prostokat(g.x, g.y, 1, 1, g.kolor);
    }
  }

  Object.assign(Robbo, { zakres, miedzy, krzywe, efekty, Gwiazdy });
})();
