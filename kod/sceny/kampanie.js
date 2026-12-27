// Wybor kampanii, lista plansz graczy i ekran po otwarciu linku z planszami.
(function () {
  'use strict';
  const Robbo = (window.Robbo = window.Robbo || {});
  const { ekran, dzwiek, petla, pamiec, ustawienia, kampanie, wymiana, Gwiazdy, Lista, PALETA } = Robbo;
  const dwie = (n) => String(n).padStart(2, '0');
  const punkty6 = (n) => String(n).padStart(6, '0');
  const zakresPoziomow = ({ pierwszy = 1, poziomy }) => (poziomy.length === 1 ? 'ONE LEVEL' : `LEVELS ${dwie(pierwszy)} - ${dwie(pierwszy + poziomy.length - 1)}`);

  // Zaczyna gre w podanej kampanii. stan: zapisana gra albo nic.
  function zacznij(kampania, stan) {
    const { trudnosc, zCzasem } = ustawienia, szufladka = kampanie.szufladka(kampania);
    Robbo.plansze = kampania;
    pamiec.zapiszOstatnia(szufladka);
    petla.idz(() => Robbo.nowaPlansza(new Robbo.Rozgrywka({ plansze: kampania, stan, trudnosc, zCzasem, zapisz: (s) => pamiec.zapiszGre(s, szufladka) })));
  }
  function zapisanaGra(kampania) {
    const zapis = pamiec.gra(kampanie.szufladka(kampania));
    return zapis && kampania.poziomy[zapis.nr] ? zapis : null;
  }
  const pozycjaDalej = (kampania, zapis) => ({ nazwa: `CONTINUE - LEVEL ${dwie((kampania.pierwszy || 1) + zapis.nr)}`, wybierz: () => zacznij(kampania, zapis) });
  const doEdytora = (id) => Robbo.pelnyEkran.idzDo('edytor.html' + (id ? '?kampania=' + encodeURIComponent(id) : ''));

  // Okienko z lista na srodku ekranu, jak pauza.
  class Okienko {
    constructor(tytul, pozycje, opis = []) {
      Object.assign(this, { tytul, opis });
      this.h = 34 + opis.length * 12 + pozycje.length * 18;
      this.gora = Math.round((ekran.H - this.h) / 2);
      this.lista = new Lista(pozycje, { y: this.gora + 30 + opis.length * 12, odstep: 18 });
    }
    krok(dt) { this.lista.krok(dt); }
    klawisz(k) { this.lista.klawisz(k); }
    dotknij(x, y) { return this.lista.dotknij(x, y); }
    rysuj() {
      ekran.prostokat(0, 0, ekran.W, ekran.H, 'rgba(4, 6, 16, 0.7)');
      ekran.okno(38, this.gora, 260, this.h);
      ekran.tekstSrodek(this.tytul, this.gora + 11, PALETA.y);
      this.opis.forEach((wiersz, i) => ekran.tekstSrodek(wiersz, this.gora + 26 + i * 12, PALETA.g));
      this.lista.rysuj();
    }
  }

  // Wspolne dla ekranow z tego pliku: gwiazdy w tle i okienko, ktore przejmuje klawisze.
  class ZOkienkiem {
    constructor() { this.t = 0; this.gwiazdy = new Gwiazdy(); this.okienko = null; }
    start() { dzwiek.muzyka('tytul'); }
    krok(dt) { this.t += dt; this.gwiazdy.krok(dt); this.okienko?.krok(dt); }
    zamknij() { this.okienko = null; }
    klawisz(k) {
      if (!this.okienko) this.wcisniety(k);
      else if (k === 'cofnij') this.zamknij();
      else this.okienko.klawisz(k);
    }
    dotknij(x, y) { return this.okienko ? this.okienko.dotknij(x, y) : this.stukniety(x, y); }
    rysuj() { this.gwiazdy.rysuj(); this.obraz(); this.okienko?.rysuj(); }
  }

  // --- Wybor kampanii ---
  // Cztery pola, dwa na dwa: u gory kampanie, pod nimi plansze graczy i edytor.
  const POLA = [[12, 36, 150, 128], [174, 36, 150, 128], [12, 172, 150, 56], [174, 172, 150, 56]], WLASNE = 2, EDYTOR = 3;
  class WyborKampanii extends ZOkienkiem {
    constructor(nr = Math.max(0, Robbo.KAMPANIE.findIndex((k) => kampanie.szufladka(k) === pamiec.ostatnia()))) {
      super();
      this.nr = nr;
      this.nizej = [['CUSTOM LEVELS', 'BY PLAYERS', Robbo.obrazekPlansz()], ['LEVEL EDITOR', 'MAKE YOUR OWN', Robbo.obrazekEdytora()]];
      this.karty = Robbo.KAMPANIE.map((k) => ({
        kampania: k,
        obraz: Robbo.okladka(k.okladka),
        rekord: pamiec.rekordy(kampanie.szufladka(k))[0]?.punkty ?? 0,
      }));
    }
    wcisniety(k) {
      if (k === 'cofnij') { petla.idz(() => new Robbo.Menu()); return; }
      if (k === 'akcja') { dzwiek.graj('zatwierdz'); this.wybierz(); return; }
      if (k === 'lewo' || k === 'prawo') this.nr ^= 1;
      else if (k === 'dol' || k === 'gora') this.nr ^= 2;
      else return;
      dzwiek.graj('wybor');
    }
    stukniety(x, y) {
      const i = POLA.findIndex(([px, py, w, h]) => x >= px && x < px + w && y >= py && y < py + h);
      if (i < 0) return false;
      this.nr = i;
      dzwiek.graj('zatwierdz');
      this.wybierz();
    }
    wybierz() {
      if (this.nr === WLASNE) { petla.idz(() => new WlasnePlansze()); return; }
      if (this.nr === EDYTOR) { doEdytora(); return; }
      const { kampania } = this.karty[this.nr], zapis = zapisanaGra(kampania);
      if (!zapis) { zacznij(kampania); return; }
      this.okienko = new Okienko(kampania.nazwa, [pozycjaDalej(kampania, zapis), { nazwa: 'START AGAIN', wybierz: () => zacznij(kampania) }, { nazwa: 'BACK', wybierz: () => this.zamknij() }]);
    }
    obraz() {
      ekran.tekstSrodek('CHOOSE CAMPAIGN', 12, PALETA.y, 2);
      POLA.forEach(([x, y, w, h], i) => {
        ekran.prostokat(x, y, w, h, this.nr === i ? PALETA.y : PALETA.C);
        ekran.prostokat(x + 1, y + 1, w - 2, h - 2, '#0a1030');
      });
      const kolor = (i) => (this.nr === i ? PALETA.y : PALETA.w);
      this.karty.forEach(({ kampania, obraz, rekord }, i) => {
        const [x, y, w] = POLA[i], sx = x + w / 2;
        ekran.obraz(obraz, sx, y + 39);
        ekran.tekstSrodek(kampania.nazwa, y + 79, kolor(i), 1, sx);
        ekran.tekstSrodek(kampania.rok, y + 91, PALETA.c, 1, sx);
        ekran.tekstSrodek(zakresPoziomow(kampania), y + 103, PALETA.g, 1, sx);
        ekran.tekstSrodek(`BEST ${punkty6(rekord)}`, y + 115, PALETA.G, 1, sx);
      });
      this.nizej.forEach(([nazwa, opis, obraz], n) => { // po 9 pikseli z lewej, z prawej i miedzy obrazkiem a napisami
        const i = WLASNE + n, [x, y] = POLA[i];
        ekran.obraz(obraz, x + 32, y + 28);
        ekran.tekst(nazwa, x + 64, y + 17, kolor(i));
        ekran.tekst(opis, x + 64, y + 32, PALETA.g);
      });
    }
  }

  // --- Plansze graczy ---
  const WIERSZY = 7, LISTA_Y = 54, ODSTEP = 17, NIE_ZAPISANO = 'YOUR BROWSER DOES NOT LET ME SAVE IT';
  class WlasnePlansze extends ZOkienkiem {
    constructor(wiadomosc = '') { super(); this.nr = 0; this.powiedz(wiadomosc); this.wczytaj(); }

    wczytaj() {
      this.wpisy = pamiec.wlasne().map((w) => ({ ...w, szufladka: kampanie.szufladka(w.kampania), dobra: !Robbo.sprawdzPlansze(w.kampania).length }));
      this.nr = Math.max(0, Math.min(this.nr, this.wpisy.length + 1));
    }
    powiedz(tekst) { this.wiadomosc = tekst; this.wiadomoscOd = this.t; }
    get wybrany() { return this.wpisy[this.nr]; }
    get pierwszy() { return Math.max(0, Math.min(this.nr - 3, this.wpisy.length - WIERSZY)); } // od ktorej kampanii widac liste

    wcisniety(k) {
      const ile = this.wpisy.length + 2;
      if (k === 'cofnij') petla.idz(() => new WyborKampanii(WLASNE));
      else if (k === 'gora' || k === 'dol') { this.nr = (this.nr + (k === 'dol' ? 1 : ile - 1)) % ile; dzwiek.graj('wybor'); }
      else if (k === 'akcja') { dzwiek.graj('zatwierdz'); this.wybierz(); }
    }
    stukniety(x, y) {
      if (Math.abs(y - 214) < 11) this.nr = this.wpisy.length + (x < ekran.W / 2 ? 0 : 1);
      else {
        const i = Math.floor((y - LISTA_Y + 5) / ODSTEP);
        if (i < 0 || i >= WIERSZY || !this.wpisy[this.pierwszy + i]) return false;
        this.nr = this.pierwszy + i;
      }
      dzwiek.graj('zatwierdz');
      this.wybierz();
    }
    wybierz() {
      const w = this.wybrany;
      if (this.nr === this.wpisy.length) { petla.zaZgoda(() => this.dodajZPliku()); return; }
      if (!w) { doEdytora(); return; }
      const { kampania } = w, zapis = w.dobra && zapisanaGra(kampania);
      if (w.dobra) wymiana.link(kampania, pamiec.rekordy(w.szufladka)[0]?.punkty).then((link) => { w.link = link; }); // zawczasu, bo Safari kopiuje tylko od razu po nacisnieciu
      this.okienko = new Okienko(kampania.nazwa, [
        ...(zapis ? [pozycjaDalej(kampania, zapis)] : []),
        ...(w.dobra ? [{ nazwa: zapis ? 'START AGAIN' : 'PLAY', wybierz: () => zacznij(kampania) }, { nazwa: 'SHARE LINK', wybierz: () => petla.zaZgoda(() => this.udostepnij(w)) }] : []),
        { nazwa: w.moja ? 'EDIT' : 'EDIT A COPY', wybierz: () => doEdytora(w.id) },
        { nazwa: 'DELETE', wybierz: () => this.pytajOUsuniecie(w) },
        { nazwa: 'BACK', wybierz: () => this.zamknij() },
      ], w.dobra ? [] : ['NOT FINISHED YET, OPEN IT IN THE EDITOR']);
    }
    pytajOUsuniecie(w) {
      this.okienko = new Okienko('DELETE THESE LEVELS?', [
        { nazwa: 'NO, KEEP THEM', wybierz: () => this.zamknij() },
        { nazwa: 'YES, DELETE', wybierz: () => { pamiec.zapiszWlasne(pamiec.wlasne().filter((x) => x.id !== w.id)); pamiec.posprzataj(); this.zamknij(); this.wczytaj(); this.powiedz('DELETED'); } },
      ], [w.kampania.nazwa]);
    }
    async udostepnij(w) {
      this.zamknij();
      this.powiedz(w.link && await Robbo.udostepnijLink(w.link, w.kampania.nazwa) ? 'LINK READY, SEND IT TO A FRIEND' : 'COULD NOT COPY THE LINK');
    }
    dodajZPliku() {
      Robbo.wybierzPlik((tekst) => {
        try {
          const kampania = wymiana.zPliku(tekst);
          this.nr = kampanie.dodaj({ kampania });
          this.powiedz(this.nr < 0 ? NIE_ZAPISANO : 'ADDED: ' + kampania.nazwa);
        } catch { this.powiedz('THIS FILE HAS NO GOOD LEVELS'); }
        this.wczytaj();
      });
    }

    obraz() {
      ekran.tekstSrodek('CUSTOM LEVELS', 12, PALETA.y, 2);
      ekran.tekst('NAME', 34, 38, PALETA.C); ekran.tekst('LEVELS', 196, 38, PALETA.C); ekran.tekst('BEST', 276, 38, PALETA.C);
      if (!this.wpisy.length) {
        ekran.tekstSrodek('NOTHING HERE YET', 92, PALETA.g);
        ekran.tekstSrodek('OPEN A LINK FROM A FRIEND', 112, PALETA.G);
        ekran.tekstSrodek('OR BUILD YOUR OWN LEVELS', 124, PALETA.G);
      }
      const od = this.pierwszy;
      this.wpisy.slice(od, od + WIERSZY).forEach((w, i) => {
        const y = LISTA_Y + i * ODSTEP, tu = od + i === this.nr, { kampania } = w;
        if (tu) ekran.prostokat(10, y - 5, 316, 16, '#1b2a5c');
        if (kampanie.przeszedl(w)) ekran.kafel('statek0', 13, y - 5);
        ekran.tekst(kampania.nazwa, 34, y, tu ? PALETA.y : w.dobra ? PALETA.w : PALETA.G);
        ekran.tekst(dwie(kampania.poziomy.length), 208, y, PALETA.c);
        const rekord = pamiec.rekordy(w.szufladka)[0]?.punkty;
        ekran.tekst(rekord ? punkty6(rekord) : '------', 270, y, PALETA.g);
      });
      if (od > 0) ekran.tekst('+', 320, LISTA_Y - 10, PALETA.C);
      if (od + WIERSZY < this.wpisy.length) ekran.tekst('+', 320, LISTA_Y + WIERSZY * ODSTEP - 6, PALETA.C);
      const w = this.wybrany;
      if (w) {
        ekran.tekstSrodek(w.moja ? 'MADE BY YOU' : w.kampania.autor ? `BY ${w.kampania.autor}` : 'AUTHOR UNKNOWN', 180, PALETA.g);
        if (w.wyzwanie) ekran.tekstSrodek(`BEAT THIS SCORE: ${w.wyzwanie}`, 192, PALETA.c);
      }
      ['ADD FROM FILE', 'LEVEL EDITOR'].forEach((nazwa, i) => ekran.tekstSrodek(nazwa, 210, this.nr === this.wpisy.length + i ? PALETA.c : PALETA.G, 1, i ? 246 : 90));
      if (this.wiadomosc && this.t - this.wiadomoscOd < 4000) ekran.tekstSrodek(this.wiadomosc, 226, PALETA.e);
    }
  }
  // --- Plansze z linku ---
  class Otrzymane extends ZOkienkiem {
    constructor({ kampania, wyzwanie } = {}) {
      super();
      this.kampania = kampania;
      const koniec = () => petla.idz(() => new Robbo.Menu());
      const dodaj = () => kampanie.dodaj({ kampania, wyzwanie });
      this.okienko = kampania
        ? new Okienko(kampania.nazwa, [
          { nazwa: 'PLAY NOW', wybierz: () => { dodaj(); zacznij(kampania); } },
          { nazwa: 'KEEP FOR LATER', wybierz: () => { const udane = dodaj() >= 0; petla.idz(() => new WlasnePlansze(udane ? 'ADDED: ' + kampania.nazwa : NIE_ZAPISANO)); } },
          { nazwa: 'NO, THANKS', wybierz: koniec },
        ], [kampania.autor ? `BY ${kampania.autor}` : 'AUTHOR UNKNOWN', zakresPoziomow(kampania), ...(wyzwanie ? [`BEAT THIS SCORE: ${wyzwanie}`] : [])])
        : new Okienko('SOMETHING IS MISSING', [{ nazwa: 'OK', wybierz: koniec }], ['THIS LINK IS DAMAGED OR CUT OFF.', 'ASK FOR IT AGAIN OR FOR A FILE.']);
    }
    zamknij() { petla.idz(() => new Robbo.Menu()); }
    obraz() { ekran.tekstSrodek(this.kampania ? 'NEW LEVELS FOR YOU!' : 'OH NO!', 24, PALETA.y, 2); }
  }

  Object.assign(Robbo, { WyborKampanii, WlasnePlansze, Otrzymane, zapisanaGra, pozycjaDalej, doEdytora });
})();
