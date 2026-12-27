// Menu i opcje z 1997 roku. Gra z dyskietki ma wlasny zapis i rekordy, wiec nie rusza tych z nowej wersji.
(function () {
  'use strict';
  const Robbo = (window.Robbo = window.Robbo || {});
  const { ekran, dzwiek, petla, pamiec, ustawienia, rok1997, litery97 } = Robbo;
  const { ctx } = ekran.warstwa97;
  const { EGA, linia } = Robbo.oryginal;
  const { pisz, szerokosc, kontur, PROSTE, GOTYCKIE } = litery97;
  const [SZARY, CIEMNY, NIEBIESKI, BLEKIT, CZERWONY, ZOLTY] = [7, 8, 9, 11, 12, 14];
  const ZAPIS = '97'; // osobna szufladka w pamieci
  const POZYCJA_MS = 60, STRZALKA_MS = 25, PUSTO_MS = 1200;
  const yPozycji = (i) => 230 + 35 * i;

  // Gora ekranu, wspolna dla menu, opcji i rekordow.
  function naglowek() {
    pisz(ctx, 'The', 5, 155, BLEKIT, { pion: true });
    pisz(ctx, 'new', 0, 88, NIEBIESKI, { pion: true, zestaw: PROSTE, s: 0.5 });
    pisz(ctx, 'world', 5, 50, ZOLTY, { pion: true, skos: 0.3 });
    pisz(ctx, 'of', 20, 10, CZERWONY, { zestaw: GOTYCKIE });
    kontur(ctx, 'Robbo', 60, 42, NIEBIESKI, 5 / 3);
    rok1997.tekst(ctx, '(c) Copyright G.I.L. Studio 1997', 60, 131, BLEKIT);
    rok1997.tekst(ctx, 'Program by', 420, 74, BLEKIT);
    Robbo.szyld97(418, 88);
  }

  // Trojkat obracajacy sie wokol osi, ktory pokazuje wybrana pozycje. t: czas w ms.
  function strzalka(x, y, wPrawo, t) {
    const k = wPrawo ? 1 : -1, n = (Math.floor(t / STRZALKA_MS) % 19) + 1;
    ctx.fillStyle = EGA[BLEKIT];
    linia(ctx, x, y, x - 15 * k, y);
    for (const [a, b] of [[0, n - 10], [0, 10 - n], [-15, n - 10], [-15, 10 - n]]) linia(ctx, x + a * k, y, x - 20 * k, y + b);
  }

  // Lista, ktorej pozycje pojawiaja sie po kolei, a po wyborze tak samo znikaja.
  // pozycje: [{nazwa, x, wybierz: () => {}} albo {nazwa, x, przed, wartosc: () => tekst, zmien?: (kierunek) => {}}]
  // przed: poczatek nazwy, za ktorym stoi wartosc. Pozycji bez wybierz i bez zmien nie da sie zaznaczyc.
  class Lista97 extends Robbo.Ekran97 {
    constructor(pozycje, wybrana) { super(); Object.assign(this, { pozycje, wybrana, znika: null }); }

    get gotowa() { return this.znika === null && this.t >= this.pozycje.length * POZYCJA_MS; }

    krok(dt) {
      super.krok(dt);
      if (this.znika !== null && (this.znika += dt) > POZYCJA_MS * (this.pozycje.length + 1)) {
        this.znika = null;
        this.t = 0;
        this.pozycje[this.wybrana].wybierz();
      }
    }

    klik() {} // tak jak w nowym menu wybiera sie klawiatura albo palcem
    klawisz(k) {
      if (this.znika !== null) return;
      const ile = this.pozycje.length, p = this.pozycje[this.wybrana];
      if (k === 'gora' || k === 'dol') {
        do this.wybrana = (this.wybrana + (k === 'dol' ? 1 : ile - 1)) % ile;
        while (!this.pozycje[this.wybrana].wybierz && !this.pozycje[this.wybrana].zmien);
        dzwiek.graj('wybor97');
      } else if (p.zmien && ['akcja', 'lewo', 'prawo'].includes(k)) {
        p.zmien(k === 'lewo' ? -1 : 1);
        dzwiek.graj('zatwierdz97');
      } else if (k === 'akcja') {
        dzwiek.graj('zatwierdz97');
        this.znika = 0;
      }
    }
    dotknij(x, y) {
      const i = Math.floor((y * 2 - yPozycji(0) + 4) / 35), p = this.pozycje[i];
      if (this.znika !== null || !(p?.wybierz || p?.zmien)) return false;
      this.wybrana = i;
      this.klawisz('akcja');
    }

    obraz() {
      naglowek();
      this.pozycje.forEach(({ nazwa, x, przed, wartosc }, i) => {
        const widac = this.znika === null ? this.t > i * POZYCJA_MS : this.znika < i * POZYCJA_MS;
        if (!widac) return;
        const y = yPozycji(i), tu = i === this.wybrana;
        pisz(ctx, nazwa, x - 1, y + 1, SZARY);
        pisz(ctx, nazwa, x, y, tu ? BLEKIT : CIEMNY);
        if (wartosc) pisz(ctx, wartosc(), x + szerokosc(przed), y, tu ? BLEKIT : SZARY);
      });
    }
  }

  // --- Menu ---
  function graj(stan) {
    const { trudnosc, zCzasem } = ustawienia;
    petla.natychmiast(() => Robbo.nowaPlansza(new Robbo.Rozgrywka({ plansze: Robbo.PLANSZE, stan, trudnosc, zCzasem, oryginal: true, zapisz: (s) => pamiec.zapiszGre(s, ZAPIS) })));
  }
  function zapisanaGra() {
    const zapis = pamiec.gra(ZAPIS);
    return zapis && Robbo.PLANSZE.poziomy[zapis.nr] ? zapis : null;
  }

  class Menu97 extends Lista97 {
    constructor(wybrana = 0) {
      super([
        { nazwa: 'New game', x: 242, wybierz: () => { graj(); Robbo.jajka.znajdz('dyskietka'); } },
        { nazwa: 'Load game', x: 238, wybierz: () => graj(zapisanaGra()) },
        { nazwa: 'High scores', x: 232, wybierz: () => petla.natychmiast(() => new Robbo.Rekordy97()) },
        { nazwa: 'Options', x: 264, wybierz: () => petla.natychmiast(() => new Opcje97()) },
        { nazwa: 'Quit', x: 289, wybierz: () => petla.natychmiast(() => new Robbo.Wyjscie97()) },
      ], wybrana);
      this.pusto = 0; // jak dlugo jeszcze widac EMPTY
    }

    krok(dt) { super.krok(dt); this.pusto = Math.max(0, this.pusto - dt); }

    klawisz(k) {
      this.pusto = 0;
      if (k === 'akcja' && this.wybrana === 1 && !zapisanaGra()) { this.pusto = PUSTO_MS; dzwiek.graj('zatwierdz97'); return; }
      super.klawisz(k);
    }

    obraz() {
      super.obraz();
      if (this.pusto) rok1997.tekst(ctx, 'EMPTY', 480, yPozycji(1) + 13, CZERWONY, 2);
      if (!this.gotowa) return;
      const y = yPozycji(this.wybrana) + 20;
      strzalka(200, y, true, this.t);
      strzalka(440, y, false, this.t);
    }
  }

  // --- Opcje ---
  const TRUDNOSCI = { latwy: 'Easy', sredni: 'Medium', trudny: 'Hard' };
  let glosnosc = ustawienia.efekty || 7; // do niej wraca wlaczony dzwiek

  class Opcje97 extends Lista97 {
    constructor() {
      const u = ustawienia, kolejne = Object.keys(TRUDNOSCI), x = 201;
      super([
        { nazwa: 'Uses file:', x, przed: 'Uses file: ', wartosc: () => 'robbo.lev' }, // innych plansz na razie nie ma
        { nazwa: 'Time [ ]', x, przed: 'Time [', wartosc: () => (u.zCzasem ? 'x' : ''), zmien: () => { u.zCzasem = !u.zCzasem; } },
        { nazwa: 'Difficulty:', x, przed: 'Difficulty: ', wartosc: () => TRUDNOSCI[u.trudnosc], zmien: (d) => { u.trudnosc = kolejne[(kolejne.indexOf(u.trudnosc) + d + 3) % 3]; } },
        { nazwa: 'Sound [ ]', x, przed: 'Sound [', wartosc: () => (u.efekty ? 'x' : ''), zmien: () => {
          if (u.efekty) { glosnosc = u.efekty; u.efekty = 0; } else u.efekty = glosnosc;
          dzwiek.ustawGlosnosc();
        } },
        { nazwa: 'Back to menu', x, wybierz: () => petla.natychmiast(() => Robbo.menuGlowne(3)) },
      ], 1);
    }

    get przyciskCofania() { return 'wroc'; }

    klawisz(k) {
      if (k === 'cofnij') { this.wybrana = this.pozycje.length - 1; super.klawisz('akcja'); } else super.klawisz(k);
      pamiec.zapiszUstawienia();
    }

    obraz() {
      super.obraz();
      if (this.gotowa) strzalka(180, yPozycji(this.wybrana) + 20, true, this.t);
    }
  }

  Object.assign(Robbo, { Menu97, Opcje97, naglowek97: naglowek, strzalka97: strzalka });
  // Menu tej wersji, ktora jest teraz uruchomiona.
  Robbo.menuGlowne = (wybrana) => (Robbo.stanowisko.wersja1997() ? new Menu97(wybrana) : new Robbo.Menu());
})();
