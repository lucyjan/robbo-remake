// Ekran tytulowy: slowa nadlatuja jak w oryginale, a na koncu uderza podtytul rocznicowy.
(function () {
  'use strict';
  const Robbo = (window.Robbo = window.Robbo || {});
  const { ekran, napis, plotno, efekty, dzwiek, petla, Gwiazdy, PALETA, zakres, krzywe, miedzy } = Robbo;

  const BARWY = {
    the: ['#ffffff', '#7ff4ff', '#23a7d8'],
    nowy: ['#c9d8ff', '#5c80e0'],
    world: ['#ffffff', '#ffe14d', '#f0a020', '#a85a10'],
    of: ['#ffb0a0', '#ff6a55', '#c8202c'],
    robbo: ['#ffffff', '#c9d8ff', '#9db8ff', '#5c80e0', '#3c5cbc', '#2a3f92'],
    remake: ['#ffffff', '#ff9cf4', '#c53ac0'],
  };
  const UDERZENIE = 3160;
  const DZWIEKI = [[200, 'slowoThe'], [600, 'slowoNew'], [1000, 'slowoWorld'], [1400, 'slowoOf'], [1800, 'slowoRobbo'], [UDERZENIE - 200, 'podtytul']];

  // Po animacji: robocik przejezdza dolem w prawo i znika, potem statek leci w lewo, i tak w kolko.
  const SPACER = { start: 3700, robot: 7600, statek: 5200, przerwa: 700 };
  function rysujSpacer(t) {
    const w = (t - SPACER.start) % (SPACER.robot + SPACER.statek + 2 * SPACER.przerwa);
    if (w < 0) return;
    const droga = ekran.W + 32;
    if (w < SPACER.robot) {
      const x = (w / SPACER.robot) * droga - 16;
      ekran.kafel('robot-prawo' + (Math.floor(t / 110) % 2), x, ekran.H - 17);
      if (Robbo.stanowisko.urodziny()) ekran.kafel('czapka', x, ekran.H - 30);
      return;
    }
    const p = (w - SPACER.robot - SPACER.przerwa) / SPACER.statek;
    if (p > 0 && p < 1) ekran.kafel('statek' + (Math.floor(t / 150) % 3), ekran.W + 16 - p * droga, 90 + Math.sin(t / 400) * 8);
  }

  // Podtytul drobna czcionka, z kreskami po bokach dopelniajacymi do podanej szerokosci.
  function podtytul(szerokosc) {
    const tekst = napis('30TH ANNIVERSARY REMAKE', 1, BARWY.remake);
    const obraz = plotno(szerokosc, tekst.height), ctx = obraz.getContext('2d');
    const kreska = Math.floor((szerokosc - tekst.width) / 2) - 4, y = 5;
    ctx.drawImage(tekst, Math.floor((szerokosc - tekst.width) / 2), 0);
    ctx.fillStyle = BARWY.remake[2];
    ctx.fillRect(0, y, kreska, 1);
    ctx.fillRect(szerokosc - kreska, y, kreska, 1);
    return obraz;
  }

  class Tytul {
    constructor() {
      this.t = 0;
      this.gwiazdy = new Gwiazdy();
      // x, y: miejsce docelowe; zx, zy: skad nadlatuje; zoom: poczatkowa skala.
      this.slowa = [
        { obraz: napis('THE', 3, BARWY.the), x: 62, y: 44, zx: 62, zy: 150, start: 200, zoom: 0 },
        { obraz: napis('NEW', 2, BARWY.nowy), x: 126, y: 44, zx: 126, zy: -20, start: 600, zoom: 1 },
        { obraz: napis('WORLD', 4, BARWY.world), x: 228, y: 44, zx: 420, zy: 44, start: 1000, zoom: 1 },
        { obraz: napis('OF', 3, BARWY.of), x: 168, y: 80, zx: 330, zy: 160, start: 1400, zoom: 0 },
        { obraz: napis('ROBBO', 9, BARWY.robbo, { glebia: 5, kolorGlebi: '#16235c' }), x: 170, y: 134, zx: 170, zy: 134, start: 1800, zoom: 0 },
      ];
      this.podtytul = podtytul(266);
    }

    start() { dzwiek.muzyka('tytul'); }

    krok(dt) {
      const przed = this.t;
      this.t += dt;
      this.gwiazdy.krok(dt);
      Robbo.odtworzSciezke(DZWIEKI, przed, this.t);
      if (przed <= UDERZENIE && this.t > UDERZENIE) {
        efekty.wstrzas(140, 1);
        efekty.iskry(168, 187, [PALETA.w, PALETA.m, PALETA.M], 26, 80);
      }
    }

    get przyciskCofania() { return 'ukryty'; }

    klawisz(k) {
      if (k !== 'akcja' && k !== 'cofnij') return;
      if (this.t < UDERZENIE) { this.t = UDERZENIE - 1; return; } // pierwszy Enter konczy animacje
      dzwiek.graj('zatwierdz');
      petla.idz(() => new Robbo.Menu());
    }

    rysuj() {
      this.gwiazdy.rysuj();
      rysujSpacer(this.t);
      for (const s of this.slowa) {
        if (this.t < s.start) continue;
        const p = zakres((this.t - s.start) / 700), lot = krzywe.wyhamuj(p);
        ekran.obraz(s.obraz, miedzy(s.zx, s.x, lot), miedzy(s.zy, s.y, lot), miedzy(s.zoom, 1, krzywe.przestrzel(p)));
      }
      const p = zakres((this.t - UDERZENIE + 260) / 260);
      if (p > 0) ekran.obraz(this.podtytul, 168, 187, miedzy(6, 1, p * p));
      if (this.t > UDERZENIE + 300) ekran.tekstSrodek('1997 - 2027', 197, PALETA.y);
      if (this.t > 3900 && this.t % 900 < 600) ekran.tekstSrodek(Robbo.zacheta(), 211, PALETA.g);
    }
  }

  Object.assign(Robbo, { Tytul, BARWY, podtytul });
})();
