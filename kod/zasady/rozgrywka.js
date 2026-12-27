// Cala rozgrywka: numer poziomu, zycia i punkty przenoszone miedzy poziomami.
(function () {
  'use strict';
  const Robbo = (window.Robbo = window.Robbo || {});

  // Czym roznia sie poziomy trudnosci. Trudny gra jak oryginal, tylko z cofaniem.
  // zycia: ile wiecej na start, czas: ile razy dluzszy od sredniego (bez tego: prosto z planszy), cofanie: cena w punktach.
  const TRUDNOSCI = {
    latwy: { zycia: 3, czas: 1.5, cofanie: 5 },
    sredni: { zycia: 1, cofanie: 10 },
    trudny: { zycia: 0, cofanie: 25 },
  };

  class Rozgrywka {
    // zapisz: funkcja dostajaca stan do zapamietania (albo null po zakonczeniu gry).
    // proba: tryb pracy nad gra, bez utraty zyc, bez zapisu i z powtarzaniem jednego poziomu.
    // zKodu: poziom wybrany tajnym kodem, wiec wynik nie liczy sie do rekordow.
    // oryginal: wersja z 1997 roku, bez zadnych ulatwien.
    // edytor: funkcja, ktora wraca do edytora, gdy plansza jest probowana prosto z niego.
    constructor({ plansze, stan, trudnosc, zCzasem, zapisz = () => {}, proba = false, zKodu = false, oryginal = false, edytor = null }) {
      this.plansze = plansze;
      this.zapisz = zapisz;
      this.proba = proba;
      this.zKodu = zKodu;
      this.oryginal = oryginal;
      this.edytor = edytor;
      Object.assign(this, { nr: 0, punkty: 0, trudnosc, zCzasem }, stan);
      this.zycia = stan?.zycia ?? this.zyciaNaStart;
      this.zapamietaj();
    }

    get poziom() { return this.plansze.poziomy[this.nr]; }
    get numer() { return (this.plansze.pierwszy || 1) + this.nr; } // ten, ktory widzi gracz

    get ulatwienia() { return this.oryginal ? {} : TRUDNOSCI[this.trudnosc]; }
    get zyciaNaStart() { return this.plansze.zycia + (this.ulatwienia.zycia || 0); }
    get kosztCofania() { return this.ulatwienia.cofanie ?? null; } // null: cofac sie nie da
    // Po GAME OVER mozna zaczac od tej samej planszy, ale z zerem punktow.
    get moznaKontynuowac() { return !this.oryginal && !this.zKodu && this.nr > 0; }

    zapamietaj() {
      if (this.proba) return;
      const { nr, zycia, punkty, trudnosc, zCzasem } = this;
      this.zapisz({ nr, zycia, punkty, trudnosc, zCzasem });
    }

    // Wynik do tabeli rekordow albo undefined, gdy sie nie liczy.
    wynik(poziom) { return this.zKodu ? undefined : { punkty: this.punkty, poziom }; }

    zakoncz() { if (!this.proba) this.zapisz(null); }

    nowaGra() {
      const { poziom, trudnosc, zCzasem, ulatwienia } = this;
      const czas = ulatwienia.czas ? Math.floor(Robbo.czasPoziomu(poziom, 'sredni') * ulatwienia.czas) : Robbo.czasPoziomu(poziom, trudnosc);
      return new Robbo.Gra(poziom, { zCzasem, czas });
    }

    // Punkty i zycia z nieudanej proby przepadaja, wiec nie da sie ich nabijac w kolko.
    // Zwraca false, gdy to bylo ostatnie zycie.
    strataZycia() {
      if (this.proba) return true;
      this.zycia--;
      if (this.zycia > 0) { this.zapamietaj(); return true; }
      const { nr, zyciaNaStart, trudnosc, zCzasem } = this;
      this.zapisz(this.moznaKontynuowac ? { nr, zycia: zyciaNaStart, punkty: 0, trudnosc, zCzasem } : null);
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
