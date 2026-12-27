// Poziom w wersji z 1997 roku, uruchamianej z dyskietki. Zasady, fazy i sterowanie sa te same co w Plansza,
// a inne sa obraz i dzwiek: robot przeskakuje z pola na pole, a zamiast muzyki pika glosniczek komputera.
(function () {
  'use strict';
  const Robbo = (window.Robbo = window.Robbo || {});
  const { ekran, dzwiek, petla, pamiec, rok1997, litery97 } = Robbo;
  const { ctx } = ekran.warstwa97;
  const [BLEKIT, ZOLTY, BIALY] = [11, 14, 15]; // numery kolorow EGA
  const dwie = (n) => String(n).padStart(2, '0');
  const KOLOR_WYBUCHU_MS = 80;

  class Plansza97 extends Robbo.Plansza {
    get naWarstwie97() { return !this.pomoc; } // pomoc jest wspolna z nowa wersja
    get utwor() { return null; }
    graj(nazwa) { if (Robbo.EFEKTY[nazwa + '97']) dzwiek.graj(nazwa + '97'); }

    krok_odlot() { this.faza('premia'); } // statek w 1997 roku nie odlatywal

    // Po ostatnim poziomie i po GAME OVER od razu wpisuje sie imie, a za slaby wynik wraca do menu.
    wygrana() { this.doListy(this.rozgrywka.wynik(this.rozgrywka.nr)); }
    doRekordow() { this.doListy(this.rozgrywka.wynik(this.rozgrywka.nr + 1)); }
    doListy(wynik) {
      const miejsce = wynik ? pamiec.miejsce(wynik.punkty, '97') : -1;
      petla.natychmiast(() => (miejsce < 0 ? Robbo.menuGlowne() : new Robbo.Wpis97(miejsce, wynik)));
    }

    // Blyskaly po kolei tylko te pola, na ktorych cos zniknelo.
    na_wybuch({ x, y, obszar }) {
      this.graj('wybuch');
      this.wybuchy.push({ x, y, ms: 0, kolor: 1 }, ...obszar.filter((o) => o.zniszczone).map((o, i) => ({ ...o, ms: -60 * i })));
    }

    rysuj() {
      if (this.pomoc) { this.pomoc.rysuj(); return; }
      ekran.prostokat(0, 0, ekran.W, ekran.H, '#000000');
      rok1997.czysc(ctx);
      if (this.nazwaFazy === 'zapowiedz') {
        litery97.srodek(ctx, `LEVEL ${dwie(this.rozgrywka.nr + 1)}`, 140, BLEKIT);
        if (this.wFazie > 500) litery97.srodek(ctx, 'GET READY !', 190, BLEKIT);
      } else this.rysujPlansze();
      this.rysujPanel();
      if (this.nazwaFazy === 'gotowe') this.napis('LEVEL COMPLETE');
      if (this.nazwaFazy === 'koniecGry') this.napis('GAME OVER');
      if (this.pauza) this.rysujPauze();
    }

    rysujPlansze() {
      const { gra } = this, budowa = this.nazwaFazy === 'budowa';
      rok1997.pola(ctx, this.pola, budowa ? Math.floor(this.wFazie / this.tempoBudowy) : undefined);
      if (gra.bomba) rok1997.bomba(ctx, gra.bomba);
      if (!budowa && gra.stan === 'gra') {
        // W drodze do drugiego pomieszczenia robot stoi jeszcze w przejsciu.
        rok1997.robot(ctx, this.pola === gra.pola ? gra.robot : this.ruch, this.celuje ? 'dol' : this.znudzony()?.taniec || gra.robot.kierunek);
      }
      for (const w of this.wybuchy) {
        const nr = Math.floor(w.ms / KOLOR_WYBUCHU_MS);
        if (w.ms >= 0 && nr < 5) rok1997.wybuch(ctx, w, w.kolor || 11 + nr);
      }
    }

    rysujPanel() {
      const { gra, rozgrywka } = this;
      rok1997.panel(ctx, {
        poziom: rozgrywka.nr + 1, punkty: rozgrywka.punkty + gra.punkty, zycia: rozgrywka.zycia + gra.zycia,
        bomby: gra.bomby, sruby: gra.sruby, klucze: gra.klucze, czas: gra.czas, czasMax: gra.czasMax,
        premia: this.nazwaFazy === 'premia' ? (gra.premia > 0 ? 'BONUS' : 'TIME-BONUS') : null,
      });
    }

    napis(tresc) {
      rok1997.czysc(ctx, 185, 150, 271, 45);
      litery97.srodek(ctx, tresc, 158, BLEKIT);
    }

    // W oryginale nie bylo pauzy. Pozycje leza tam, gdzie w nowej wersji, bo wspolna jest obsluga dotyku.
    rysujPauze() {
      const { pozycje, wybrana, y, odstep } = this.pauza, h = 64 + 40 * pozycje.length;
      rok1997.czysc(ctx, 140, 128, 360, h);
      rok1997.ramka(ctx, 140, 128, 360, h, BIALY);
      rok1997.tekstSrodek(ctx, 'PAUSE', 148, BLEKIT, 2);
      pozycje.forEach(({ nazwa }, i) => rok1997.tekstSrodek(ctx, i === wybrana ? `> ${nazwa} <` : nazwa, (y + i * odstep) * 2, i === wybrana ? ZOLTY : BIALY, 2));
    }
  }

  Robbo.Plansza97 = Plansza97;
  // Poziom w tej wersji, ktora jest teraz uruchomiona.
  Robbo.nowaPlansza = (rozgrywka) => new (Robbo.stanowisko.wersja1997() ? Plansza97 : Robbo.Plansza)(rozgrywka);
})();
