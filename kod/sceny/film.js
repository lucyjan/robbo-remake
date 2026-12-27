// Scena-film: animacja zalezna tylko od czasu, z dzwiekami w podanych chwilach. Dowolny klawisz przechodzi dalej.
(function () {
  'use strict';
  const Robbo = (window.Robbo = window.Robbo || {});
  const { ekran, dzwiek, petla } = Robbo;

  // Gra dzwieki, ktorych chwila wypadla miedzy poprzednia a obecna klatka.
  // dzwieki: [[chwila w ms, nazwa efektu albo funkcja]]
  function odtworzSciezke(dzwieki, przed, po) {
    for (const [kiedy, co] of dzwieki) {
      if (przed > kiedy || po <= kiedy) continue;
      if (typeof co === 'function') co();
      else dzwiek.graj(co);
    }
  }

  class Film {
    // dalej: funkcja tworzaca nastepna scene.
    // Klasa pochodna rysuje w metodzie obraz(ctx, t).
    constructor({ dlugosc, dzwieki, dalej }) {
      Object.assign(this, { dlugosc, dzwieki, dalej, t: 0 });
    }

    krok(dt) {
      const przed = this.t;
      this.t += dt;
      odtworzSciezke(this.dzwieki, przed, this.t);
      if (this.t > this.dlugosc) petla.idz(this.dalej);
    }

    klawisz() { petla.idz(this.dalej); }

    get przyciskCofania() { return 'ukryty'; }
    get spoczynek() { return false; }

    rysuj() {
      ekran.prostokat(0, 0, ekran.W, ekran.H, '#000000');
      this.obraz(ekran.ctx, this.t);
    }
  }

  Object.assign(Robbo, { Film, odtworzSciezke });
})();
