// Rozgrywany poziom. Zasady sa w kod/zasady/gra.js, tu jest tylko obraz, dzwiek i sterowanie.
//
// Fazy: zapowiedz -> budowa -> gra -> odlot -> premia -> gotowe
//                              gra -> smierc -> (od nowa albo koniecGry)
(function () {
  'use strict';
  const Robbo = (window.Robbo = window.Robbo || {});
  const { ekran, efekty, dzwiek, petla, klawiatura, Lista, PALETA, KIERUNKI, TELEPORTY, PRZEJSCIA, zakres, krzywe, miedzy } = Robbo;
  const K = 16, HUD_Y = 208;
  const RUCH_MS = 110, TELEPORT_MS = 320, RUCH_PO_KAWIE_MS = 70, CHWIEJNY_CO = 5; // po za duzej kawie mniej wiecej co piaty ruch jest o krok za dlugi
  const TANIEC_PO_MS = 400; // na imprezie robot tanczy, gdy tylko stanie
  const NUDA_MS = 7000, ROZGLADA_SIE_MS = 12000, ZASYPIA_MS = 17000; // bez ruchu: tupie, rozglada sie, spi
  const KAFEL_ROSNIE_MS = 160, KAFEL_CO_MS = 4, KAFEL_CO_MS_POKOJ = 1.5;
  const ODLOT_MS = 2900, START_MS = 500, WZNOSZENIE_MS = 500; // drzenie, wznoszenie nad bloki, przelot
  const PRZEWIJANIE_MS = 260, COFA_PO_MS = 400, COFA_CO_MS = 90; // zaklocenia po cofnieciu; trzymany klawisz cofa ruch za ruchem
  const ZOBACZ_MS = 1500, USLYSZ_MS = 2500; // jak dlugo trzeba patrzec na taniec i sluchac zwolnionej muzyki
  const CELUJE_CO_MS = 650; // co ile podglad wybuchu przechodzi na nastepna strone
  const spokojnie = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SPIRALA = Robbo.spirala();
  const OGIEN = [PALETA.w, PALETA.y, PALETA.Y, PALETA.r];
  const srodek = (v) => v * K + 8;
  const dwie = (n) => String(n).padStart(2, '0');
  const DZWIEK_ZEBRANIA = { t: 'sruba', o: 'bomba', l: 'zycie', p: 'punkty', q: 'punkty' };

  class Plansza {
    constructor(rozgrywka) {
      this.rozgrywka = rozgrywka;
    }

    // Te dwie rzeczy podmienia wersja z 1997 roku (plansza97.js).
    get utwor() { return this.rozgrywka.poziom.muzyka || 'gra'; }
    graj(nazwa) { dzwiek.graj(nazwa); }

    start() {
      dzwiek.muzyka(this.utwor);
      this.odNowa();
    }

    odNowa() {
      this.gra = this.rozgrywka.nowaGra();
      this.pola = this.gra.pola; // widoczne pomieszczenie
      this.motyw = this.rozgrywka.poziom.motyw || 0;
      this.t = 0;
      this.ruch = null;          // zdarzenie 'idzie' albo 'teleport' w trakcie animacji
      this.krokMs = RUCH_MS;     // ile trwa biezacy krok
      this.ostatniRuch = -1000;
      this.wybuchy = [];
      this.punktyLecace = [];
      this.celuje = false;
      this.przewija = 0;         // ile jeszcze trwaja zaklocenia po cofnieciu ruchu
      this.cofnieto = 0;         // kiedy ostatnio cofnieto ruch
      this.nuda = 0;             // jak dlugo nikt nie rusza robota
      this.chwiejny = null;      // kierunek kroku, ktorego nikt nie chcial (za duzo kawy)
      this.pauza = null;
      this.pomoc = null;         // strona HELP otwarta z pauzy
      this.czasGry = 0;
      this.tempoBudowy = KAFEL_CO_MS;
      efekty.czysc();
      this.faza('zapowiedz');
    }

    faza(nazwa) {
      this.nazwaFazy = nazwa;
      this.wFazie = 0;
      klawiatura.czysc();
    }

    // --- Czas ---
    krok(dt) {
      if (this.pauza) { (this.pomoc || this.pauza).krok(dt); return; }
      this.t += dt;
      this.wFazie += dt;
      this.przewija -= dt;
      this.wybuchy = this.wybuchy.filter((w) => (w.ms += dt) < 480);
      this.punktyLecace = this.punktyLecace.filter((p) => (p.ms += dt) < (p.cofanie ? 1300 : 700));
      this['krok_' + this.nazwaFazy](dt);
    }

    krok_zapowiedz() { if (this.wFazie > 1300) this.faza('budowa'); }

    krok_budowa() {
      if (this.wFazie > SPIRALA.length * this.tempoBudowy + KAFEL_ROSNIE_MS) this.faza('gra');
    }

    // W grze wygaszacz tez sie wlacza, ale razem z pauza (wTle), zeby nie uciekal czas. Na imprezie patrzy sie na taniec.
    get spoczynek() { return Boolean(this.pauza) || (this.nazwaFazy === 'gra' && !Robbo.impreza.trwa); }

    krok_gra(dt) {
      const { gra } = this;
      this.nuda += dt;
      this.czasGry += dt;
      this.sprawdzSekrety(dt);
      Robbo.stanowisko.uplyw(dt);
      if (this.ruch?.trwa > RUCH_MS && this.ruch.typ === 'idzie' && klawiatura.czeka()) { // szybkie stukanie skraca rozped
        this.ruch.ms *= RUCH_MS / this.ruch.trwa;
        this.ruch.trwa = RUCH_MS;
      }
      if (this.ruch && (this.ruch.ms += dt) >= this.ruch.trwa) {
        this.ruch = null;
        if (this.pola !== gra.pola) { // robot wszedl do innego pomieszczenia
          this.pola = gra.pola;
          this.tempoBudowy = KAFEL_CO_MS_POKOJ;
          this.faza('budowa');
          return;
        }
      }
      if (gra.stan === 'koniec' && !this.ruch) {
        this.graj('odlot');
        this.faza('odlot');
        return;
      }
      this.odtworz(gra.uplyw(dt, dt * Robbo.stanowisko.tempoZegara()));
      if (gra.stan === 'smierc') { this.ruch = null; this.faza('smierc'); return; }
      if (gra.stan !== 'gra' || this.ruch) return;

      if (this.przyciskWstecz && klawiatura.trzymany('wstecz') > COFA_PO_MS && this.t - this.cofnieto >= COFA_CO_MS) { this.wstecz(); return; }
      if (this.chwiejnyKrok()) return;
      const nastepny = klawiatura.nastepny();
      if (!nastepny) return;
      const { k, nowy } = nastepny;
      this.nuda = 0;
      if (k === 'akcja') {
        if (gra.bomby > 0 && !gra.bomba) { this.celuje = !this.celuje; this.celujeOd = this.t; }
      } else if (this.celuje) {
        this.celuje = false;
        this.odtworz(gra.podlozBombe(k));
      } else {
        // Rozped: pierwszy krok jest wolniejszy, wiec stukniecie w klawisz to dokladnie jedno pole.
        this.krokMs = nowy && !klawiatura.czeka() ? Math.max(RUCH_MS, klawiatura.rozpedMs) : Robbo.stanowisko.poKawie() ? RUCH_PO_KAWIE_MS : RUCH_MS;
        const zdarzenia = gra.ruch(k);
        this.odtworz(zdarzenia);
        const zwykly = zdarzenia[0]?.typ === 'idzie' && !zdarzenia.some((z) => ['przejscie', 'koniec'].includes(z.typ));
        if (zwykly && !this.rozgrywka.oryginal && Robbo.stanowisko.przesada() && Math.random() < 1 / CHWIEJNY_CO) this.chwiejny = k;
      }
    }

    // Krok za duzo ma smieszyc, a nie psuc gry: tylko na puste pole i nigdy przy tykajacej bombie. Cofa sie go jak kazdy inny.
    chwiejnyKrok() {
      const { gra, chwiejny: k } = this;
      this.chwiejny = null;
      if (!k || this.celuje || gra.bomba) return false;
      const [dx, dy] = KIERUNKI[k];
      if (gra.pole(gra.robot.x + dx, gra.robot.y + dy) !== ' ') return false;
      this.krokMs = RUCH_PO_KAWIE_MS;
      this.odtworz(gra.ruch(k));
      return true;
    }

    // Zarty, ktore trzeba zobaczyc albo uslyszec w grze (zob. jajka.js). Wersja z 1997 roku ich nie pokazuje.
    sprawdzSekrety(dt) {
      if (this.rozgrywka.oryginal) return;
      const { stanowisko, jajka } = Robbo, poza = this.znudzony();
      if (stanowisko.przesada()) jajka.znajdz('kawa'); // robot sie trzesie
      this.tanczy = poza?.taniec ? (this.tanczy || 0) + dt : 0; // w czapeczce
      if (this.tanczy > ZOBACZ_MS) jajka.znajdz('cd');
      this.zwolniona = stanowisko.tempoZegara() < 1 && dzwiek.slychacMuzyke() ? (this.zwolniona || 0) + dt : 0;
      if (this.zwolniona > USLYSZ_MS) jajka.znajdz('turbo');
    }

    // Cofa ostatni ruch, a przy celowaniu tylko z niego rezygnuje.
    wstecz() {
      const { gra, rozgrywka } = this;
      if (this.celuje) { this.celuje = false; return; }
      const zdarzenia = gra.cofnij(rozgrywka.kosztCofania, -rozgrywka.punkty);
      if (!zdarzenia.length) return;
      klawiatura.czysc();
      Object.assign(this, { ruch: null, chwiejny: null, pola: gra.pola, wybuchy: [], nuda: 0, przewija: PRZEWIJANIE_MS, cofnieto: this.t });
      this.odtworz(zdarzenia);
    }

    krok_smierc() {
      if (this.wFazie < 1500) return;
      if (this.rozgrywka.strataZycia()) this.odNowa();
      else { dzwiek.muzyka(null); this.faza('koniecGry'); }
    }

    krok_koniecGry() { if (this.wFazie > 6000) this.doRekordow(); }

    krok_odlot(dt) {
      const { x, y, wysokosc, skala } = this.statek();
      // Ogien z silnikow: na ziemi sypie sie na boki, w locie zostaje smuga.
      if (Math.random() < dt / 22) efekty.iskry(x + (Math.random() - 0.5) * 12 * skala, y - wysokosc + 7 * skala, OGIEN, 2, 35);
      if (this.wFazie > ODLOT_MS) this.faza('premia');
    }

    // Gdzie jest odlatujacy statek. x, y: punkt na planszy (tam pada cien), wysokosc: ile pikseli nad nia.
    statek() {
      const pole = this.gra.znajdz('k', true), x0 = srodek(pole.x), y0 = srodek(pole.y), t = this.wFazie;
      if (t < START_MS) return { x: x0 + Math.round(Math.sin(t / 18)), y: y0, wysokosc: 0, skala: 1 };
      const w = krzywe.wyhamuj(zakres((t - START_MS) / WZNOSZENIE_MS));
      const p = zakres((t - START_MS - WZNOSZENIE_MS) / (ODLOT_MS - START_MS - WZNOSZENIE_MS)) ** 1.6;
      // Luk przez srodek planszy, z wylotem gora po przeciwnej stronie.
      const cel = { x: x0 < 168 ? 290 : 46, y: -50 };
      const luk = (a, b, c) => a * (1 - p) ** 2 + 2 * b * p * (1 - p) + c * p * p;
      return { x: luk(x0, 168, cel.x), y: luk(y0, 120, cel.y), wysokosc: w * 12 + p * 14, skala: 1 + w * 0.6 + p * 0.9 };
    }

    krok_premia() {
      this.policzone = this.wFazie < 20 ? 0 : this.policzone;
      while (this.policzone < this.wFazie / 12) {
        const co = this.gra.naliczPremie();
        if (!co) { this.graj('koniec'); this.faza('gotowe'); return; }
        if (this.policzone % 5 === 0) this.graj(co === 'premia' ? 'liczPremie' : 'licz');
        this.policzone++;
      }
    }

    krok_gotowe() { if (this.wFazie > 2500) this.dalej(); }

    dalej() {
      if (this.wychodzi) return;
      this.wychodzi = true;
      const { rozgrywka } = this;
      if (rozgrywka.edytor) { rozgrywka.edytor({ przejdzona: rozgrywka.nr, sekundy: Math.round(this.czasGry / 1000) }); return; }
      if (rozgrywka.ukonczony(this.gra)) petla.idz(() => new this.constructor(rozgrywka));
      else this.wygrana();
    }

    wygrana() {
      const { rozgrywka } = this;
      petla.idz(() => new Robbo.Zwyciestwo(rozgrywka.punkty, rozgrywka.wynik(rozgrywka.numer - 1), rozgrywka.plansze));
    }

    doRekordow() {
      const { rozgrywka } = this;
      petla.idz(() => new Robbo.Rekordy(rozgrywka.wynik(rozgrywka.numer), rozgrywka.plansze));
    }

    // --- Sterowanie ---
    klawisz(k) {
      if (this.pomoc) { this.pomoc.klawisz(k); return; }
      if (this.pauza) {
        if (k === 'cofnij') this.koniecPauzy();
        else this.pauza.klawisz(k);
        return;
      }
      if (k === 'cofnij' && this.nazwaFazy !== 'koniecGry') { this.zapauzuj(); return; }
      if (k === 'wstecz' && this.przyciskWstecz) { this.wstecz(); return; }
      if (k !== 'akcja' && k !== 'cofnij') return;
      if (this.nazwaFazy === 'zapowiedz') this.faza('budowa');
      else if (this.nazwaFazy === 'gotowe' && this.wFazie > 300) this.dalej();
      else if (this.nazwaFazy === 'koniecGry' && this.wFazie > 500) this.doRekordow();
      else if (this.nazwaFazy === 'odlot') this.faza('premia');
      else if (this.nazwaFazy === 'premia') this.wFazie += 1e6; // dolicz reszte od razu
    }

    // Co robi teraz glowny przycisk na ekranie dotykowym (zob. dotyk.js).
    get przyciskAkcji() {
      if (this.pauza || ['zapowiedz', 'premia', 'gotowe', 'koniecGry'].includes(this.nazwaFazy)) return 'ok';
      if (this.celuje) return 'celuje';
      return this.gra.bomby > 0 ? 'bomba' : 'brak';
    }

    // Przycisk cofania ruchu: 'gotowy', 'pusty' (nie ma czego cofac) albo null, gdy go nie ma.
    get przyciskWstecz() {
      if (this.pauza || this.nazwaFazy !== 'gra' || this.rozgrywka.kosztCofania === null) return null;
      return this.celuje || this.gra.moznaCofnac ? 'gotowy' : 'pusty';
    }

    get przyciskCofania() {
      if (this.pauza) return 'wroc';
      return this.nazwaFazy === 'koniecGry' ? 'ukryty' : 'pauza';
    }

    // Stukniecie w plansze podczas gry nic nie robi, zeby przypadkiem nie celowac bomba.
    dotknij(x, y) {
      if (this.pomoc || this.pauza) return (this.pomoc || this.pauza).dotknij(x, y);
      if (this.nazwaFazy === 'gra') return false;
      this.klawisz('akcja');
      return true;
    }

    wTle() { if (!this.pauza && this.nazwaFazy === 'gra') this.zapauzuj(); }

    zapauzuj() {
      const pozycje = [{ nazwa: 'CONTINUE', wybierz: () => this.koniecPauzy() }];
      if (this.nazwaFazy === 'gra') {
        pozycje.push({
          nazwa: 'RESTART LEVEL', wybierz: () => {
            this.koniecPauzy();
            this.odtworz([this.gra.smierc()]);
            this.ruch = null;
            this.faza('smierc');
          },
        });
      }
      pozycje.push({ nazwa: 'HELP', wybierz: () => { this.pomoc = new Robbo.Pomoc(() => { this.pomoc = null; }); } });
      const { edytor } = this.rozgrywka;
      pozycje.push(edytor ? { nazwa: 'BACK TO EDITOR', wybierz: () => edytor({}) } : { nazwa: 'MAIN MENU', wybierz: () => petla.idz(() => Robbo.menuGlowne()) });
      this.pauza = new Lista(pozycje, { y: 96, odstep: 20 });
    }

    koniecPauzy() {
      this.pauza = null;
      klawiatura.czysc();
    }

    // --- Zdarzenia z zasad -> animacje i dzwieki ---
    odtworz(zdarzenia) {
      for (const z of zdarzenia) this['na_' + z.typ.replace('-', '_')]?.(z);
    }

    na_idzie(z) {
      this.ruch = { ...z, ms: 0, trwa: this.krokMs };
      this.ostatniRuch = this.t;
      if (Robbo.stanowisko.ciemno()) Robbo.jajka.znajdz('ekran'); // ruch na slepo
      this.noga = !this.noga;
      this.graj(this.noga ? 'krokLewy' : 'krokPrawy');
    }

    na_teleport(z) {
      this.ruch = { ...z, ms: 0, trwa: TELEPORT_MS };
      this.graj('teleport');
      for (const p of [z.wejscie, z.wyjscie]) efekty.iskry(srodek(p.x), srodek(p.y), [PALETA.w, PALETA.c, PALETA.m], 14, 70);
    }

    na_pchniecie(z) { this.ruch.blok = z; this.graj('pchniecie'); }

    na_zebrane({ co, x, y }) {
      this.graj(DZWIEK_ZEBRANIA[co] || 'klucz');
      efekty.iskry(srodek(x), srodek(y), [PALETA.w, PALETA.y], 10);
      const napis = { p: '1000', q: '500', l: 'EXTRA LIFE' }[co];
      if (napis) this.punktyLecace.push({ napis, x: srodek(x), y: y * K, ms: 0 });
      if (co === 't' && this.gra.sruby === 0) {
        setTimeout(() => this.graj('statekGotowy'), 180);
        const statek = this.gra.znajdz('k', true);
        if (statek) efekty.iskry(srodek(statek.x), srodek(statek.y), [PALETA.y, PALETA.c, PALETA.w], 24, 80);
      }
    }

    na_drzwi({ x, y }) {
      this.graj('drzwi');
      efekty.iskry(srodek(x), srodek(y), [PALETA.y, PALETA.Y], 16);
    }

    // Kilka szybkich cofniec sumuje sie w jednym napisie: punkty za oddane rzeczy i cena cofania osobno.
    na_cofniete({ zwrot, koszt, x, y }) {
      this.graj('przewin');
      const poprzednie = this.punktyLecace.find((p) => p.cofanie && p.ms < 450)?.cofanie || { zwrot: 0, koszt: 0 };
      const cofanie = { zwrot: zwrot + poprzednie.zwrot, koszt: koszt + poprzednie.koszt };
      this.punktyLecace = this.punktyLecace.filter((p) => !p.cofanie);
      this.punktyLecace.push({ cofanie, x: srodek(x), y: Math.max(40, y * K - 14), ms: 0 });
    }

    na_bomba() { this.graj('bomba'); }
    na_przejscie() { this.graj('przejscie'); }
    na_malo_czasu() { this.graj('malo'); }

    na_wybuch({ x, y, obszar }) {
      this.graj('wybuch');
      dzwiek.przyciszNaChwile();
      efekty.wstrzas(300, 4);
      efekty.iskry(srodek(x), srodek(y), OGIEN, 45, 130);
      this.wybuchy.push(...obszar.map((o) => ({ ...o, ms: -40 * (Math.abs(o.x - x) + Math.abs(o.y - y)) })));
    }

    na_smierc({ x, y }) {
      this.graj('smierc');
      this.wybuchy.push({ x, y, ms: 0 });
      efekty.iskry(srodek(x), srodek(y), [PALETA.m, PALETA.M, PALETA.w], 30, 90);
    }

    // --- Obraz ---
    rysuj() {
      if (this.pomoc) { this.pomoc.rysuj(); return; }
      if (this.nazwaFazy === 'zapowiedz') {
        ekran.tekstSrodek(`LEVEL ${dwie(this.rozgrywka.numer)}`, 82, PALETA.c, 3);
        if (this.wFazie > 350 && this.wFazie % 400 < 300) ekran.tekstSrodek('GET READY!', 120, PALETA.y, 2);
        if (this.rozgrywka.poziom.nazwa) ekran.tekstSrodek(this.rozgrywka.poziom.nazwa, 58, PALETA.m);
        this.rysujHud();
        return;
      }
      const budowa = this.nazwaFazy === 'budowa';
      SPIRALA.forEach(({ x, y }, i) => {
        const p = budowa ? zakres((this.wFazie - i * this.tempoBudowy) / KAFEL_ROSNIE_MS) : 1;
        if (p > 0) this.rysujPole(x, y, budowa ? krzywe.przestrzel(p) : 1);
      });
      const { gra } = this;
      if (this.ruch?.blok) {
        const { x0, y0, x, y } = this.ruch.blok, p = zakres(this.ruch.ms / this.ruch.trwa);
        ekran.kafel('blok', miedzy(x0, x, p) * K, miedzy(y0, y, p) * K);
      }
      if (gra.bomba) ekran.kafel('bomba' + (Math.floor(this.t / 80) % 2), gra.bomba.x * K, gra.bomba.y * K, 1 + 0.12 * Math.sin(this.t / 60));
      if (this.celuje) this.rysujCelowanie();
      if (!budowa) this.rysujRobota();
      if (this.nazwaFazy === 'odlot') this.rysujOdlot();

      for (const w of this.wybuchy) if (w.ms >= 0) ekran.kafel('wybuch' + Math.floor(w.ms / 60), w.x * K, w.y * K, 1.4);
      for (const p of this.punktyLecace) {
        const y = p.y - p.ms / 40;
        if (p.napis) ekran.tekstSrodek(p.napis, y, PALETA.y, 1, p.x);
        if (p.cofanie?.zwrot) this.rysujUbytek(`-${p.cofanie.zwrot}`, p.x, y - 12, PALETA.y);
        if (p.cofanie) this.rysujUbytek(`-${p.cofanie.koszt}`, p.x, y, PALETA.r); // przy zerze punktow cofanie kosztuje -0
      }

      if (this.nazwaFazy === 'premia') this.komunikat(gra.premia > 0 ? 'LEVEL BONUS' : 'TIME BONUS', PALETA.y);
      if (this.nazwaFazy === 'gotowe') this.komunikat('LEVEL COMPLETE', PALETA.c);
      if (this.nazwaFazy === 'koniecGry') {
        this.komunikat('GAME OVER', PALETA.r);
        if (this.rozgrywka.moznaKontynuowac) this.dopisek('YOU CAN CONTINUE FROM THIS LEVEL');
      }
      if (this.przewija > 0) this.rysujPrzewijanie();
      this.rysujHud();
      if (this.pauza) {
        ekran.prostokat(0, 0, ekran.W, HUD_Y, 'rgba(4, 6, 16, 0.6)');
        ekran.okno(78, 64, 180, 32 + 20 * this.pauza.pozycje.length);
        ekran.tekstSrodek('PAUSE', 74, PALETA.y);
        this.pauza.rysuj();
      }
    }

    komunikat(napis, kolor) {
      const w = ekran.szerokosc(napis, 2) + 24;
      ekran.okno(168 - w / 2, 88, w, 32);
      ekran.tekstSrodek(napis, 97, kolor, 2);
    }

    dopisek(napis) {
      const w = ekran.szerokosc(napis) + 20;
      ekran.okno(168 - w / 2, 124, w, 20);
      ekran.tekstSrodek(napis, 130, PALETA.g);
    }

    // Napis na ciemnym tle, bo na cegalach bylby nieczytelny.
    rysujUbytek(napis, x, y, kolor) {
      const w = ekran.szerokosc(napis) + 6;
      ekran.prostokat(x - w / 2, y - 2, w, 11, 'rgba(4, 6, 16, 0.85)');
      ekran.tekstSrodek(napis, y, kolor, 1, x);
    }

    // Podglad wybuchu: po kolei dla kazdej strony, na ktorej mozna polozyc bombe. Ramka: to zniknie.
    rysujCelowanie() {
      const { gra } = this, miejsca = Object.values(KIERUNKI).map(([dx, dy]) => ({ x: gra.robot.x + dx, y: gra.robot.y + dy })).filter(({ x, y }) => gra.mozePodlozyc(x, y));
      if (!miejsca.length) return;
      const teraz = miejsca[Math.floor((this.t - this.celujeOd) / CELUJE_CO_MS) % miejsca.length];
      for (const { x, y, zniszczone } of gra.zasieg(teraz.x, teraz.y)) {
        const px = x * K, py = y * K;
        ekran.prostokat(px, py, K, K, zniszczone ? 'rgba(255, 90, 60, 0.45)' : 'rgba(255, 90, 60, 0.22)');
        if (zniszczone) for (const [a, b, w, h] of [[0, 0, K, 1], [0, K - 1, K, 1], [0, 0, 1, K], [K - 1, 0, 1, K]]) ekran.prostokat(px + a, py + b, w, h, PALETA.y);
      }
      for (const m of miejsca) ekran.kafel('bomba0', m.x * K, m.y * K, m === teraz ? 0.9 : 0.45);
    }

    // Zaklocenia jak przy przewijaniu kasety wideo: przesuniete paski obrazu i biale kreski.
    rysujPrzewijanie() {
      const { ctx } = ekran, sila = this.przewija / PRZEWIJANIE_MS;
      if (!spokojnie) {
        for (let i = 0; i < 4; i++) {
          const y = Math.floor((this.t / 2 + i * 57) % (HUD_Y - 10)), h = 4 + i * 2, dx = Math.round((3 + Math.random() * 9) * sila) * (i % 2 ? 1 : -1);
          ctx.drawImage(ctx.canvas, 0, y, ekran.W, h, dx, y, ekran.W, h);
          for (let n = 0; n < 9; n++) ekran.prostokat(Math.random() * ekran.W, y + Math.random() * h, 3 + Math.random() * 12, 1, `rgba(255, 255, 255, ${(0.7 * sila).toFixed(2)})`);
        }
      }
      ekran.tekst('<< REWIND', 8, 6, PALETA.w);
    }

    nazwaKafla(znak, x, y) {
      const { t } = this;
      if (znak === '1') return `mur${this.motyw}-${(x * 7 + y * 13) % 4}`;
      if (znak === 'b') return 'blok';
      if (znak === 'z') return 'krata';
      if (znak === 't') { const polysk = Math.floor(t / 90 + (x + y) * 3) % 24; return 'sruba' + (polysk < 3 ? polysk : 0); }
      if (znak === 'o') return 'bomba0';
      if (znak === 'l') return 'zycie';
      if (znak === 'q') return 'punkty500';
      if (znak === 'p') return 'punkty1000';
      if (znak === 'k') return 'statek' + (Math.floor(t / (this.gra.sruby ? 300 : 80)) % 3);
      if ('6789'.includes(znak)) return 'klucz' + znak;
      if ('2345'.includes(znak)) return 'drzwi' + znak;
      if (PRZEJSCIA.includes(znak)) return 'przejscie' + (Math.floor(t / 140) % 3);
      const i = TELEPORTY.indexOf(znak);
      return i < 0 ? null : `teleport${TELEPORTY.substr(i & ~1, 2)}${Math.floor(t / 110) % 4}`;
    }

    rysujPole(x, y, skala) {
      const znak = this.pola[y][x], px = x * K, py = y * K;
      if (znak !== '1') {
        ekran.kafel('podloga' + ((x + y) % 2), px, py, skala);
        if (skala === 1 && this.pola[y - 1]?.[x] === '1') ekran.prostokat(px, py, K, 3, 'rgba(0, 0, 0, 0.45)'); // cien muru
      }
      const blok = this.ruch?.blok;
      if (blok && blok.x === x && blok.y === y) return; // blok w ruchu rysuje sie osobno
      const nazwa = this.nazwaKafla(znak, x, y);
      if (!nazwa) return;
      let dy = 0;
      if ('6789lpq'.includes(znak)) dy = Math.round(Math.sin(this.t / 200 + x));
      if (znak === 'k' && this.gra.sruby === 0) {
        if (['odlot', 'premia', 'gotowe'].includes(this.nazwaFazy)) return; // odlatujacy statek rysuje sie nad plansza
        dy = Math.round(Math.sin(this.t / 120));
      }
      ekran.kafel(nazwa, px, py + dy, skala);
    }

    rysujOdlot() {
      const { x, y, wysokosc, skala } = this.statek();
      if (wysokosc > 1) { // cien na planszy, tym dalej od statku, im wyzej leci
        const rx = 7 * skala, ry = 3 * skala;
        for (let i = -Math.round(ry); i <= ry; i++) {
          const s = rx * Math.sqrt(Math.max(0, 1 - (i / ry) ** 2));
          ekran.prostokat(x - s + wysokosc * 0.4, y + 5 + i, s * 2, 1, 'rgba(0, 0, 0, 0.5)');
        }
      }
      ekran.kafel('statek' + (Math.floor(this.t / 80) % 3), x - 8, y - 8 - wysokosc, skala);
    }

    // Co robi robot, gdy dlugo nikt go nie rusza. Zwraca {kafel, dy, spi} albo null.
    znudzony() {
      const n = this.nuda || 0;
      if (n > TANIEC_PO_MS && Robbo.stanowisko.urodziny()) { const { kierunek, dy } = Robbo.impreza.taniec(); return { kafel: `robot-${kierunek}0`, dy, taniec: kierunek }; }
      if (n < NUDA_MS || this.celuje || this.gra.bomba) return null;
      if (n < ROZGLADA_SIE_MS) { // trzy tupniecia i przerwa
        const takt = Math.floor((n - NUDA_MS) / 160) % 9, tup = takt < 6 && takt % 2;
        return { kafel: 'robot-dol' + (tup ? 1 : 0), dy: tup ? -1 : 0 };
      }
      if (n < ZASYPIA_MS) return { kafel: `robot-${['lewo', 'prawo', 'dol'][Math.floor((n - ROZGLADA_SIE_MS) / 800) % 3]}0`, dy: 0 };
      return { kafel: 'robot-spi', dy: 0, spi: true };
    }

    rysujRobota() {
      const { robot, stan } = this.gra, { ruch } = this, { stanowisko } = Robbo;
      if (stan === 'smierc' || (stan === 'koniec' && !ruch)) return;
      const drzy = this.rozgrywka && stanowisko.przesada() ? Math.floor(this.t / 45) % 2 : 0; // robot z pokazu w pomocy nie pil kawy
      const rysuj = (kafel, x, y, skala = 1) => {
        ekran.kafel(kafel, x + drzy, y, skala);
        if (skala === 1 && stanowisko.urodziny()) ekran.kafel('czapka', x + drzy, y - 13);
      };
      const klatka = ruch || this.t - this.ostatniRuch < RUCH_MS + 40 ? Math.floor(this.t / 55) % 2 : 0;
      const kafel = `robot-${robot.kierunek}${klatka}`;
      if (!ruch) {
        const nuda = this.znudzony(), x = robot.x * K, y = robot.y * K;
        rysuj(nuda ? nuda.kafel : kafel, x, y + (nuda ? nuda.dy : 0));
        if (nuda?.spi) {
          for (let i = 0; i < 3; i++) {
            const w = (this.t / 2400 + i / 3) % 1; // litery Z ulatuja w gore
            ekran.tekst('Z', x + 11 + w * 9 + Math.sin(w * 6) * 2, y - 2 - w * 16, w < 0.75 ? PALETA.c : PALETA.C);
          }
        }
        return;
      }
      const p = zakres(ruch.ms / ruch.trwa);
      if (ruch.typ === 'teleport') { // wchodzi i maleje, potem wychodzi drugim teleportem i rosnie
        const [a, b, q] = p < 0.5 ? [{ x: ruch.x0, y: ruch.y0 }, ruch.wejscie, p * 2] : [ruch.wyjscie, ruch, p * 2 - 1];
        rysuj(kafel, miedzy(a.x, b.x, q) * K, miedzy(a.y, b.y, q) * K, p < 0.5 ? 1 - q : q);
        return;
      }
      const skala = stan === 'koniec' ? 1 - p * 0.7 : 1; // wsiada do statku
      rysuj(kafel, miedzy(ruch.x0, ruch.x, p) * K, miedzy(ruch.y0, ruch.y, p) * K, skala);
    }

    rysujHud() {
      const { gra, rozgrywka } = this, y = HUD_Y;
      ekran.prostokat(-8, y, ekran.W + 16, 40, '#10142a');
      ekran.prostokat(-8, y, ekran.W + 16, 1, PALETA.b);
      ekran.tekst(`LEVEL ${dwie(rozgrywka.numer)}`, 6, y + 8, PALETA.c);
      ekran.tekst(String(rozgrywka.punkty + gra.punkty).padStart(6, '0'), 66, y + 8, this.punktyLecace.some((p) => p.cofanie) ? PALETA.r : PALETA.w);
      const licznik = (kafel, x, ile, kolor = PALETA.e) => {
        ekran.kafel(kafel, x, y + 3);
        ekran.tekst(dwie(ile), x + 18, y + 8, kolor);
      };
      licznik('robot-dol0', 112, rozgrywka.zycia + gra.zycia);
      licznik('sruba0', 152, gra.sruby, gra.sruby ? PALETA.e : PALETA.y);
      licznik('bomba0', 192, gra.bomby, this.celuje ? PALETA.y : PALETA.e);
      gra.klucze.forEach((k, i) => ekran.kafel('klucz' + k, 236 + i * 14, y + 3));
      if (gra.czas === null) return;
      const sekundy = Math.ceil(gra.czas / 1000), malo = sekundy <= 20 && sekundy <= gra.czasMax / 2000;
      const kolor = malo ? PALETA.r : PALETA.M;
      ekran.tekst('TIME', 6, y + 21, PALETA.G);
      ekran.prostokat(34, y + 22, 274, 5, PALETA.D);
      ekran.prostokat(34, y + 22, (274 * gra.czas) / gra.czasMax, 5, kolor);
      ekran.tekst(String(sekundy).padStart(3), 313, y + 21, malo ? PALETA.r : PALETA.w);
    }
  }

  Robbo.Plansza = Plansza;
})();
