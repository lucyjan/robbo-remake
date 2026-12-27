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
      this.lista.krok(dt);
    }
    rysuj() {
      this.gwiazdy.rysuj();
      ekran.tekstSrodek('THE NEW WORLD OF', 14, PALETA.y);
      ekran.obraz(this.logo, 170, 50 + Math.round(Math.sin(this.t / 600) * 2));
      ekran.obraz(this.podtytul, 168, 86);
      this.lista.rysuj();
      if (!this.bezStopki) ekran.tekstSrodek('(C) G.I.L. STUDIO 1997 - 2027', 226, PALETA.d);
    }
  }

  class Menu extends ZLogo {
    constructor() {
      super();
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
    klawisz(k) {
      if (k === 'cofnij') petla.idz(() => new Robbo.Tytul());
      else this.lista.klawisz(k);
    }

    // Dopoki gracz nie widzial biurka z komputerem, zamiast stopki przewija sie zacheta, jak dawny <marquee>. Potem znika na zawsze.
    get bezStopki() { return !ustawienia.znaBiurko; }
    klikalne(x, y) { return !ustawienia.znaBiurko && y >= PASEK_Y - 4; }
    klik(e) { const { x, y } = ekran.punkt(e.clientX, e.clientY); if (this.klikalne(x, y)) this.naBiurko(); }
    dotknij(x, y) { return this.klikalne(x, y) ? this.naBiurko() : super.dotknij(x, y); }
    naBiurko() {
      dzwiek.graj('zatwierdz');
      klawiatura.wcisnij('biurko');
      klawiatura.pusc('biurko');
    }
    rysuj() {
      super.rysuj();
      if (!ustawienia.znaBiurko) this.rysujZachete();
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
        ...(document.fullscreenEnabled ? [{ nazwa: 'FULL SCREEN', wartosc: () => (document.fullscreenElement ? 'ON' : 'OFF'), zmien: () => petla.przelaczPelnyEkran() }] : []),
      ] : [];
      this.lista = new Lista([
        { nazwa: 'DIFFICULTY', wartosc: () => TRUDNOSCI[u.trudnosc], zmien: (d) => { u.trudnosc = kolejne[(kolejne.indexOf(u.trudnosc) + d + 3) % 3]; } },
        { nazwa: 'TIME LIMIT', wartosc: () => (u.zCzasem ? 'ON' : 'OFF'), zmien: () => { u.zCzasem = !u.zCzasem; } },
        { nazwa: 'MUSIC', ...suwak('muzyka') },
        { nazwa: 'SOUND', ...suwak('efekty') },
        { nazwa: 'CRT SCREEN', wartosc: () => (u.crt ? 'ON' : 'OFF'), zmien: () => { u.crt = !u.crt; ekran.crt(u.crt); } },
        { nazwa: 'IMMERSIVE', wartosc: () => (u.monitor ? 'ON' : 'OFF'), zmien: () => { u.monitor = !u.monitor; Robbo.stanowisko.odswiez(); } },
        ...naDotyk,
        { nazwa: 'BACK', wybierz: () => this.wroc() },
      ], naDotyk.length ? { y: 98, odstep: 15 } : { y: 104, odstep: 17 });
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
