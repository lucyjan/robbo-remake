// Zasady jednego poziomu. Bez grafiki, dzwieku i klawiatury, wiec latwo je testowac.
// Kazda akcja zwraca liste zdarzen, ktore scena zamienia na animacje i dzwieki.
(function () {
  'use strict';
  const Robbo = (window.Robbo = window.Robbo || {});

  const KOLUMNY = 21;
  const WIERSZE = 13;
  const KIERUNKI = { lewo: [-1, 0], prawo: [1, 0], gora: [0, -1], dol: [0, 1] };
  const LONT_MS = 2000;
  const TELEPORTY = 'ABCDEF';
  const PRZEJSCIA = 'GHIJKLMN';
  const KLUCZE = '6789';
  const NISZCZY_BOMBA = 'zbo';
  const KLUCZ_DO_DRZWI = { 2: '6', 3: '7', 4: '8', 5: '9' };
  const PUNKTY = { t: 150, o: 65, p: 1000, q: 500, l: 0, 6: 75, 7: 75, 8: 75, 9: 75, drzwi: 50, zniszczone: 25 };

  // A-B, C-D... : znak z pary do podanego.
  const para = (zbior, znak) => zbior[zbior.indexOf(znak) ^ 1];

  class Gra {
    constructor(poziom, { trudnosc = 'sredni', zCzasem = true } = {}) {
      this.pokoje = poziom.pomieszczenia.map((wiersze) => wiersze.map((w) => [...w]));
      this.bomby = poziom.bomby;
      this.premia = poziom.premia;
      this.czas = zCzasem ? poziom.czas[trudnosc] * 1000 : null; // null: gra bez limitu
      this.czasMax = this.czas;
      this.punkty = 0;
      this.zycia = 0;       // zebrane w tym poziomie
      this.sruby = 0;
      this.klucze = [];
      this.bomba = null;    // podlozona: {x, y, ms}
      this.stan = 'gra';    // 'gra' | 'smierc' | 'koniec'
      this.dlaKazdegoPola((znak, x, y, nr) => {
        if (znak === 'r') {
          this.nr = nr;
          this.robot = { x, y, kierunek: 'dol' };
          this.pokoje[nr][y][x] = ' ';
        }
        if (znak === 't') this.sruby++;
      });
    }

    get pola() { return this.pokoje[this.nr]; }

    dlaKazdegoPola(funkcja) {
      this.pokoje.forEach((pola, nr) => pola.forEach((wiersz, y) => [...wiersz].forEach((znak, x) => funkcja(znak, x, y, nr))));
    }

    znajdz(szukany, tylkoTu = false) {
      let wynik = null;
      this.dlaKazdegoPola((znak, x, y, nr) => {
        if (znak === szukany && (!tylkoTu || nr === this.nr)) wynik = wynik || { x, y, nr };
      });
      return wynik;
    }

    // Poza plansza jest mur. Podlozona bomba tez zachowuje sie jak mur.
    pole(x, y) {
      if (this.bomba && this.bomba.x === x && this.bomba.y === y) return '1';
      return this.pola[y]?.[x] ?? '1';
    }

    ruch(kierunek) {
      if (this.stan !== 'gra') return [];
      const [dx, dy] = KIERUNKI[kierunek];
      const { x: x0, y: y0 } = this.robot;
      this.robot.kierunek = kierunek;

      let x = x0 + dx, y = y0 + dy;
      const teleport = TELEPORTY.includes(this.pole(x, y)) ? { x, y } : null;
      let wyjscie = null;
      if (teleport) {
        // Robot wychodzi z drugiego teleportu na pole dalej w tym samym kierunku.
        wyjscie = this.znajdz(para(TELEPORTY, this.pole(x, y)), true);
        if (!wyjscie) return [{ typ: 'stoi' }];
        x = wyjscie.x + dx;
        y = wyjscie.y + dy;
      }

      const zdarzenia = this.wejdz(x, y, dx, dy);
      if (!zdarzenia) return [{ typ: 'stoi' }];
      zdarzenia.unshift(teleport ? { typ: 'teleport', x0, y0, wejscie: teleport, wyjscie, x, y } : { typ: 'idzie', x0, y0, x, y });
      return zdarzenia;
    }

    // Probuje postawic robota na polu. Zwraca zdarzenia albo null, gdy sie nie da.
    wejdz(x, y, dx, dy) {
      const znak = this.pole(x, y);
      const zdarzenia = [];
      if (znak === '1' || znak === 'z' || TELEPORTY.includes(znak)) return null;
      if (znak === 'k' && this.sruby > 0) return null;

      if (znak === 'b') {
        const bx = x + dx, by = y + dy;
        if (this.pole(bx, by) !== ' ') return null;
        this.pola[by][bx] = 'b';
        zdarzenia.push({ typ: 'pchniecie', x0: x, y0: y, x: bx, y: by });
      } else if (KLUCZ_DO_DRZWI[znak]) {
        if (!this.klucze.includes(KLUCZ_DO_DRZWI[znak])) return null;
        this.punkty += PUNKTY.drzwi;
        zdarzenia.push({ typ: 'drzwi', x, y, co: znak });
      } else if (znak in PUNKTY) {
        this.zbierz(znak);
        zdarzenia.push({ typ: 'zebrane', co: znak, x, y });
      }

      const przejscie = PRZEJSCIA.includes(znak);
      if (znak !== 'k' && !przejscie) this.pola[y][x] = ' ';
      Object.assign(this.robot, { x, y });

      if (znak === 'k') {
        this.stan = 'koniec';
        zdarzenia.push({ typ: 'koniec' });
      }
      // Z podlozona bomba nie mozna uciec do innego pomieszczenia (tak jak w oryginale).
      if (przejscie && !this.bomba) {
        const cel = this.znajdz(para(PRZEJSCIA, znak));
        if (cel) {
          this.nr = cel.nr;
          Object.assign(this.robot, { x: cel.x, y: cel.y });
          zdarzenia.push({ typ: 'przejscie', nr: cel.nr });
        }
      }
      return zdarzenia;
    }

    zbierz(znak) {
      this.punkty += PUNKTY[znak];
      if (znak === 't') this.sruby--;
      if (znak === 'o') this.bomby++;
      if (znak === 'l') this.zycia++;
      if (KLUCZE.includes(znak) && !this.klucze.includes(znak)) this.klucze.push(znak);
    }

    mozePodlozyc(x, y) {
      return this.stan === 'gra' && this.bomby > 0 && !this.bomba && this.pole(x, y) === ' ';
    }

    podlozBombe(kierunek) {
      const [dx, dy] = KIERUNKI[kierunek];
      const x = this.robot.x + dx, y = this.robot.y + dy;
      this.robot.kierunek = kierunek;
      if (!this.mozePodlozyc(x, y)) return [];
      this.bomby--;
      this.bomba = { x, y, ms: LONT_MS };
      return [{ typ: 'bomba', x, y }];
    }

    // msZegara: ile ubywa z czasu poziomu, gdy zegar idzie inaczej niz reszta gry.
    uplyw(ms, msZegara = ms) {
      if (this.stan !== 'gra') return [];
      const zdarzenia = [];
      if (this.bomba && (this.bomba.ms -= ms) <= 0) zdarzenia.push(...this.wybuch());
      if (this.czas !== null) {
        const przed = Math.ceil(this.czas / 1000);
        this.czas = Math.max(0, this.czas - msZegara);
        const po = Math.ceil(this.czas / 1000);
        if (po < przed && po <= 10 && po > 0) zdarzenia.push({ typ: 'malo-czasu', sekundy: po });
        if (this.czas === 0 && this.stan === 'gra') zdarzenia.push(this.smierc());
      }
      return zdarzenia;
    }

    // Wybuch obejmuje kwadrat 3x3. Inne bomby znikaja, ale nie wybuchaja lancuchowo.
    wybuch() {
      const { x: sx, y: sy } = this.bomba;
      this.bomba = null;
      const obszar = [];
      let trafiony = false;
      for (let y = sy - 1; y <= sy + 1; y++) {
        for (let x = sx - 1; x <= sx + 1; x++) {
          const znak = this.pole(x, y);
          if (znak === '1') continue;
          const zniszczone = NISZCZY_BOMBA.includes(znak);
          obszar.push({ x, y, zniszczone });
          if (zniszczone) {
            this.pola[y][x] = ' ';
            this.punkty += PUNKTY.zniszczone;
          }
          if (this.robot.x === x && this.robot.y === y) trafiony = true;
        }
      }
      const zdarzenia = [{ typ: 'wybuch', x: sx, y: sy, obszar }];
      if (trafiony) zdarzenia.push(this.smierc());
      return zdarzenia;
    }

    smierc() {
      this.stan = 'smierc';
      return { typ: 'smierc', x: this.robot.x, y: this.robot.y };
    }

    // Po dotarciu do statku premie sa przeliczane na punkty krok po kroku.
    // Zwraca 'premia', 'czas' albo null, gdy nie ma juz czego liczyc.
    naliczPremie() {
      if (this.premia > 0) {
        const ile = Math.min(25, this.premia);
        this.premia -= ile;
        this.punkty += ile;
        return 'premia';
      }
      if (this.czas !== null && this.czas >= 1000) {
        this.czas -= 1000;
        this.punkty += 10;
        return 'czas';
      }
      return null;
    }
  }

  // Oryginal rysowal plansze spirala od brzegu do srodka. Zwraca pola w tej kolejnosci.
  function spirala() {
    const kolejnosc = [];
    let lewo = 0, gora = 0, prawo = KOLUMNY - 1, dol = WIERSZE - 1;
    while (lewo <= prawo && gora <= dol) {
      for (let x = lewo; x <= prawo; x++) kolejnosc.push({ x, y: gora });
      for (let y = gora + 1; y <= dol; y++) kolejnosc.push({ x: prawo, y });
      if (gora < dol) for (let x = prawo - 1; x >= lewo; x--) kolejnosc.push({ x, y: dol });
      if (lewo < prawo) for (let y = dol - 1; y > gora; y--) kolejnosc.push({ x: lewo, y });
      lewo++; gora++; prawo--; dol--;
    }
    return kolejnosc;
  }

  Object.assign(Robbo, { Gra, KIERUNKI, KOLUMNY, WIERSZE, TELEPORTY, PRZEJSCIA, para, spirala });
})();
