// Pomoc: cztery strony, ze sztuczkami pokazywanymi przez robota na prawdziwych zasadach gry.
// Za czwarta sa jeszcze dwie, do ktorych pomoc sie nie przyznaje (sekrety.js): 5/4 i 6/4.
// Prowadzi do nich tylko strzalka w prawo albo przesuniecie palcem, bo czwarta udaje ostatnia.
// Otwierana z menu jako scena, a z pauzy jako nakladka na plansze.
(function () {
  'use strict';
  const Robbo = (window.Robbo = window.Robbo || {});
  const { ekran, dzwiek, Gwiazdy, PALETA, zakres, miedzy } = Robbo;
  const WERSJA = '2.2.0'; // ta sama co w README.md i CHANGELOG.md, pilnuje tego narzedzia/wersje.ps1
  const K = 16, RUCHY = { l: 'lewo', p: 'prawo', g: 'gora', d: 'dol' };
  const KROK_MS = 190, TELEPORT_MS = 420, POCZATEK_MS = 700, KONIEC_MS = 1300, CHWILA_MS = 550, ODMOWA_MS = 450;

  // Maly pokaz w petli. pokoje: lista pomieszczen, kazde to lista wierszy.
  // Trasa: l p g d = ruchy, B + kierunek = bomba, W = czekanie na wybuch, kropka = chwila przerwy.
  // kroki: [[od ktorego znaku trasy, podpis]], podpis biezacego kroku jest podswietlony.
  // blokada: [x, y] pola, na ktorym miga krzyzyk, gdy robot nie moze zrobic ruchu.
  // Rysowanie pol i robota bierze z Planszy, ale bez dzwiekow i sterowania.
  class Pokaz extends Robbo.Plansza {
    constructor(pokoje, trasa, { bomby = 0, kroki = [], blokada = null } = {}) {
      super(null);
      const poziom = { pomieszczenia: pokoje, bomby, premia: 0 };
      Object.assign(this, { trasa, kroki, blokada, motyw: 0, nazwaFazy: 'gra', nowaGra: () => new Robbo.Gra(poziom, { zCzasem: false }) });
      this.odNowa();
    }

    odNowa() {
      this.gra = this.nowaGra();
      this.pola = this.gra.pola;
      Object.assign(this, { t: 0, nr: 0, czekaj: POCZATEK_MS, ruch: null, ostatniRuch: -1000, wybuchy: [], odmowa: 0 });
    }

    krok(dt) {
      this.t += dt;
      this.odmowa -= dt;
      this.wybuchy = this.wybuchy.filter((w) => (w.ms += dt) < 480);
      this.odtworz(this.gra.uplyw(dt));
      if (this.ruch) {
        if ((this.ruch.ms += dt) < this.ruch.trwa) return;
        this.ruch = null;
        this.pola = this.gra.pola;
      }
      if ((this.czekaj -= dt) > 0) return;
      if (this.nr >= this.trasa.length) {
        if (this.czekaj < -KONIEC_MS) this.odNowa();
        return;
      }
      const z = this.trasa[this.nr];
      if (z === 'W' && this.gra.bomba) return;
      this.nr++;
      if (z === 'B') this.gra.podlozBombe(RUCHY[this.trasa[this.nr++]]);
      else if (RUCHY[z]) this.odtworz(this.gra.ruch(RUCHY[z]));
      this.czekaj = z === '.' ? CHWILA_MS : z === 'B' || z === 'W' ? 350 : 0;
    }

    odtworz(zdarzenia) {
      for (const z of zdarzenia) {
        if (z.typ === 'idzie' || z.typ === 'teleport') {
          this.ruch = { ...z, ms: 0, trwa: z.typ === 'idzie' ? KROK_MS : TELEPORT_MS };
          this.ostatniRuch = this.t;
        } else if (z.typ === 'stoi') this.odmowa = ODMOWA_MS;
        else if (z.typ === 'pchniecie') this.ruch.blok = z;
        else if (z.typ === 'wybuch') this.wybuchy = z.obszar.map((o) => ({ ...o, ms: 0 }));
      }
    }

    // pokoj: numer pomieszczenia do narysowania. Bez niego to, w ktorym jest robot.
    rysujW(px, py, pokoj = this.gra.pokoje.indexOf(this.pola)) {
      const { ctx } = ekran, { gra, pola } = this, tuRobot = gra.pokoje[pokoj] === pola;
      const w = pola[0].length * K, h = pola.length * K;
      ekran.prostokat(px - 2, py - 2, w + 4, h + 4, tuRobot && gra.pokoje.length > 1 ? PALETA.y : PALETA.D);
      ctx.save();
      ctx.translate(px, py);
      this.pola = gra.pokoje[pokoj];
      this.pola.forEach((wiersz, y) => wiersz.forEach((_, x) => this.rysujPole(x, y, 1)));
      this.pola = pola;
      if (tuRobot) this.rysujRuchome();
      else ekran.prostokat(0, 0, w, h, 'rgba(4, 6, 16, 0.55)');
      ctx.restore();
    }

    rysujRuchome() {
      const { bomba } = this.gra;
      if (this.ruch?.blok) {
        // Za teleportem blok rusza dopiero wtedy, gdy robot z niego wychodzi.
        const { blok: b, ms, trwa, typ } = this.ruch, p = typ === 'teleport' ? zakres(ms / trwa * 2 - 1) : zakres(ms / trwa);
        ekran.kafel('blok', miedzy(b.x0, b.x, p) * K, miedzy(b.y0, b.y, p) * K);
      }
      if (bomba) {
        if (this.t % 300 < 180) ekran.prostokat((bomba.x - 1) * K, (bomba.y - 1) * K, 3 * K, 3 * K, 'rgba(255, 70, 50, 0.4)'); // zasieg
        ekran.kafel('bomba' + (Math.floor(this.t / 80) % 2), bomba.x * K, bomba.y * K);
        ekran.tekst(Math.ceil(bomba.ms / 1000), bomba.x * K + 6, bomba.y * K - 9, PALETA.w);
      }
      this.rysujRobota();
      for (const w of this.wybuchy) ekran.kafel('wybuch' + Math.floor(w.ms / 60), w.x * K, w.y * K, 1.4);
      if (this.blokada && this.odmowa > 0) krzyzyk(this.blokada[0] * K, this.blokada[1] * K);
    }

    rysujKroki(x, y) {
      const biezacy = this.kroki.filter(([od]) => this.nr > od).length || 1;
      this.kroki.forEach(([, podpis], i) => ekran.tekst(`${i + 1}. ${podpis}`, x, y + i * 13, i + 1 === biezacy ? PALETA.y : PALETA.G));
    }
  }

  // Czerwony krzyzyk na polu, ktore nie przepuszcza robota.
  function krzyzyk(x, y) {
    for (const [o, w, kolor] of [[1, 4, PALETA.k], [2, 2, PALETA.r]]) {
      for (let i = 0; i <= 10; i++) {
        ekran.prostokat(x + o + i, y + o + i, w, w, kolor);
        ekran.prostokat(x + 16 - o - w - i, y + o + i, w, w, kolor);
      }
    }
  }

  // Klawisz narysowany jak na klawiaturze. napis: tekst albo kierunek strzalki.
  function klawisz(napis, x, y) {
    const strzalka = Robbo.KIERUNKI[napis], w = strzalka ? 15 : ekran.szerokosc(napis) + 10;
    ekran.prostokat(x, y, w, 15, PALETA.d);
    ekran.prostokat(x, y, w, 13, PALETA.g);
    ekran.prostokat(x + 1, y + 1, w - 2, 11, '#20263f');
    if (strzalka) {
      const [dx, dy] = strzalka;
      for (let i = 0; i < 4; i++) { // trojkat z coraz krotszych kresek
        const s = 7 - i * 2, o = i - 1.5;
        ekran.prostokat(x + 7.5 + dx * o - (dx ? 0.5 : s / 2), y + 6.5 + dy * o - (dy ? 0.5 : s / 2), dx ? 1 : s, dy ? 1 : s, PALETA.y);
      }
    } else ekran.tekst(napis, x + 5, y + 3, PALETA.y);
    return x + w + 3;
  }

  const COFANIE = 'UNDO A MOVE (HOLD: MORE)', KARTA = 'CHANGE GRAPHICS CARD', NIE_W_1997 = [COFANIE, KARTA];
  // Ukosnik: jeden klawisz albo drugi. Bez niego naciska sie je po kolei.
  const STEROWANIE = [
    [['lewo', 'gora', 'dol', 'prawo'], 'MOVE (OR W A S D)'],
    [['ENTER', '/', 'SPACE', 'prawo'], 'PLACE A BOMB ON THAT SIDE'],
    [['BACKSPACE', '/', 'Z'], COFANIE],
    [['ESC', '/', 'P'], 'PAUSE'],
    [['M'], 'MUSIC ON / OFF'],
    [['F'], 'FULL SCREEN ON / OFF'],
    [['C'], 'CRT SCREEN ON / OFF'],
    [['G'], KARTA],
    [['I'], 'IMMERSIVE MODE ON / OFF'],
  ];

  const STEROWANIE_DOTYKIEM = [
    [['SWIPE'], 'MOVE ONE TILE'],
    [['HOLD'], 'KEEP WALKING'],
    [['BOMB', 'prawo'], 'PLACE A BOMB ON THAT SIDE'],
    [['<<'], COFANIE],
    [['II'], 'PAUSE'],
  ];

  const RZECZY = [
    ['sruba0', 'SCREW', 'GET THEM ALL - 150'], ['statek', 'SHIP', 'OPENS AFTER LAST SCREW'],
    ['klucz6', 'KEY', 'STAYS WITH YOU - 75'], ['drzwi2', 'DOOR', 'NEEDS KEY OF ITS COLOR'],
    ['blok', 'BLOCK', 'PUSH IT OR BLOW IT UP'], ['krata', 'GRID', 'ONLY A BOMB REMOVES IT'],
    ['bomba0', 'BOMB', 'PICK IT UP - 65'], ['mur0-0', 'WALL', 'NOTHING MOVES IT'],
    ['teleportCD', 'TELEPORT', 'JUMP TO ITS TWIN'], ['przejscie', 'PASSAGE', 'GO TO ANOTHER ROOM'],
    ['zycie', 'EXTRA LIFE', 'ONE MORE TRY'], ['punkty1000', 'BONUS', '500 OR 1000 POINTS'],
  ];
  const KLATKI = { statek: [3, 150], teleportCD: [4, 110], przejscie: [3, 140] }; // ile klatek i co ile ms

  const SZTUCZKI = [
    [[['r b    ']], 'pppp', 'PUSH BLOCKS ONTO FREE SPACE.', 'YOU CAN NOT PULL THEM.'],
    [[['r6 2 2 ']], 'pppppp', 'ONE KEY OPENS ALL DOORS', 'OF THE SAME COLOR.'],
    [[['r A1B  ']], 'pppp', 'YOU COME OUT BEHIND', 'THE OTHER TELEPORT.'],
    [[['r A1Bb ']], 'p.p', 'A BLOCK BEHIND THE EXIT?', 'YOU PUSH IT IF THERE IS ROOM.'],
    [[['r A1Bz ']], 'p.p.p.p', 'A GRID BEHIND THE EXIT?', 'BLOCKED UNTIL YOU BLOW IT UP.', { blokada: [5, 0] }],
  ];

  const OFICJALNE = 4; // tyle stron podaje licznik

  const pokazBomby = () => new Pokaz([['1  b1111', 'r   z  t', '1  b1111']], 'pp.BpllW.ppppppp', {
    bomby: 1,
    kroki: [[0, 'STAND BY AN OBSTACLE'], [2, Robbo.dotyk.jest ? 'PRESS BOMB, THEN SWIPE' : 'PRESS ENTER, THEN ARROW'], [5, 'RUN! YOU HAVE 2 SECONDS'], [8, 'THE WAY IS OPEN']],
  });
  const pokazPrzejscia = () => new Pokaz([['r G'], ['H t']], '.pp..pp..ll..ll', {
    kroki: [[0, 'STEP ON A GREEN PASSAGE'], [3, 'YOU ARE IN ANOTHER ROOM'], [5, 'TAKE WHAT YOU NEED'], [9, 'GO BACK THE SAME WAY']],
  });

  class Pomoc {
    // wroc: co zrobic po zamknieciu pomocy.
    constructor(wroc) {
      Object.assign(this, { wroc, t: 0, strona: 0, gwiazdy: new Gwiazdy() });
      this.cel = new Pokaz([['r t  t t  k']], 'pppppppppp');
      this.sztuczki = SZTUCZKI.map(([pokoje, trasa, , , opcje]) => new Pokaz(pokoje, trasa, opcje));
      this.bomba = pokazBomby();
      this.przejscie = pokazPrzejscia();
      this.strony = [ // [tytul, rysowanie, pokazy na tej stronie]
        ['HOW TO PLAY', () => this.rysujCel(), [this.cel]],
        ['THINGS YOU MEET', () => this.rysujRzeczy(), []],
        ['USEFUL TRICKS', () => this.rysujSztuczki(), this.sztuczki],
        ['BOMBS AND ROOMS', () => this.rysujBombeIPrzejscie(), [this.bomba, this.przejscie]],
        ...Robbo.sekrety.map(([tytul, rysuj]) => [tytul, () => rysuj(this.t, klawisz), []]),
      ];
    }

    krok(dt) {
      this.t += dt;
      this.gwiazdy.krok(dt);
      this.strony[this.strona][2].forEach((p) => p.krok(dt));
    }

    klawisz(k) {
      const ostatnia = this.strony.length - 1;
      if (k === 'cofnij' || (k === 'akcja' && this.udajeOstatnia)) {
        dzwiek.graj('zatwierdz');
        this.wroc();
      } else if (k === 'akcja' || k === 'prawo' || k === 'lewo') {
        const nowa = Math.max(0, Math.min(ostatnia, this.strona + (k === 'lewo' ? -1 : 1)));
        if (nowa === this.strona) return;
        this.strona = nowa;
        if (nowa === ostatnia) Robbo.jajka.znajdz('pomoc'); // 6/4
        this.strony[nowa][2].forEach((p) => p.odNowa()); // pokazy zawsze od poczatku
        dzwiek.graj('wybor');
      }
    }

    get udajeOstatnia() { return this.strona === OFICJALNE - 1 || this.strona === this.strony.length - 1; }

    // Lewa trzecia czesc ekranu cofa strone, reszta idzie dalej, a z ostatniej strony wychodzi.
    dotknij(x) { this.klawisz(x < ekran.W / 3 ? 'lewo' : 'akcja'); }

    rysuj() {
      const [tytul, strona] = this.strony[this.strona];
      ekran.prostokat(0, 0, ekran.W, ekran.H, '#06070f');
      this.gwiazdy.rysuj();
      ekran.tekstSrodek(tytul, 10, PALETA.y, 2);
      strona();
      if (this.strona > 0) klawisz('lewo', 8, 222);
      if (!this.udajeOstatnia) klawisz('prawo', 313, 222);
      ekran.tekstSrodek(`PAGE ${this.strona + 1}/${OFICJALNE}   ${Robbo.dotyk.jest ? 'X' : 'ESC'}: BACK`, 226, PALETA.G);
      Robbo.napis3x5(ekran.prostokat, `V${WERSJA}`, 280, 228, PALETA.d);
    }

    rysujCel() {
      ekran.tekstSrodek('COLLECT ALL THE SCREWS, THEN BOARD THE SHIP', 36, PALETA.w);
      ekran.tekstSrodek('BEFORE YOU RUN OUT OF TIME.', 48, PALETA.w);
      this.cel.rysujW(80, 68);
      const lista = (Robbo.dotyk.jest ? STEROWANIE_DOTYKIEM : STEROWANIE).filter(([, opis]) => !NIE_W_1997.includes(opis) || !Robbo.stanowisko.wersja1997());
      const [gora, odstep] = lista.length > 8 ? [91, 14.6] : lista.length > 7 ? [93, 16] : lista.length > 5 ? [95, 18] : [104, 21];
      lista.forEach(([klawisze, opis], i) => {
        const y = Math.round(gora + i * odstep);
        klawisze.reduce((x, k) => {
          if (k !== '/') return klawisz(k, x, y);
          ekran.tekst(k, x, y + 3, PALETA.g);
          return x + 8;
        }, 32);
        ekran.tekst(opis, Robbo.dotyk.jest ? 132 : 146, y + 3, PALETA.g);
      });
    }

    rysujRzeczy() {
      RZECZY.forEach(([kafel, nazwa, opis], i) => {
        const x = i % 2 ? 176 : 12, y = 38 + Math.floor(i / 2) * 30;
        const [ile, co] = KLATKI[kafel] || [];
        ekran.kafel(ile ? kafel + (Math.floor(this.t / co) % ile) : kafel, x, y);
        ekran.tekst(nazwa, x + 22, y, PALETA.c);
        ekran.tekst(opis, x + 22, y + 10, PALETA.G);
      });
    }

    rysujSztuczki() {
      SZTUCZKI.forEach(([, , opis1, opis2], i) => {
        const y = 42 + i * 32;
        this.sztuczki[i].rysujW(14, y);
        ekran.tekst(opis1, 142, y - 1, PALETA.g);
        ekran.tekst(opis2, 142, y + 10, PALETA.g);
      });
      ekran.tekstSrodek('IF YOU DIE, THE LEVEL STARTS OVER.', 200, PALETA.m);
      if (!Robbo.stanowisko.wersja1997()) ekran.tekstSrodek('STUCK? UNDO YOUR MOVES FOR A FEW POINTS.', 211, PALETA.c);
    }

    rysujBombeIPrzejscie() {
      ekran.tekst('BOMB', 14, 34, PALETA.c);
      this.bomba.rysujW(14, 48);
      this.bomba.rysujKroki(158, 48);
      ekran.tekst('IT DESTROYS GRIDS, BLOCKS, BOMBS... AND YOU!', 14, 104, PALETA.m);

      ekran.tekst('PASSAGE', 14, 130, PALETA.c);
      ekran.tekst('ROOM 1', 20, 146, PALETA.G);
      ekran.tekst('ROOM 2', 88, 146, PALETA.G);
      this.przejscie.rysujW(14, 158, 0);
      this.przejscie.rysujW(82, 158, 1);
      this.przejscie.rysujKroki(158, 142);
    }
  }

  Robbo.Pomoc = Pomoc;
})();
