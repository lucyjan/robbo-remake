// Tabela rekordow z wpisywaniem imienia oraz ekran zwyciestwa.
(function () {
  'use strict';
  const Robbo = (window.Robbo = window.Robbo || {});
  const { ekran, dzwiek, petla, pamiec, kampanie, efekty, Gwiazdy, PALETA, doCzcionki, zakres, krzywe, miedzy } = Robbo;
  const NAJDLUZSZE = 18;

  class Rekordy {
    // Kazda kampania ma swoja tabele, a strzalki w bok przechodza miedzy nimi.
    // wynik: {punkty, poziom} po skonczonej grze. Bez niego to zwykly podglad listy.
    constructor(wynik, kampania) {
      this.gwiazdy = new Gwiazdy();
      this.wszystkie = kampanie.wszystkie();
      if (kampania && !this.wszystkie.includes(kampania)) this.wszystkie = [kampania, ...this.wszystkie.filter((k) => kampanie.szufladka(k) !== kampanie.szufladka(kampania))];
      this.pokaz(Math.max(0, this.wszystkie.findIndex((k) => (kampania ? k === kampania : kampanie.szufladka(k) === pamiec.ostatnia()))));
      this.miejsce = wynik ? pamiec.miejsce(wynik.punkty, this.szufladka) : -1;
      if (this.miejsce >= 0) {
        this.nowy = { imie: '', ...wynik };
        this.lista.splice(this.miejsce, 0, this.nowy);
        this.lista.length = Math.min(10, this.lista.length);
        this.znak = this.wpisz; // petla kieruje teraz klawisze tutaj
      }
    }

    pokaz(nr) {
      this.t = 0;
      this.nr = nr;
      this.szufladka = kampanie.szufladka(this.wszystkie[nr]);
      this.lista = pamiec.rekordy(this.szufladka);
    }

    start() { dzwiek.muzyka('tytul'); }

    krok(dt) {
      this.t += dt;
      this.gwiazdy.krok(dt);
    }

    wpisz(z) {
      const { nowy } = this;
      if (z === 'Backspace') nowy.imie = nowy.imie.slice(0, -1);
      else if (z === 'Enter') {
        nowy.imie = nowy.imie.trim() || 'ROBBO';
        pamiec.dodajRekord(this.miejsce, nowy, this.szufladka);
        this.znak = null;
        dzwiek.graj('koniec');
        return;
      } else nowy.imie = (nowy.imie + doCzcionki(z.toUpperCase())).slice(0, NAJDLUZSZE);
      dzwiek.graj('litera');
    }

    // Caly tekst naraz, z klawiatury telefonu.
    tekst(t) {
      if (!this.znak) return;
      this.nowy.imie = doCzcionki(t.toUpperCase()).slice(0, NAJDLUZSZE);
      dzwiek.graj('litera');
    }

    get przyciskCofania() { return this.znak ? 'ukryty' : 'wroc'; }

    dotknij(x, y) {
      if (this.znak) Robbo.dotyk.pisz(this.nowy.imie);
      else if (y < 42 && this.wszystkie.length > 1) this.klawisz(x < ekran.W / 2 ? 'lewo' : 'prawo');
      else this.klawisz('akcja');
    }

    klawisz(k) {
      const ile = this.wszystkie.length;
      if ((k === 'lewo' || k === 'prawo') && ile > 1) {
        dzwiek.graj('wybor');
        this.nowy = null;
        this.pokaz((this.nr + (k === 'prawo' ? 1 : ile - 1)) % ile);
      }
      if (k === 'akcja' || k === 'cofnij') {
        dzwiek.graj('zatwierdz');
        petla.idz(() => Robbo.menuGlowne());
      }
    }

    rysuj() {
      this.gwiazdy.rysuj();
      const { nazwa, rok } = this.wszystkie[this.nr], tytul = rok ? `${nazwa} ${rok}` : nazwa;
      ekran.tekstSrodek('HIGH SCORES', 8, PALETA.y, 2);
      ekran.tekstSrodek(this.wszystkie.length > 1 && !this.znak ? `< ${tytul} >` : tytul, 29, PALETA.c);
      ekran.tekst('NAME', 54, 43, PALETA.C);
      ekran.tekst('SCORE', 206, 43, PALETA.C);
      ekran.tekst('LEVEL', 270, 43, PALETA.C);
      if (!this.lista.length) ekran.tekstSrodek('NO SCORES YET', 112, PALETA.g);
      this.lista.forEach((r, i) => {
        const p = krzywe.wyhamuj(zakres((this.t - i * 60) / 300));
        if (p <= 0) return;
        const x = miedzy(ekran.W, 0, p), y = 57 + i * 16, moj = r === this.nowy;
        const kursor = moj && this.znak && this.t % 500 < 300 ? '_' : '';
        const kolor = moj ? PALETA.c : i < 3 ? PALETA.w : PALETA.g;
        ekran.tekst(String(i + 1).padStart(2) + '.', x + 28, y, PALETA.M);
        ekran.tekst(r.imie + kursor, x + 54, y, kolor);
        ekran.tekst(String(r.punkty).padStart(6), x + 200, y, kolor);
        ekran.tekst(r.poziom ? String(r.poziom).padStart(2, '0') : '--', x + 279, y, kolor);
      });
      ekran.tekstSrodek(this.znak ? (Robbo.dotyk.jest ? 'TAP HERE AND TYPE YOUR NAME' : 'ENTER YOUR NAME') : Robbo.zacheta(), 222, this.znak ? PALETA.c : PALETA.G);
    }
  }

  class Zwyciestwo {
    // wynik: to, co trafi do tabeli rekordow (moze go nie byc), kampania: ta, ktora sie skonczyla.
    constructor(punkty, wynik, kampania = Robbo.PLANSZE) {
      this.t = 0;
      this.kampania = kampania;
      this.finis = kampania.finis || [`YOU FINISHED ${kampania.nazwa}`, kampania.autor ? `LEVELS BY ${kampania.autor}` : ''];
      this.punkty = punkty;
      this.wynik = wynik;
      this.gwiazdy = new Gwiazdy(110);
    }

    start() { dzwiek.muzyka('tytul'); dzwiek.graj('koniec'); }

    krok(dt) {
      this.t += dt;
      this.gwiazdy.krok(dt, 5);
      const { x, y } = this.statek();
      if (Math.random() < dt / 30) efekty.iskry(x - 14, y, [PALETA.y, PALETA.Y, PALETA.r], 1, 30);
    }

    get przyciskCofania() { return 'ukryty'; }

    statek() {
      return { x: miedzy(-30, 168, krzywe.wyhamuj(zakres(this.t / 2500))), y: 118 + Math.sin(this.t / 350) * 8 };
    }

    klawisz(k) {
      if (this.t > 1200 && (k === 'akcja' || k === 'cofnij')) petla.idz(() => new Rekordy(this.wynik, this.kampania));
    }

    rysuj() {
      this.gwiazdy.rysuj();
      const { x, y } = this.statek();
      ekran.kafel('statek' + (Math.floor(this.t / 90) % 3), x - 8, y - 8, 3);
      if (this.t > 1500) ekran.tekstSrodek('CONGRATULATIONS!', 36, PALETA.y, 2);
      if (this.t > 2100) ekran.tekstSrodek(this.finis[0], 62, PALETA.w);
      if (this.t > 2700) ekran.tekstSrodek(`YOUR SCORE: ${this.punkty}`, 172, PALETA.c);
      if (this.t > 3300) ekran.tekstSrodek(this.finis[1], 194, PALETA.G);
      if (this.t > 3900 && this.t % 900 < 600) ekran.tekstSrodek(Robbo.zacheta(), 222, PALETA.g);
    }
  }

  Object.assign(Robbo, { Rekordy, Zwyciestwo });
})();
