// Budowana kampania: plansze, pomieszczenia, stawianie klockow i cofanie. Bez ekranu, wiec latwo to testowac.
(function () {
  'use strict';
  const Robbo = (window.Robbo = window.Robbo || {});
  const { KOLUMNY, WIERSZE, TELEPORTY, PRZEJSCIA, GRANICE, para } = Robbo;
  const HISTORIA = 300; // tyle zmian mozna cofnac

  // Klocki w kolejnosci z palety. znak: to, co trafia na plansze, pary: znaki stawiane na zmiane, kafel: rysunek.
  const KLOCKI = [
    { id: 'mur', znak: '1', kafel: 'mur' }, { id: 'blok', znak: 'b', kafel: 'blok' }, { id: 'krata', znak: 'z', kafel: 'krata' },
    { id: 'sruba', znak: 't', kafel: 'sruba0' }, { id: 'bomba', znak: 'o', kafel: 'bomba0' }, { id: 'zycie', znak: 'l', kafel: 'zycie' },
    { id: 'punkty500', znak: 'q', kafel: 'punkty500' }, { id: 'punkty1000', znak: 'p', kafel: 'punkty1000' },
    { id: 'robot', znak: 'r', kafel: 'robot-dol0', jeden: true }, { id: 'statek', znak: 'k', kafel: 'statek0', jeden: true },
    { id: 'przejscie', pary: PRZEJSCIA, kafel: 'przejscie0' },
    { id: 'teleport1', pary: 'AB', kafel: 'teleportAB0' }, { id: 'teleport2', pary: 'CD', kafel: 'teleportCD0' }, { id: 'teleport3', pary: 'EF', kafel: 'teleportEF0' },
    { id: 'klucz1', znak: '6', kafel: 'klucz6' }, { id: 'drzwi1', znak: '2', kafel: 'drzwi2' }, { id: 'klucz2', znak: '7', kafel: 'klucz7' }, { id: 'drzwi2', znak: '3', kafel: 'drzwi3' },
    { id: 'klucz3', znak: '8', kafel: 'klucz8' }, { id: 'drzwi3', znak: '4', kafel: 'drzwi4' }, { id: 'klucz4', znak: '9', kafel: 'klucz9' }, { id: 'drzwi4', znak: '5', kafel: 'drzwi5' },
    { id: 'puste', znak: ' ', kafel: null },
  ];
  const klocekZnaku = (znak) => KLOCKI.find((k) => k.znak === znak || k.pary?.includes(znak));

  const pustyPokoj = () => Array.from({ length: WIERSZE }, (_, y) => (y === 0 || y === WIERSZE - 1 ? '1'.repeat(KOLUMNY) : '1' + ' '.repeat(KOLUMNY - 2) + '1'));
  function nowyPoziom(pomieszczenia) {
    if (!pomieszczenia) {
      const p = pustyPokoj();
      p[6] = '1 r               k 1';
      pomieszczenia = [p];
    }
    return { nazwa: '', muzyka: 'gra', motyw: 0, czas: 180, bomby: 0, premia: 100, pomieszczenia };
  }
  const nowaKampania = (poziomy = [nowyPoziom()]) => ({ nazwa: 'MY CAMPAIGN', autor: '', zycia: 3, poziomy });

  class Projekt {
    // wpis: jak w pamiec.wlasne(). naZmiane(): wolane po kazdej skonczonej zmianie i po przejsciu na inna plansze.
    constructor(wpis, naZmiane = () => {}) {
      Object.assign(this, { wpis, naZmiane, nr: 0, pokoj: 0, historia: [], dalsze: [], przed: null });
    }

    get kampania() { return this.wpis.kampania; }
    get poziom() { return this.kampania.poziomy[this.nr]; }
    get wiersze() { return this.poziom.pomieszczenia[this.pokoj]; }
    pole(x, y) { return this.wiersze[y]?.[x]; }

    // --- Cofanie. Wszystko, co zmienia kampanie, dzieje sie miedzy zacznij() a zakoncz() ---
    stan() { return JSON.stringify([this.kampania, this.nr, this.pokoj]); }
    wczytaj(stan) {
      const [kampania, nr, pokoj] = JSON.parse(stan);
      this.wpis.kampania = kampania;
      Object.assign(this, { nr, pokoj });
      this.naZmiane();
    }
    zacznij() { if (!this.przed) this.przed = this.stan(); }
    zakoncz() {
      const { przed } = this;
      this.przed = null;
      if (!przed || JSON.stringify(JSON.parse(przed)[0]) === JSON.stringify(this.kampania)) return false; // samo przejscie na inna plansze to nie zmiana
      this.historia.push(przed);
      if (this.historia.length > HISTORIA) this.historia.shift();
      this.dalsze = [];
      this.naZmiane();
      return true;
    }
    anuluj() { const { przed } = this; this.przed = null; if (przed) this.wczytaj(przed); }
    zmien(funkcja) { this.zacznij(); funkcja(); return this.zakoncz(); }
    cofnij() { this.przejdz(this.historia, this.dalsze); }
    powtorz() { this.przejdz(this.dalsze, this.historia); }
    przejdz(skad, dokad) {
      if (!skad.length || this.przed) return;
      dokad.push(this.stan());
      this.wczytaj(skad.pop());
    }

    idz(nr, pokoj = 0) {
      this.nr = Math.max(0, Math.min(nr, this.kampania.poziomy.length - 1));
      this.pokoj = Math.max(0, Math.min(pokoj, this.poziom.pomieszczenia.length - 1));
      this.naZmiane();
    }

    // --- Stawianie ---
    wstaw(x, y, znak, pokoj = this.pokoj) {
      const w = this.poziom.pomieszczenia[pokoj];
      if (!(x >= 0 && x < KOLUMNY && y >= 0 && y < WIERSZE) || w[y][x] === znak) return false;
      w[y] = w[y].slice(0, x) + znak + w[y].slice(x + 1);
      return true;
    }
    // Miejsca podanego znaku w calym poziomie.
    gdzie(znak) {
      const lista = [];
      this.poziom.pomieszczenia.forEach((w, pokoj) => w.forEach((wiersz, y) => { for (let x = wiersz.indexOf(znak); x >= 0; x = wiersz.indexOf(znak, x + 1)) lista.push({ pokoj, x, y }); }));
      return lista;
    }

    // Stawia klocek na polu. Zwraca false, gdy sie nie da (skonczyly sie pary przejsc) albo nic sie nie zmienilo.
    postaw(klocek, x, y) {
      if (klocek.pary?.includes(this.pole(x, y))) return false; // juz tu jest
      const znak = klocek.pary ? this.znakPary(klocek) : klocek.znak;
      if (!znak) return false;
      if (klocek.jeden || klocek.pary) for (const p of this.gdzie(znak)) if (!TELEPORTY.includes(znak) || p.pokoj === this.pokoj) this.wstaw(p.x, p.y, ' ', p.pokoj); // robot, statek i para sie przenosza
      const udane = this.wstaw(x, y, znak);
      if (udane && klocek.pary) this.ostatniZPary = znak;
      return udane;
    }
    // Ktory znak z pary postawic: brakujacy, a gdy sa oba, to ten, ktorego dawno nie ruszano.
    znakPary({ pary }) {
      const jest = (z) => this.gdzie(z).some((p) => !TELEPORTY.includes(z) || p.pokoj === this.pokoj);
      for (let i = 0; i < pary.length; i += 2) {
        const [a, b] = [pary[i], pary[i + 1]];
        if (jest(a) !== jest(b)) return jest(a) ? b : a;
      }
      for (let i = 0; i < pary.length; i += 2) if (!jest(pary[i])) return pary[i];
      return pary.length > 2 ? null : para(pary, this.ostatniZPary && pary.includes(this.ostatniZPary) ? this.ostatniZPary : pary[1]);
    }

    prostokat(klocek, a, b) {
      const [x0, x1, y0, y1] = [Math.min(a.x, b.x), Math.max(a.x, b.x), Math.min(a.y, b.y), Math.max(a.y, b.y)];
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (x === x0 || x === x1 || y === y0 || y === y1) this.postaw(klocek, x, y);
    }
    // Zamienia wszystkie polaczone pola tego samego rodzaju.
    wypelnij(klocek, x, y) {
      const stary = this.pole(x, y);
      if (!klocek.znak || klocek.jeden) { this.postaw(klocek, x, y); return; }
      if (stary === klocek.znak) return;
      const kolejka = [[x, y]];
      while (kolejka.length) {
        const [a, b] = kolejka.pop();
        if (this.pole(a, b) !== stary) continue;
        this.wstaw(a, b, klocek.znak);
        kolejka.push([a - 1, b], [a + 1, b], [a, b - 1], [a, b + 1]);
      }
    }
    // Przenosi zaznaczony kawalek o (dx, dy). Zostaje po nim puste miejsce.
    przenies({ x0, y0, x1, y1 }, dx, dy) {
      const kawalek = [];
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { kawalek.push([x + dx, y + dy, this.pole(x, y)]); this.wstaw(x, y, ' '); }
      for (const [x, y, znak] of kawalek) this.wstaw(x, y, znak);
    }
    wyczysc({ x0, y0, x1, y1 }) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) this.wstaw(x, y, ' '); }
    odbij() { this.poziom.pomieszczenia[this.pokoj] = this.wiersze.map((w) => [...w].reverse().join('')); }

    // --- Pomieszczenia i plansze ---
    dodajPokoj() {
      if (this.poziom.pomieszczenia.length >= GRANICE.pomieszczen) return false;
      return this.zmien(() => { this.poziom.pomieszczenia.push(pustyPokoj()); this.pokoj = this.poziom.pomieszczenia.length - 1; });
    }
    usunPokoj() {
      if (this.poziom.pomieszczenia.length < 2) return false;
      return this.zmien(() => { this.poziom.pomieszczenia.splice(this.pokoj, 1); this.pokoj = Math.max(0, this.pokoj - 1); });
    }
    dodajPoziom(poziom = nowyPoziom()) {
      if (this.kampania.poziomy.length >= GRANICE.poziomow) return false;
      return this.zmien(() => { this.kampania.poziomy.splice(this.nr + 1, 0, poziom); this.nr++; this.pokoj = 0; });
    }
    powielPoziom() { return this.dodajPoziom(JSON.parse(JSON.stringify(this.poziom))); }
    usunPoziom() {
      if (this.kampania.poziomy.length < 2) return false;
      return this.zmien(() => { this.kampania.poziomy.splice(this.nr, 1); this.nr = Math.min(this.nr, this.kampania.poziomy.length - 1); this.pokoj = 0; });
    }
    przesunPoziom(skad, dokad) {
      if (skad === dokad) return false;
      return this.zmien(() => { const { poziomy } = this.kampania; poziomy.splice(dokad, 0, ...poziomy.splice(skad, 1)); this.nr = dokad; this.pokoj = 0; });
    }
  }

  Robbo.edytor = { ...Robbo.edytor, KLOCKI, klocekZnaku, Projekt, nowyPoziom, nowaKampania, pustyPokoj };
})();
