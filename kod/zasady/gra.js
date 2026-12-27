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

  // Limit czasu poziomu w sekundach albo null, gdy plansza go nie ma.
  const czasPoziomu = ({ czas }, trudnosc) => (czas && typeof czas === 'object' ? czas[trudnosc] : czas ?? null);

  // A-B, C-D... : znak z pary do podanego.
  const para = (zbior, znak) => zbior[zbior.indexOf(znak) ^ 1];

  class Gra {
    // czas: limit w sekundach, zwykle prosto z planszy.
    constructor(poziom, { trudnosc = 'sredni', zCzasem = true, czas = czasPoziomu(poziom, trudnosc) } = {}) {
      this.pokoje = poziom.pomieszczenia.map((wiersze) => wiersze.map((w) => [...w]));
      this.bomby = poziom.bomby;
      this.premia = poziom.premia;
      this.czas = zCzasem && czas ? czas * 1000 : null; // null: gra bez limitu
      this.czasMax = this.czas;
      this.punkty = 0;
      this.zycia = 0;       // zebrane w tym poziomie
      this.sruby = 0;
      this.klucze = [];
      this.bomba = null;    // podlozona: {x, y, ms}
      this.stan = 'gra';    // 'gra' | 'smierc' | 'koniec'
      this.historia = [];   // stany sprzed kolejnych ruchow, do cofania
      this.kara = 0;        // ile punktow kosztowalo dotad cofanie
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
      const przed = this.migawka();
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
      this.historia.push(przed);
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
      const x = this.robot.x + dx, y = this.robot.y + dy, przed = this.migawka();
      this.robot.kierunek = kierunek;
      if (!this.mozePodlozyc(x, y)) return [];
      this.historia.push(przed);
      this.bomby--;
      this.bomba = { x, y, ms: LONT_MS };
      return [{ typ: 'bomba', x, y }];
    }

    // --- Cofanie ruchow ---
    // Wszystko, co zmienia ruch, bez zegara: czas poziomu zawsze idzie dalej.
    migawka() {
      const { nr, robot, bomba, bomby, klucze, sruby, punkty, zycia, kara } = this;
      return { pokoje: this.pokoje.map((pola) => pola.map((w) => w.join(''))), nr, robot: { ...robot }, bomba, bomby, klucze: [...klucze], sruby, punkty, zycia, kara };
    }

    get moznaCofnac() { return this.stan === 'gra' && this.historia.length > 0; }

    // Cofa ostatni ruch za podana liczbe punktow. najmniej: ponizej tylu punktow wynik nie spada.
    // W zdarzeniu zwrot to punkty za rzeczy, ktore wrocily na plansze, a koszt to cena samego cofniecia.
    // Bombe cofa sie razem z ucieczka, bo powrot obok palacego sie lontu bylby pulapka.
    cofnij(koszt = 0, najmniej = 0) {
      if (!this.moznaCofnac) return [];
      let dawny;
      do dawny = this.historia.pop(); while (dawny.bomba);
      const przed = this.punkty, zdobyte = przed + this.kara - dawny.punkty - dawny.kara, kara = this.kara + koszt;
      Object.assign(this, dawny, {
        pokoje: dawny.pokoje.map((pola) => pola.map((w) => [...w])),
        punkty: Math.max(najmniej, dawny.punkty - (kara - dawny.kara)), // wczesniejsze cofniecia tez zostaja policzone
        kara,
      });
      const ubylo = Math.max(0, przed - this.punkty), zwrot = Math.min(ubylo, Math.max(0, zdobyte));
      return [{ typ: 'cofniete', zwrot, koszt: ubylo - zwrot, x: this.robot.x, y: this.robot.y }];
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

    // Pola w zasiegu bomby, czyli kwadrat 3x3 bez murow. zniszczone: cos tam zniknie.
    zasieg(sx, sy) {
      const obszar = [];
      for (let y = sy - 1; y <= sy + 1; y++) {
        for (let x = sx - 1; x <= sx + 1; x++) {
          const znak = this.pole(x, y);
          if (znak !== '1') obszar.push({ x, y, zniszczone: NISZCZY_BOMBA.includes(znak) });
        }
      }
      return obszar;
    }

    // Inne bomby w zasiegu znikaja, ale nie wybuchaja lancuchowo.
    wybuch() {
      const { x: sx, y: sy } = this.bomba;
      this.bomba = null;
      const obszar = this.zasieg(sx, sy), trafiony = obszar.some(({ x, y }) => this.robot.x === x && this.robot.y === y);
      for (const { x, y, zniszczone } of obszar) {
        if (!zniszczone) continue;
        this.pola[y][x] = ' ';
        this.punkty += PUNKTY.zniszczone;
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

  Object.assign(Robbo, { Gra, KIERUNKI, KOLUMNY, WIERSZE, TELEPORTY, PRZEJSCIA, para, spirala, czasPoziomu });
})();
