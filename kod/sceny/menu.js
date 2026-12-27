// Menu glowne i opcje.
(function () {
  'use strict';
  const Robbo = (window.Robbo = window.Robbo || {});
  const { ekran, napis, dzwiek, petla, pamiec, ustawienia, Gwiazdy, Lista, BARWY, podtytul, PALETA } = Robbo;

  const TRUDNOSCI = { latwy: 'EASY', sredni: 'MEDIUM', trudny: 'HARD' };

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

  function zacznij(stan) {
    const { trudnosc, zCzasem } = ustawienia;
    petla.idz(() => Robbo.nowaPlansza(new Robbo.Rozgrywka({
      plansze: Robbo.plansze, stan, trudnosc, zCzasem, zapisz: (s) => pamiec.zapiszGre(s),
    })));
  }

  class Menu extends ZLogo {
    constructor() {
      super();
      const zapis = pamiec.gra();
      const pozycje = [
        { nazwa: 'NEW GAME', wybierz: () => zacznij() },
        { nazwa: 'HIGH SCORES', wybierz: () => petla.idz(() => new Robbo.Rekordy()) },
        { nazwa: 'OPTIONS', wybierz: () => petla.idz(() => new Opcje()) },
        { nazwa: 'HELP', wybierz: () => petla.idz(() => new Robbo.Pomoc(() => petla.idz(() => new Menu()))) },
      ];
      if (zapis && Robbo.plansze.poziomy[zapis.nr]) {
        pozycje.unshift({ nazwa: `CONTINUE - LEVEL ${String(zapis.nr + 1).padStart(2, '0')}`, wybierz: () => zacznij(zapis) });
      }
      this.lista = new Lista(pozycje, { y: 118, odstep: 20 });
    }
    klawisz(k) {
      if (k === 'cofnij') petla.idz(() => new Robbo.Tytul());
      else this.lista.klawisz(k);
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
