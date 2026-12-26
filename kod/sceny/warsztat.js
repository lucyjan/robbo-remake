// Sceny do pracy nad gra: sam wybuch i sam odlot w petli oraz galeria wszystkich kafli.
(function () {
  'use strict';
  const Robbo = (window.Robbo = window.Robbo || {});
  const { ekran, PALETA } = Robbo;

  const POLIGON = {
    czas: { latwy: 999, sredni: 999, trudny: 999 }, bomby: 0, premia: 0,
    pomieszczenia: [[
      '                     ', '                     ', '                     ',
      '      111111111      ', '      1       1      ', '      1  zbz  1      ', '      1  b z  1      ',
      '      1  ztb  1      ', '      1 r     1      ', '      111111111      ',
      '                     ', '                     ', '                     ',
    ]],
  };

  class Wybuch extends Robbo.Plansza {
    constructor() {
      super(new Robbo.Rozgrywka({ plansze: { zycia: 1, poziomy: [POLIGON] }, trudnosc: 'sredni', zCzasem: true, proba: true }));
    }
    odNowa() {
      super.odNowa();
      this.tempoBudowy = 0.5;
      this.faza('budowa');
    }
    krok_gra(dt) {
      if (this.wFazie > 400 && !this.podlozona) { this.podlozona = true; this.gra.bomba = { x: 10, y: 6, ms: 900 }; }
      super.krok_gra(dt);
      if (this.wFazie > 2500) { this.podlozona = false; this.odNowa(); }
    }
  }

  const LADOWISKO = {
    czas: { latwy: 25, sredni: 25, trudny: 25 }, bomby: 0, premia: 100,
    pomieszczenia: [[
      '111111111111111111111', '1   b    1     b    1', '1 b    b 1  b     b 1', '1111  111111  b  1111', '1   b     b      b  1',
      '1 1111  b  11111  b 1', '1 b  1     1   b    1', '1    1 b   1 b   1111', '1 b     b      b    1', '111111 111111 1111111',
      '1r      k1  b    b  1', '111111111    b      1', '111111111111111111111',
    ]],
  };

  // Koniec poziomu: robot sam dochodzi do statku, potem odlot i liczenie premii.
  class Odlot extends Robbo.Plansza {
    constructor() {
      super(new Robbo.Rozgrywka({ plansze: { zycia: 1, poziomy: [LADOWISKO] }, trudnosc: 'sredni', zCzasem: true, proba: true }));
    }
    odNowa() {
      super.odNowa();
      this.tempoBudowy = 0.5;
      this.faza('budowa');
    }
    krok_gra(dt) {
      super.krok_gra(dt);
      if (this.nazwaFazy === 'gra' && this.wFazie > 500 && !this.ruch && this.gra.stan === 'gra') this.odtworz(this.gra.ruch('prawo'));
    }
    dalej() { this.odNowa(); }
  }

  class Galeria {
    constructor() { this.t = 0; this.nr = 0; }
    krok(dt) { this.t += dt; }
    klawisz(k) {
      const ile = ekran.klatki.length;
      const o = { lewo: -1, prawo: 1, gora: -16, dol: 16 }[k];
      if (o) this.nr = (this.nr + o + ile) % ile;
    }
    rysuj() {
      ekran.klatki.forEach((nazwa, i) => {
        const x = 8 + (i % 16) * 20, y = 8 + Math.floor(i / 16) * 20;
        ekran.prostokat(x - 1, y - 1, 18, 18, i === this.nr ? PALETA.y : '#1a2040');
        ekran.prostokat(x, y, 16, 16, '#0e1124');
        ekran.kafel(nazwa, x, y);
      });
      const nazwa = ekran.klatki[this.nr];
      ekran.prostokat(20, 142, 80, 80, '#0e1124');
      ekran.kafel(nazwa, 52, 174, 5);
      // Klatki o tej samej nazwie i kolejnym numerze pokazujemy jako animacje.
      const rdzen = nazwa.replace(/\d$/, '');
      const animacja = /\d$/.test(nazwa) && !/^(mur|klucz|drzwi|punkty|podloga)/.test(nazwa) ? ekran.klatki.filter((n) => n.replace(/\d$/, '') === rdzen) : [nazwa];
      ekran.prostokat(116, 142, 80, 80, '#0e1124');
      ekran.kafel(animacja[Math.floor(this.t / 110) % animacja.length], 148, 174, 5);
      ekran.tekst(nazwa.toUpperCase(), 212, 150, PALETA.c);
      ekran.tekst(`FRAMES: ${animacja.length}`, 212, 164, PALETA.g);
      ekran.tekst('ARROWS: SELECT', 212, 210, PALETA.G);
    }
  }

  Object.assign(Robbo, { Wybuch, Odlot, Galeria });
})();
