// Ekran startowy: wiersz polecen, w ktorym "wpisuje sie" uruchomienie gry.
// Przegladarka pozwala na dzwiek dopiero po klawiszu albo kliknieciu, wiec dzieki temu intro gra od poczatku.
(function () {
  'use strict';
  const Robbo = (window.Robbo = window.Robbo || {});
  const { ekran, dzwiek, PALETA, zakres } = Robbo;
  const SZARY = '#aaaaaa';
  const WIERSZE = [
    { zacheta: 'C:\\>', polecenie: 'CD ROBBO', start: 400 },
    { zacheta: 'C:\\ROBBO>', polecenie: 'ROBBO.EXE', start: 1300 },
  ];
  const ZNAK_MS = 70, ZACHETA_PRZED_MS = 250, GOTOWE = 2100;

  class EkranStartowy extends Robbo.Film {
    constructor() {
      super({ dlugosc: Infinity, dzwieki: [], dalej: () => new Robbo.Intro() });
    }

    start() { dzwiek.muzyka(null); }

    klawisz() {
      dzwiek.graj('zatwierdz');
      super.klawisz();
    }

    klik() { this.klawisz(); }
    get spoczynek() { return true; }

    obraz(ctx, t) {
      WIERSZE.forEach(({ zacheta, polecenie, start }, i) => {
        if (i && t < start - ZACHETA_PRZED_MS) return;
        const ile = Math.floor(zakres((t - start) / (polecenie.length * ZNAK_MS)) * polecenie.length);
        const tekst = zacheta + polecenie.slice(0, ile), y = 12 + i * 20;
        ekran.tekst(tekst, 10, y, SZARY);
        const nastepny = WIERSZE[i + 1];
        const aktywny = !nastepny || t < nastepny.start - ZACHETA_PRZED_MS;
        if (aktywny && t % 400 < 220) ekran.prostokat(10 + tekst.length * 6, y + 6, 5, 1, SZARY);
      });
      if (t > GOTOWE && (t - GOTOWE) % 900 < 600) ekran.tekstSrodek(Robbo.zacheta(), 112, PALETA.y, 2);
    }
  }

  Robbo.EkranStartowy = EkranStartowy;
})();
