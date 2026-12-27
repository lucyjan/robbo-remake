// Rozruch gry z dyskietki: DOS, wpisana nazwa programu i od razu pierwszy poziom z 1997 roku.
// Taka gra nie rusza stanu zapisanego w nowej wersji, bo ten lezy na dysku twardym.
(function () {
  'use strict';
  const Robbo = (window.Robbo = window.Robbo || {});
  const { ekran, dzwiek, petla, rok1997, ustawienia } = Robbo;
  const { ctx } = ekran.warstwa97;
  const SZARY = 7;
  // [kiedy pojawia sie wiersz, zacheta, co ktos wpisuje]
  const WIERSZE = [[200, 'C:\\>', 'A:'], [900, 'A:\\>', 'ROBBO.EXE']];
  const LITERA_MS = 110, KONIEC_MS = 2700;

  class Rozruch97 {
    constructor() { this.t = 0; }
    get naWarstwie97() { return true; }
    get przyciskCofania() { return 'ukryty'; }
    get spoczynek() { return false; }

    start() { dzwiek.muzyka(null); }
    krok(dt) { if ((this.t += dt) > KONIEC_MS) this.dalej(); }
    klawisz() { this.dalej(); }
    klik() { this.dalej(); }
    dotknij() { this.dalej(); }

    dalej() {
      const { trudnosc, zCzasem } = ustawienia;
      petla.natychmiast(() => Robbo.nowaPlansza(new Robbo.Rozgrywka({ plansze: Robbo.plansze, trudnosc, zCzasem })));
    }

    rysuj() {
      ekran.prostokat(0, 0, ekran.W, ekran.H, '#000000');
      rok1997.czysc(ctx);
      let kursor = null;
      WIERSZE.forEach(([od, zacheta, polecenie], i) => {
        if (this.t < od) return;
        const wiersz = zacheta + polecenie.slice(0, Math.max(0, Math.floor((this.t - od) / LITERA_MS) - 1));
        rok1997.tekst(ctx, wiersz, 10, 12 + i * 36, SZARY, 2);
        kursor = [10 + wiersz.length * 12, 26 + i * 36];
      });
      if (kursor && this.t % 400 < 250) rok1997.tekst(ctx, '_', kursor[0], kursor[1] - 14, SZARY, 2);
    }
  }

  Robbo.Rozruch97 = Rozruch97;
})();
