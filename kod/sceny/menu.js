// Menu glowne i opcje.
(function () {
  'use strict';
  const Robbo = (window.Robbo = window.Robbo || {});
  const { ekran, napis, dzwiek, petla, klawiatura, pamiec, ustawienia, Gwiazdy, Lista, BARWY, podtytul, PALETA } = Robbo;

  const TRUDNOSCI = { latwy: 'EASY', sredni: 'MEDIUM', trudny: 'HARD' };

  // Przewijana zacheta do trybu z biurkiem, na dole menu. y: gora paska.
  const PASEK_Y = 219, PRZERWA = 64, NA_SEKUNDE = 36;
  class ZLogo {
    constructor() {
      this.t = 0;
      this.gwiazdy = new Gwiazdy();
      this.logo = napis('ROBBO', 6, BARWY.robbo, { glebia: 4, kolorGlebi: '#16235c' });
      this.podtytul = podtytul(182);
    }
    start() { dzwiek.muzyka('tytul'); }
    dotknij(x, y) { return this.lista.dotknij(x, y); }
    krok(dt) {
      this.t += dt;
      this.gwiazdy.krok(dt);
      this.przelot?.krok(dt);
      this.lista.krok(dt);
    }
    rysuj() {
      this.gwiazdy.rysuj();
      this.przelot?.rysuj();
      ekran.tekstSrodek('THE NEW WORLD OF', 14, PALETA.y);
      ekran.obraz(this.logo, 170, 50 + Math.round(Math.sin(this.t / 600) * 2));
      ekran.obraz(this.podtytul, 168, 86);
      this.lista.rysuj();
      if (!this.bezStopki) ekran.tekstSrodek('(C) G.I.L. STUDIO 1997 - 2027', 226, PALETA.d);
    }
  }

  // Co jakis czas za napisami przelatuje statek, raz w jedna, raz w druga strone, i nigdy dwa razy z rzedu na tej samej wysokosci.
  const LOT_MS = 7000, WYSOKOSCI = [20, 42, 92, 198], ZAPAS = 12;
  class Przelot {
    constructor() { Object.assign(this, { za: 12000 + Math.random() * 6000, t: 0, wPrawo: Math.random() < 0.5, y: 0 }); }
    krok(dt) {
      if (this.za > 0) {
        this.za -= dt;
        if (this.za > 0) return;
        const inne = WYSOKOSCI.filter((y) => y !== this.y);
        Object.assign(this, { t: 0, wPrawo: !this.wPrawo, y: inne[Math.floor(Math.random() * inne.length)] });
      }
      this.t += dt;
      if (this.t > LOT_MS) this.odlec();
    }
    miejsce() {
      const x = -16 + (this.t / LOT_MS) * (ekran.W + 16);
      return { x: this.wPrawo ? x : ekran.W - 16 - x, y: this.y + Math.sin(this.t / 400) * 4 };
    }
    rysuj() {
      if (this.za > 0) return;
      const { x, y } = this.miejsce();
      ekran.kafel('statek' + (Math.floor(this.t / 150) % 3), x, y);
    }
    // Z zapasem na palec. Statek ledwie wystajacy zza brzegu jeszcze sie nie liczy.
    trafiony(px, py) {
      const { x, y } = this.miejsce();
      return this.za <= 0 && x > -6 && x < ekran.W - 10 && Math.abs(px - x - 8) < 8 + ZAPAS && Math.abs(py - y - 8) < 8 + ZAPAS;
    }
    odlec() { this.za = 25000 + Math.random() * 15000; }
  }

  class Menu extends ZLogo {
    constructor() {
      super();
      this.przelot = new Przelot();
      // Dalej gra sie w te kampanie, w ktora grano ostatnio.
      const kampania = Robbo.kampanie.zSzufladki(pamiec.ostatnia()) || Robbo.PLANSZE, zapis = Robbo.zapisanaGra(kampania);
      const pozycje = [
        { nazwa: 'NEW GAME', wybierz: () => petla.idz(() => new Robbo.WyborKampanii()) },
        { nazwa: 'LEVEL EDITOR', wybierz: () => Robbo.doEdytora() },
        { nazwa: 'HIGH SCORES', wybierz: () => petla.idz(() => new Robbo.Rekordy()) },
        { nazwa: 'OPTIONS', wybierz: () => petla.idz(() => new Opcje()) },
        { nazwa: 'HELP', wybierz: () => petla.idz(() => new Robbo.Pomoc(() => petla.idz(() => new Menu()))) },
      ];
      if (zapis) pozycje.unshift(Robbo.pozycjaDalej(kampania, zapis));
      this.lista = new Lista(pozycje, { y: 116, odstep: zapis ? 17 : 19 });
    }
    // --- Porwanie (porwanie.js). Dopoki trwa, menu na nic nie reaguje ---
    get spoczynek() { return !this.porwanie; }
    porwij() {
      const od = this.przelot.miejsce(), strona = od.x + 8 < ekran.W / 2 ? -1 : 1;
      this.przelot.odlec();
      this.porwany = null;
      this.lista.nieobecny = strona;
      this.porwanie = new Robbo.Porwanie(od, this.lista.robot(strona), strona);
    }
    krok(dt) {
      if (this.porwanie) {
        this.porwanie.krok(dt);
        if (!this.porwanie.koniec) return;
        this.porwany = { strona: this.porwanie.strona, t: 0 };
        this.porwanie = null;
        this.start(); // muzyka
      }
      super.krok(dt);
      if (!this.porwany) return;
      this.porwany.t += dt;
      this.porwany.mysl = Robbo.porwanyMysli(this.porwany.t);
      this.lista.nieobecny = this.porwany.mysl ? this.porwany.strona : null;
      if (this.porwany.mysl?.tekst) Robbo.jajka.znajdz('ufo'); // dopiero teraz zart jest caly
    }

    klawisz(k) {
      if (this.porwanie) return;
      if (k === 'cofnij') petla.idz(() => new Robbo.Tytul());
      else this.lista.klawisz(k);
    }

    // Dopoki gracz nie widzial biurka z komputerem, zamiast stopki przewija sie zacheta, jak dawny <marquee>. Potem znika na zawsze.
    get bezStopki() { return !ustawienia.znaBiurko; }
    naPasku(y) { return !ustawienia.znaBiurko && y >= PASEK_Y - 4; }
    klikalne(x, y) { return !this.porwanie && (this.naPasku(y) || this.przelot.trafiony(x, y)); }
    klik(e) { const { x, y } = ekran.punkt(e.clientX, e.clientY); if (this.klikalne(x, y)) this.dotknij(x, y); }
    dotknij(x, y) {
      if (this.porwanie) return false;
      if (this.przelot.trafiony(x, y)) return this.porwij();
      return this.naPasku(y) ? this.naBiurko() : super.dotknij(x, y);
    }
    naBiurko() {
      dzwiek.graj('zatwierdz');
      klawiatura.wcisnij('biurko');
      klawiatura.pusc('biurko');
    }
    rysuj() {
      if (!this.porwanie?.ciemno) {
        super.rysuj();
        if (!ustawienia.znaBiurko) this.rysujZachete();
      }
      this.porwanie?.rysuj();
      const mysl = this.porwany?.mysl;
      if (!mysl) return;
      const { x, y } = this.lista.robot(this.porwany.strona);
      ekran.kafel(mysl.kafel, x, y);
      if (mysl.tekst) Robbo.dymekRobota(x, y, mysl.tekst);
    }
    rysujZachete() {
      const { ctx } = ekran, a = 'TRY IMMERSIVE VIEW!', b = Robbo.dotyk.jest ? 'TAP HERE' : 'PRESS I', { ikonaBiurka } = Robbo.dotyk;
      const doIkony = ekran.szerokosc(a) + 8, doB = doIkony + ikonaBiurka.width + 8, okres = doB + ekran.szerokosc(b) + PRZERWA;
      ctx.save();
      ctx.globalAlpha = 0.78 + 0.22 * Math.sin(this.t / 280); // delikatne migotanie
      for (let x = -Math.floor(((this.t / 1000) * NA_SEKUNDE) % okres); x < ekran.W; x += okres) {
        ekran.tekst(a, x, PASEK_Y + 5, PALETA.y);
        ekran.obraz(ikonaBiurka, x + doIkony + 8, PASEK_Y + 8);
        ekran.tekst(b, x + doB, PASEK_Y + 5, PALETA.c);
      }
      ctx.restore();
    }
  }
  class Opcje extends ZLogo {
    constructor() {
      super();
      const u = ustawienia;
      const suwak = (klucz) => ({
        wartosc: () => (u[klucz] ? '<' + '-'.repeat(u[klucz]).padEnd(10, '.') + '>' : 'OFF'),
        zmien: (d) => { u[klucz] = Math.max(0, Math.min(10, u[klucz] + d)); dzwiek.ustawGlosnosc(); },
      });
      const kolejne = Object.keys(TRUDNOSCI);
      this.bezStopki = true; // opcje zajmuja caly dol ekranu
      const naDotyk = Robbo.dotyk.jest ? [
        { nazwa: 'TOUCH PAD', wartosc: () => (u.krzyzak ? 'ON' : 'OFF'), zmien: () => { u.krzyzak = !u.krzyzak; Robbo.dotyk.odswiez(); } },
        ...(Robbo.pelnyEkran.mozna ? [{ nazwa: 'FULL SCREEN', wartosc: () => (Robbo.pelnyEkran.jest ? 'ON' : 'OFF'), zmien: () => petla.przelaczPelnyEkran() }] : []),
      ] : [];
      this.lista = new Lista([
        { nazwa: 'DIFFICULTY', wartosc: () => TRUDNOSCI[u.trudnosc], zmien: (d) => { u.trudnosc = kolejne[(kolejne.indexOf(u.trudnosc) + d + 3) % 3]; } },
        { nazwa: 'TIME LIMIT', wartosc: () => (u.zCzasem ? 'ON' : 'OFF'), zmien: () => { u.zCzasem = !u.zCzasem; } },
        { nazwa: 'MUSIC', ...suwak('muzyka') },
        { nazwa: 'SOUND', ...suwak('efekty') },
        { nazwa: 'GRAPHICS', wartosc: () => Robbo.karty.nazwa(), zmien: (d) => Robbo.karty.zmien(d) },
        { nazwa: 'CRT SCREEN', wartosc: () => (u.crt ? 'ON' : 'OFF'), zmien: () => { u.crt = !u.crt; ekran.crt(u.crt); } },
        { nazwa: 'IMMERSIVE', wartosc: () => (u.monitor ? 'ON' : 'OFF'), zmien: () => { u.monitor = !u.monitor; Robbo.stanowisko.odswiez(); } },
        ...naDotyk,
        { nazwa: 'BACK', wybierz: () => this.wroc() },
      ], naDotyk.length ? { y: 97, odstep: 14 } : { y: 101, odstep: 16 });
    }
    wroc() {
      pamiec.zapiszUstawienia();
      petla.idz(() => Robbo.menuGlowne());
    }
    klawisz(k) {
      if (k === 'cofnij') this.wroc();
      else this.lista.klawisz(k);
    }
  }

  Object.assign(Robbo, { Menu, Opcje });
})();
