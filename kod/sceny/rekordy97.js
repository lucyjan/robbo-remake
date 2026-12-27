// Rekordy i wpisywanie imienia z 1997 roku. Ta wersja ma wlasna liste.
(function () {
  'use strict';
  const Robbo = (window.Robbo = window.Robbo || {});
  const { ekran, dzwiek, petla, pamiec, plotno, rok1997, litery97 } = Robbo;
  const { ctx } = ekran.warstwa97;
  const [SZARY, CIEMNY, BLEKIT, ROZ, ZOLTY] = [7, 8, 11, 13, 14];
  const WERSJA = '97', WIERSZ_MS = 60, NAJDLUZSZE = 18;
  const CHWILA_MS = 500; // tyle Enter nie zapisuje imienia, zeby nie zrobil tego klawisz nacisniety przy GAME OVER

  // Napis z cieniem w dol i w lewo. Litera ma 12 pikseli. Najpierw caly cien, zeby nie zaslonil sasiednich liter.
  function zCieniem(tresc, x, y, nr) {
    for (const [d, kolor] of [[2, CIEMNY], [0, nr]]) [...tresc].forEach((z, i) => rok1997.tekst(ctx, z, x + i * 12 - d, y + d, kolor, 2));
  }

  class Rekordy97 extends Robbo.Ekran97 {
    constructor() { super(); this.lista = pamiec.rekordy(WERSJA); }
    get przyciskCofania() { return 'wroc'; }

    klik() {}
    klawisz(k) { if (k === 'akcja' || k === 'cofnij') this.dalej(); }
    dalej() {
      dzwiek.graj('zatwierdz97');
      petla.natychmiast(() => Robbo.menuGlowne(2));
    }

    obraz() {
      Robbo.naglowek97();
      litery97.pisz(ctx, 'High scores', 231, 151, SZARY);
      litery97.pisz(ctx, 'High scores', 232, 150, CIEMNY);
      for (const [tresc, x] of [['NAME', 172], ['SCORE', 371], ['LEVEL', 463]]) zCieniem(tresc, x, 208, BLEKIT);
      this.lista.slice(0, Math.floor(this.t / WIERSZ_MS)).forEach((r, i) => {
        const y = 235 + 20 * i;
        zCieniem(`${i + 1}.`.padStart(3), 50, y, ROZ);
        zCieniem(r.imie, 90, y, BLEKIT);
        zCieniem(String(r.punkty).padStart(7, '0'), 355, y, BLEKIT);
        zCieniem(String(r.poziom).padStart(2, '0'), 482, y, BLEKIT);
      });
      litery97.pisz(ctx, 'Back to menu', 200, 441, SZARY);
      litery97.pisz(ctx, 'Back to menu', 201, 440, BLEKIT);
      Robbo.strzalka97(180, 460, true, this.t);
    }
  }

  // Imie wpisuje sie na dole planszy, na ktorej skonczyla sie gra.
  class Wpis97 extends Robbo.Ekran97 {
    // miejsce: ktore na liscie, od 0. wynik: {punkty, poziom}
    constructor(miejsce, wynik) {
      super();
      Object.assign(this, { miejsce, nowy: { imie: '', ...wynik }, tlo: plotno(rok1997.W, rok1997.H) });
      this.tlo.getContext('2d').drawImage(ctx.canvas, 0, 0);
      this.znak = this.wpisz; // petla kieruje teraz klawisze tutaj
    }

    wpisz(z) {
      const { nowy } = this;
      if (z === 'Backspace') nowy.imie = nowy.imie.slice(0, -1);
      else if (z === 'Enter') {
        if (this.t < CHWILA_MS) return;
        nowy.imie = nowy.imie.trim() || 'Robbo';
        pamiec.dodajRekord(this.miejsce, nowy, WERSJA);
        this.znak = null;
        dzwiek.graj('zatwierdz97');
      } else this.tekst(nowy.imie + z);
    }
    // Caly tekst naraz, z klawiatury telefonu.
    tekst(t) { if (this.znak) this.nowy.imie = Robbo.doCzcionki(t).slice(0, NAJDLUZSZE); }

    dotknij() { if (this.znak) Robbo.dotyk.pisz(this.nowy.imie); else this.dalej(); }
    klik() {}
    klawisz(k) { if (k === 'akcja' || k === 'cofnij') this.dalej(); }
    dalej() { petla.natychmiast(() => new Rekordy97()); }

    obraz() {
      ctx.drawImage(this.tlo, 0, 0);
      rok1997.czysc(ctx, 270, 396, 370, 84);
      rok1997.czysc(ctx, 0, 450, 640, 30);
      const nr = this.miejsce + 1;
      rok1997.tekst(ctx, `${nr}${{ 1: 'st', 2: 'nd', 3: 'rd' }[nr] || 'th'} Place`, 280, 402, ZOLTY, 2);
      rok1997.tekst(ctx, Robbo.dotyk.jest ? 'Tap And Type Your Name:' : 'Enter Your Name:', 280, 424, ZOLTY, 2);
      rok1997.tekst(ctx, this.nowy.imie, 280, 446, BLEKIT, 2);
      if (this.znak) { ctx.fillStyle = Robbo.oryginal.EGA[BLEKIT]; ctx.fillRect(280 + this.nowy.imie.length * 12, 446, 10, 14); }
    }
  }

  Object.assign(Robbo, { Rekordy97, Wpis97 });
})();
