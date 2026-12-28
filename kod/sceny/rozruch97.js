// Rozruch gry z dyskietki: DOS i wpisana nazwa programu. Po wyjsciu z gry (Quit) komputer sam oddaje dyskietke,
// monitor mruga jak przy zmianie trybu i od razu jest menu nowej wersji.
(function () {
  'use strict';
  const Robbo = (window.Robbo = window.Robbo || {});
  const { ekran, dzwiek, petla, rok1997 } = Robbo;
  const { ctx } = ekran.warstwa97;
  const SZARY = 7;
  // [kiedy pojawia sie wiersz, zacheta, co ktos wpisuje]
  const WIERSZE = [[200, 'C:\\>', 'A:'], [900, 'A:\\>', 'ROBBO.EXE']];
  const LITERA_MS = 110, KONIEC_MS = 2700;

  function kursor(t, x, y) { if (t % 400 < 250) rok1997.tekst(ctx, '_', x, y, SZARY, 2); }

  class Rozruch97 extends Robbo.Ekran97 {
    get spoczynek() { return false; }
    krok(dt) { super.krok(dt); if (this.t > KONIEC_MS) this.dalej(); }
    dalej() { petla.natychmiast(() => new Robbo.Intro97()); }
    obraz() {
      let koniec = null;
      WIERSZE.forEach(([od, zacheta, polecenie], i) => {
        if (this.t < od) return;
        const wiersz = zacheta + polecenie.slice(0, Math.max(0, Math.floor((this.t - od) / LITERA_MS) - 1));
        rok1997.tekst(ctx, wiersz, 10, 12 + i * 36, SZARY, 2);
        koniec = [10 + wiersz.length * 12, 12 + i * 36];
      });
      if (koniec) kursor(this.t, ...koniec);
    }
  }

  class Wyjscie97 extends Robbo.Ekran97 {
    get spoczynek() { return false; }
    start() { super.start(); Robbo.stanowisko.wysunDyskietke(); }
    dalej() {} // dalej idzie sie razem z dyskietka (zmienTryb)
    obraz() {
      rok1997.tekst(ctx, 'Thanks for playing The New World of Robbo.', 10, 30, SZARY, 2);
      rok1997.tekst(ctx, 'A:\\>', 10, 66, SZARY, 2);
      kursor(this.t, 58, 66);
    }
  }

  // Czarny ekran, zanim monitor zlapie nowy tryb.
  const CIEMNO_MS = 420, ZAPALA_MS = 350;
  class ZmianaTrybu {
    constructor() { this.t = 0; }
    get spoczynek() { return false; }
    get przyciskCofania() { return 'ukryty'; }
    start() { dzwiek.muzyka(null); dzwiek.graj('pstryk'); }
    krok(dt) {
      this.t += dt;
      if (this.t < CIEMNO_MS) return;
      petla.natychmiast(() => Robbo.menuGlowne());
      document.body.classList.add('zapala-sie');
      setTimeout(() => document.body.classList.remove('zapala-sie'), ZAPALA_MS);
    }
    rysuj() { ekran.prostokat(0, 0, ekran.W, ekran.H, '#000000'); }
  }

  Object.assign(Robbo, { Rozruch97, Wyjscie97, ZmianaTrybu });
})();
