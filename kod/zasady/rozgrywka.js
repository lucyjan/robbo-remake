// Cala rozgrywka: numer poziomu, zycia i punkty przenoszone miedzy poziomami.
(function () {
  'use strict';
  const Robbo = (window.Robbo = window.Robbo || {});

  class Rozgrywka {
    // zapisz: funkcja dostajaca stan do zapamietania (albo null po zakonczeniu gry).
    // proba: tryb pracy nad gra, bez utraty zyc, bez zapisu i z powtarzaniem jednego poziomu.
    // zKodu: poziom wybrany tajnym kodem, wiec wynik nie liczy sie do rekordow.
    constructor({ plansze, stan, trudnosc, zCzasem, zapisz = () => {}, proba = false, zKodu = false }) {
      this.plansze = plansze;
      this.zapisz = zapisz;
      this.proba = proba;
      this.zKodu = zKodu;
      Object.assign(this, { nr: 0, zycia: plansze.zycia, punkty: 0, trudnosc, zCzasem }, stan);
      this.zapamietaj();
    }

    get poziom() { return this.plansze.poziomy[this.nr]; }

    zapamietaj() {
      if (this.proba) return;
      const { nr, zycia, punkty, trudnosc, zCzasem } = this;
      this.zapisz({ nr, zycia, punkty, trudnosc, zCzasem });
    }

    // Wynik do tabeli rekordow albo undefined, gdy sie nie liczy.
    wynik(poziom) { return this.zKodu ? undefined : { punkty: this.punkty, poziom }; }

    zakoncz() { if (!this.proba) this.zapisz(null); }

    nowaGra() {
      return new Robbo.Gra(this.poziom, { trudnosc: this.trudnosc, zCzasem: this.zCzasem });
    }

    // Punkty i zycia z nieudanej proby przepadaja, wiec nie da sie ich nabijac w kolko.
    // Zwraca false, gdy to bylo ostatnie zycie.
    strataZycia() {
      if (this.proba) return true;
      this.zycia--;
      if (this.zycia > 0) { this.zapamietaj(); return true; }
      this.zakoncz();
      return false;
    }

    // Zwraca false, gdy to byl ostatni poziom.
    ukonczony(gra) {
      if (this.proba) return true;
      this.punkty += gra.punkty;
      this.zycia = Math.min(99, this.zycia + gra.zycia);
      this.nr++;
      if (this.nr < this.plansze.poziomy.length) { this.zapamietaj(); return true; }
      this.zakoncz();
      return false;
    }
  }

  Robbo.Rozgrywka = Rozgrywka;
})();
