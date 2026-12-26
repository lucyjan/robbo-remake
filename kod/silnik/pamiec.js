// Ustawienia, zapis gry i rekordy trzymane w przegladarce.
(function () {
  'use strict';
  const Robbo = (window.Robbo = window.Robbo || {});
  const PREFIKS = 'robbo-remake.';

  // Przegladarka moze blokowac pamiec (np. tryb prywatny), a gra ma wtedy dalej dzialac.
  function czytaj(klucz, domyslnie) {
    try {
      const zapis = JSON.parse(localStorage.getItem(PREFIKS + klucz));
      return zapis ?? domyslnie;
    } catch { return domyslnie; }
  }
  function zapisz(klucz, wartosc) {
    try { localStorage.setItem(PREFIKS + klucz, JSON.stringify(wartosc)); } catch { /* gramy bez zapisu */ }
  }

  const DOMYSLNE = { trudnosc: 'sredni', zCzasem: true, muzyka: 7, efekty: 7, crt: true, krzyzak: true, monitor: false };
  // Lista wynikow, z ktora gra startowala w 1997 roku.
  const REKORDY = [
    ['G.I.L.', 10000], ['ANZELMO', 9000], ['CIMEK', 8000], ['SEBO', 7000], ['SUPER AGENT G.I.L.', 6000],
    ['A.N.Z.', 5000], ['P.C.K.', 4000], ['SEBAK', 3000], ['G.I.L. STUDIO 1997', 2000], ['ROBBO', 1000],
  ].map(([imie, punkty]) => ({ imie, punkty, poziom: 0 }));

  // Numer w nazwie rosnie, gdy zmienia sie znaczenie ustawien (2: nowa skala glosnosci muzyki).
  Robbo.ustawienia = { ...DOMYSLNE, ...czytaj('ustawienia-2', {}) };

  Robbo.pamiec = {
    zapiszUstawienia() { zapisz('ustawienia-2', Robbo.ustawienia); },
    // Kolejne logo z listy, inne niz poprzednio. Pierwsze jest losowe.
    nastepneLogo(lista) {
      const i = lista.indexOf(czytaj('logo', null));
      const logo = i < 0 ? lista[Math.floor(Math.random() * lista.length)] : lista[(i + 1) % lista.length];
      zapisz('logo', logo);
      return logo;
    },
    gra: () => czytaj('gra', null),
    zapiszGre(stan) { zapisz('gra', stan); },
    rekordy: () => czytaj('rekordy', [...REKORDY]),
    // Miejsce na liscie (od 0) albo -1, gdy wynik sie nie miesci.
    miejsce(punkty) {
      const i = this.rekordy().findIndex((r) => punkty > r.punkty);
      return punkty > 0 ? i : -1;
    },
    dodajRekord(miejsce, rekord) {
      const lista = this.rekordy();
      lista.splice(miejsce, 0, rekord);
      zapisz('rekordy', lista.slice(0, 10));
    },
  };
})();
