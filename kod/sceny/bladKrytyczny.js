// Niebieski ekran po trzech szybkich nacisnieciach RESET (zob. stanowisko.js).
(function () {
  'use strict';
  const Robbo = (window.Robbo = window.Robbo || {});
  const { ekran, dzwiek } = Robbo;
  const NIEBIESKI = '#0000a8', BIALY = '#ffffff', SZARY = '#a8a8a8';
  const TRESC = [
    'A FATAL EXCEPTION 486 HAS OCCURRED AT 1997:2027',
    'IN SCREWDRIVER(01). THE CURRENT ROBOT WILL BE',
    'TERMINATED.',
    '',
    '-  PLEASE STOP PRESSING THE RESET BUTTON.',
    '-  IF YOU PRESS IT AGAIN, YOU WILL LOSE ALL',
    '   UNSAVED SCREWS.',
  ];
  const CHWILA_MS = 500; // tyle nie reaguje, zeby nie zniknal od rozpedzonego palca

  class BladKrytyczny {
    // dalej: co zrobic po nacisnieciu klawisza.
    constructor(dalej) { Object.assign(this, { dalej, t: 0 }); }

    get przyciskCofania() { return 'ukryty'; }

    start() { dzwiek.muzyka(null); }
    krok(dt) { this.t += dt; }
    klawisz() { if (this.t > CHWILA_MS) this.dalej(); }
    klik() { this.klawisz(); }
    dotknij() { this.klawisz(); }

    rysuj() {
      ekran.prostokat(0, 0, ekran.W, ekran.H, NIEBIESKI);
      ekran.prostokat(145, 48, 46, 13, SZARY);
      ekran.tekst('ROBBO', 153, 51, NIEBIESKI, 1, false);
      TRESC.forEach((wiersz, i) => ekran.tekst(wiersz, 27, 78 + i * 12, BIALY, 1, false));
      const koniec = Robbo.dotyk.jest ? 'TAP THE SCREEN TO CONTINUE' : 'PRESS ANY KEY TO CONTINUE';
      const x = (ekran.W - ekran.szerokosc(koniec)) / 2;
      ekran.tekst(koniec, x, 180, BIALY, 1, false);
      if (this.t % 600 < 300) ekran.prostokat(x + ekran.szerokosc(koniec) + 4, 186, 5, 1, BIALY);
    }
  }

  Robbo.BladKrytyczny = BladKrytyczny;
})();
