// Rozgrywany poziom. Zasady sa w kod/zasady/gra.js, tu jest tylko obraz, dzwiek i sterowanie.
//
// Fazy: zapowiedz -> budowa -> gra -> odlot -> premia -> gotowe
//                              gra -> smierc -> (od nowa albo koniecGry)
(function () {
  'use strict';
  const Robbo = (window.Robbo = window.Robbo || {});
  const { ekran, efekty, dzwiek, petla, klawiatura, Lista, PALETA, KIERUNKI, TELEPORTY, PRZEJSCIA, zakres, krzywe, miedzy } = Robbo;
  const K = 16, HUD_Y = 208;
  const RUCH_MS = 110, TELEPORT_MS = 320, RUCH_PO_KAWIE_MS = 70;
  const TANIEC_PO_MS = 400; // na imprezie robot tanczy, gdy tylko stanie
  const NUDA_MS = 7000, ROZGLADA_SIE_MS = 12000, ZASYPIA_MS = 17000; // bez ruchu: tupie, rozglada sie, spi
  const KAFEL_ROSNIE_MS = 160, KAFEL_CO_MS = 4, KAFEL_CO_MS_POKOJ = 1.5;
  const ODLOT_MS = 2900, START_MS = 500, WZNOSZENIE_MS = 500; // drzenie, wznoszenie nad bloki, przelot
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
    get utwor() { const m = Robbo.MUZYKA_POZIOMOW; return m[this.rozgrywka.nr % m.length]; }
    graj(nazwa) { dzwiek.graj(nazwa); }

    start() {
      dzwiek.muzyka(this.utwor);
      this.odNowa();
    }

    odNowa() {
      this.gra = this.rozgrywka.nowaGra();
      this.pola = this.gra.pola; // widoczne pomieszczenie
      this.motyw = this.rozgrywka.nr % 4;
      this.t = 0;
      this.ruch = null;          // zdarzenie 'idzie' albo 'teleport' w trakcie animacji
      this.krokMs = RUCH_MS;     // ile trwa biezacy krok
      this.ostatniRuch = -1000;
      this.wybuchy = [];
      this.punktyLecace = [];
      this.celuje = false;
      this.nuda = 0;             // jak dlugo nikt nie rusza robota
      this.pauza = null;
      this.pomoc = null;         // strona HELP otwarta z pauzy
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
      this.wybuchy = this.wybuchy.filter((w) => (w.ms += dt) < 480);
      this.punktyLecace = this.punktyLecace.filter((p) => (p.ms += dt) < 700);
      this['krok_' + this.nazwaFazy](dt);
    }

    krok_zapowiedz() { if (this.wFazie > 1300) this.faza('budowa'); }

    krok_budowa() {
      if (this.wFazie > SPIRALA.length * this.tempoBudowy + KAFEL_ROSNIE_MS) this.faza('gra');
    }

    get spoczynek() { return Boolean(this.pauza); }

    krok_gra(dt) {
      const { gra } = this;
      this.nuda += dt;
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

      const nastepny = klawiatura.nastepny();
      if (!nastepny) return;
      const { k, nowy } = nastepny;
      this.nuda = 0;
      if (k === 'akcja') {
        if (gra.bomby > 0 && !gra.bomba) this.celuje = !this.celuje;
      } else if (this.celuje) {
        this.celuje = false;
        this.odtworz(gra.podlozBombe(k));
      } else {
        // Rozped: pierwszy krok jest wolniejszy, wiec stukniecie w klawisz to dokladnie jedno pole.
        this.krokMs = nowy && !klawiatura.czeka() ? Math.max(RUCH_MS, klawiatura.rozpedMs) : Robbo.stanowisko.poKawie() ? RUCH_PO_KAWIE_MS : RUCH_MS;
        this.odtworz(gra.ruch(k));
      }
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
      if (rozgrywka.ukonczony(this.gra)) petla.idz(() => new this.constructor(rozgrywka));
      else this.wygrana();
    }

    wygrana() {
      const { rozgrywka } = this;
      petla.idz(() => new Robbo.Zwyciestwo(rozgrywka.punkty, rozgrywka.wynik(rozgrywka.nr)));
    }

    doRekordow() {
      const { rozgrywka } = this;
      petla.idz(() => new Robbo.Rekordy(rozgrywka.wynik(rozgrywka.nr + 1)));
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
      pozycje.push({ nazwa: 'MAIN MENU', wybierz: () => petla.idz(() => Robbo.menuGlowne()) });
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
        ekran.tekstSrodek(`LEVEL ${dwie(this.rozgrywka.nr + 1)}`, 82, PALETA.c, 3);
        if (this.wFazie > 350 && this.wFazie % 400 < 300) ekran.tekstSrodek('GET READY!', 120, PALETA.y, 2);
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
      if (!budowa) this.rysujRobota();
      if (this.nazwaFazy === 'odlot') this.rysujOdlot();
      if (this.celuje && this.t % 300 < 200) {
        for (const [dx, dy] of Object.values(KIERUNKI)) {
          const x = gra.robot.x + dx, y = gra.robot.y + dy;
          if (gra.mozePodlozyc(x, y)) ekran.kafel('bomba0', x * K, y * K, 0.6);
        }
      }
      for (const w of this.wybuchy) if (w.ms >= 0) ekran.kafel('wybuch' + Math.floor(w.ms / 60), w.x * K, w.y * K, 1.4);
      for (const p of this.punktyLecace) ekran.tekstSrodek(p.napis, p.y - p.ms / 40, PALETA.y, 1, p.x);

      if (this.nazwaFazy === 'premia') this.komunikat(gra.premia > 0 ? 'LEVEL BONUS' : 'TIME BONUS', PALETA.y);
      if (this.nazwaFazy === 'gotowe') this.komunikat('LEVEL COMPLETE', PALETA.c);
      if (this.nazwaFazy === 'koniecGry') this.komunikat('GAME OVER', PALETA.r);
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
      const drzy = stanowisko.poKawie() ? Math.floor(this.t / 45) % 2 : 0;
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
      ekran.tekst(`LEVEL ${dwie(rozgrywka.nr + 1)}`, 6, y + 8, PALETA.c);
      ekran.tekst(String(rozgrywka.punkty + gra.punkty).padStart(6, '0'), 66, y + 8, PALETA.w);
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
