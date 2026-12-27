// Czolowka studia: logo z 1997 zmienia sie w nowe (A albo B), a pod nim sklada sie slowo PREZENTUJE.
(function () {
  'use strict';
  const Robbo = (window.Robbo = window.Robbo || {});
  const { ekran, dzwiek, PALETA } = Robbo;
  const SLOWO = 'PREZENTUJE', SLOWO_START = 7200, SLOWO_CO = 160;
  const WERSJE = {
    A: { podpis: PALETA.r, przemiana: 'wiazka' },
    B: { podpis: PALETA.c, przemiana: 'blysk' },
  };

  class Intro extends Robbo.Film {
    // logo: 'A' albo 'B'. Bez podania logo zmienia sie co kilka obejrzanych czolowek.
    constructor(logo) {
      const wybrane = Boolean(WERSJE[logo]); // w adresie, do prob
      if (!wybrane) logo = Robbo.pamiec.nastepneLogo(Object.keys(WERSJE), Robbo.jajka.stan().znalezione.includes('loga'));
      const wersja = WERSJE[logo];
      super({
        dlugosc: 10000,
        dalej: () => new Robbo.Autor(),
        dzwieki: [
          ...[0, 1, 2, 3, 4, 5].map((i) => [i * 330, 'rysik']),
          ...[1, 2, 3, 4, 5, 6].map((i) => [2000 + i * 140, 'litera']),
          [3500, wersja.przemiana], [5000, 'obrot'], [6750, 'akord'],
          ...[1, 2, 3, 4, 5].map((i) => [SLOWO_START + i * SLOWO_CO, 'wybor']),
          [SLOWO_START + 6 * SLOWO_CO, () => { // widac juz wszystko, wiec czolowka jest obejrzana
            Robbo.jajka.logo(logo);
            if (!wybrane) Robbo.pamiec.obejrzanoLogo();
          }],
        ],
      });
      this.logo = logo;
      this.podpis = wersja.podpis;
      this.rysujLogo = Robbo.logoStudia(logo);
    }

    start() { dzwiek.muzyka(null); }

    obraz(ctx, t) {
      this.rysujLogo(ctx, t);
      const widac = Math.floor((t - SLOWO_START) / SLOWO_CO); // litery parami, od brzegow do srodka
      [...SLOWO].forEach((litera, i) => {
        if (Math.min(i, SLOWO.length - 1 - i) < widac) ekran.tekst(litera, 69 + i * 20, 184, this.podpis, 2);
      });
    }
  }

  Robbo.Intro = Intro;
})();
