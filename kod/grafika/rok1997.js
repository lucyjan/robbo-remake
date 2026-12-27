// Wyglad gry z 1997 roku: ekran 640x480, pola 30x30 i 16 kolorow EGA. Wspolrzedne przepisane z ROBBO.PAS.
// Tu jest samo rysowanie. O tym, co widac, decyduje kod/sceny/plansza97.js.
(function () {
  'use strict';
  const Robbo = (window.Robbo = window.Robbo || {});
  const { plotno, napis } = Robbo;
  const { EGA, linia } = Robbo.oryginal;
  const W = 640, H = 480, POLE = 30;

  // --- Polecenia z biblioteki Graph: kreski, prostokaty i luki o grubosci jednego piksela ---
  // Pisak rysuje wzgledem punktu (30*x, 30*y), tak jak w oryginale.
  function pisak(ctx, ox, oy) {
    const p = {
      kolor(nr) { ctx.fillStyle = EGA[nr]; return p; },
      kreska(x0, y0, x1, y1) { linia(ctx, ox + x0, oy + y0, ox + x1, oy + y1); return p; },
      ramka(x0, y0, x1, y1) { return p.kreska(x0, y0, x1, y0).kreska(x1, y0, x1, y1).kreska(x1, y1, x0, y1).kreska(x0, y1, x0, y0); },
      // Katy w stopniach, przeciwnie do ruchu wskazowek zegara, od prawej strony.
      luk(x, y, od, doKata, rx, ry) {
        const krokow = Math.ceil(Math.max(rx, ry) * 7);
        for (let i = 0; i <= krokow; i++) {
          const kat = ((od + ((doKata - od) * i) / krokow) * Math.PI) / 180;
          ctx.fillRect(Math.round(ox + x + rx * Math.cos(kat)), Math.round(oy + y - ry * Math.sin(kat)), 1, 1);
        }
        return p;
      },
      kolo(x, y, r) { return p.luk(x, y, 0, 360, r, r); },
      pelny(x, y, w, h) { ctx.fillRect(ox + x, oy + y, w, h); return p; },
    };
    return p;
  }

  // Napis czcionka gry zamiast czcionek Borlanda, ktorych nie wolno rozpowszechniac.
  const napisy = new Map();
  function tekst(ctx, tresc, x, y, nr, skala = 1) {
    const klucz = [tresc, nr, skala].join('|');
    if (!napisy.has(klucz)) napisy.set(klucz, napis(tresc, skala, [EGA[nr]]));
    ctx.drawImage(napisy.get(klucz), x - 2, y - 2);
  }

  // --- Elementy planszy ---
  function mur(p, nr) {
    p.kolor(nr).pelny(-19, -24, 19, 19); // srodek
    for (let i = 1; i <= 4; i++) p.pelny(-24 + i, -i, 28 - 2 * i + 1, 1).pelny(5 - i, -30 + i + 1, 1, 29 - 2 * i); // sciety dol i prawy bok
    p.kolor(15).ramka(5, 0, -25, -30).ramka(0, -5, -20, -25)
      .kreska(5, 0, 0, -5).kreska(-25, -30, -20, -25).kreska(5, -30, 0, -25).kreska(-25, 0, -20, -5);
  }
  function robot(p, kierunek, nr = 13) {
    p.kolor(nr);
    if (kierunek === 'dol' || kierunek === 'prawo') p.ramka(-6, -23, -7, -24);
    if (kierunek === 'dol' || kierunek === 'lewo') p.ramka(-13, -23, -14, -24);
    if (kierunek === 'lewo' || kierunek === 'prawo') p.ramka(-5, -9, -15, -20).ramka(-8, -11, -12, -17).ramka(-6, -9, -14, -6).ramka(-5, -4, -15, -6);
    else {
      p.ramka(-3, -9, -17, -20).ramka(-3, -10, 0, -18).ramka(-20, -10, -17, -18).ramka(-2, -9, -9, -6)
        .ramka(-11, -9, -18, -6).ramka(-1, -4, -10, -6).ramka(-10, -4, -19, -6);
    }
    p.kreska(-1, -20, -19, -20).luk(-10, -20, 0, 180, 9, 8);
  }
  const sruba = (p) => p.kolor(7).ramka(-6, -3, -14, -19).ramka(0, -25, -20, -19)
    .kreska(-6, -5, -14, -7).kreska(-6, -8, -14, -10).kreska(-6, -11, -14, -13).kreska(-6, -14, -14, -16);
  const bomba = (p, nr = 12) => p.kolor(nr).kolo(-10, -11, 10).luk(0, -21, 130, 180, 10, 10);
  function klucz(p, nr) { p.kolor(nr).ramka(-8, -13, -12, -3).ramka(-16, -3, -12, -7).kolo(-10, -20, 7).kolo(-10, -20, 3); }
  function drzwi(p, nr) {
    p.kolor(nr).ramka(-5, -21, -15, -16).luk(-10, -17, 0, 180, 12, 10).kreska(2, -3, 2, -17).kreska(-22, -3, -22, -17).kreska(-18, -3, -18, -24);
    for (const x of [-14, -10, -6]) p.kreska(x, -3, x, -16).kreska(x, -26, x, -21);
    p.kreska(-2, -3, -2, -24).kreska(-22, -3, 2, -3);
  }
  function teleport(p, nr) {
    p.kolor(nr).ramka(3, -5, -23, -2);
    for (const r of [21, 18, 15, 12, 9, 6]) p.luk(-10, -5, 0, 180, 12, r);
  }
  function statek(p) {
    p.kolor(14);
    for (const r of [14, 11, 8, 5, 2]) p.luk(-10, -11, 0, 360, r, 5);
    p.luk(-10, -16, 0, 180, 6, 5).kreska(3, -11, -23, -11);
  }
  const KLUCZE = { 6: 13, 7: 14, 8: 12, 9: 15 }, TELEPORTY = { A: 14, B: 14, C: 11, D: 11, E: 13, F: 13 };

  function wybuch(p, nr) { for (let r = 1; r <= 14; r++) p.kolor(nr).kolo(-10, -15, r); }

  function element(p, ctx, znak) {
    if (znak === 'z') {
      p.kolor(11);
      for (const [a, b] of [[0, -4], [-16, -20], [-12, -8]]) p.ramka(a, -1, b, -29);
      for (const [a, b] of [[-5, -9], [-13, -17], [-21, -25], [-1, -29]]) p.ramka(4, a, -24, b);
    } else if (znak === 'b') p.kolor(2).ramka(3, -2, -23, -28).kreska(-10, -2, -10, -28).kreska(3, -15, -23, -15);
    else if (znak === 't') sruba(p);
    else if (znak === 'o') bomba(p);
    else if (znak === 'k') statek(p);
    else if (znak === 'l') robot(p, 'dol', 14);
    else if (KLUCZE[znak]) klucz(p, KLUCZE[znak]);
    else if ('2345'.includes(znak)) drzwi(p, KLUCZE[Number(znak) + 4]);
    else if (TELEPORTY[znak]) teleport(p, TELEPORTY[znak]);
    else if ('GHIJKLMN'.includes(znak)) p.kolor(2).ramka(4, -1, -24, -29).ramka(1, -1, -21, -29);
    else if (znak === 'p' || znak === 'q') {
      p.kolor(14).ramka(4, -1, -24, -29);
      tekst(ctx, znak === 'p' ? '1000' : '500', OX - (znak === 'p' ? 22 : 19), OY - 18, 14);
    }
  }

  // Kazdy element rysuje sie kreskami tylko raz, a potem jest kopiowany. (OX, OY) to punkt odniesienia pisaka.
  const OX = 26, OY = 31, obrazki = new Map();
  function wstaw(ctx, klucz, { x, y }, narysuj) {
    if (!obrazki.has(klucz)) {
      const c = plotno(33, 33), k = c.getContext('2d');
      narysuj(pisak(k, OX, OY), k);
      obrazki.set(klucz, c);
    }
    ctx.drawImage(obrazki.get(klucz), (x + 1) * POLE - OX, (y + 1) * POLE - OY);
  }
  // --- Dol ekranu ---
  // Cyfra z siedmiu kresek: swieca na jasnozielono, a zgaszone zostaja brazowe.
  const SEGMENTY = { 0: '1110111', 1: '0010010', 2: '1011101', 3: '1011011', 4: '0111010', 5: '1101011', 6: '1101111', 7: '1010010', 8: '1111111', 9: '1111011' };
  const KRESKI = [[36, 415, 48, 416], [34, 417, 35, 429], [49, 417, 50, 429], [36, 430, 48, 431], [34, 432, 35, 444], [49, 432, 50, 444], [36, 445, 48, 446]];
  function cyfra(p, miejsce, c) {
    KRESKI.forEach(([x0, y0, x1, y1], i) => p.kolor(SEGMENTY[c]?.[i] === '1' ? 10 : 6).ramka(x0 + 22 * miejsce, y0, x1 + 22 * miejsce, y1));
  }
  // Liczba bez zer z przodu, ale ostatnia cyfra swieci zawsze.
  function liczba(p, od, ile, wartosc) {
    const cyfry = String(Math.max(0, wartosc)).slice(-ile).padStart(ile, ' ');
    [...cyfry].forEach((c, i) => cyfra(p, od + i, c));
  }

  function panel(ctx, { poziom, punkty, zycia, bomby, sruby, klucze, czas, czasMax, premia }) {
    const p = pisak(ctx, 0, 0);
    for (const [tresc, x] of [['LEVEL', 35], ['LIVES', 293], ['BOMBS', 380], ['SCREW', 470], ['KEYS', 565]]) tekst(ctx, tresc, x, 400, 15);
    if (premia) tekst(ctx, premia, premia === 'BONUS' ? 155 : 137, 400, 14);
    else tekst(ctx, 'SCORE', 155, 400, 15);
    liczba(p, 0, 2, poziom); liczba(p, 3, 7, punkty); liczba(p, 11, 2, zycia); liczba(p, 15, 2, bomby); liczba(p, 19, 2, sruby);
    robot(pisak(ctx, 343, 447), 'dol'); bomba(pisak(ctx, 430, 445)); sruba(pisak(ctx, 520, 445));
    ['6', '7', '8', '9'].forEach((k, i) => {
      if (!klucze.includes(k)) return;
      const x = 548 + i * 20;
      p.kolor(KLUCZE[k]).ramka(x + 4, 429, x, 439).ramka(x - 4, 439, x, 435).kolo(x + 2, 422, 7).kolo(x + 2, 422, 3);
    });
    if (czas === null) return;
    // Jeden piksel to jedna sekunda. Rozowy jest czas, ktory juz uplynal.
    const max = Math.round(czasMax / 1000), zostalo = Math.ceil(czas / 1000);
    tekst(ctx, 'TIME', 590, 448, 15);
    p.kolor(13).pelny(620 - max + 1, 460, Math.max(0, max - zostalo), 19).kolor(15).ramka(620, 459, 620 - max, 479);
  }

  let panelKlucz = '', panelObraz = null;
  function wstawPanel(ctx, stan) { // od nowa tylko wtedy, gdy cos sie zmienilo
    const klucz = JSON.stringify({ ...stan, czas: stan.czas === null ? null : Math.ceil(stan.czas / 1000) });
    if (klucz !== panelKlucz) {
      panelObraz = panelObraz || plotno(W, H);
      panelObraz.getContext('2d').clearRect(0, 0, W, H);
      panel(panelObraz.getContext('2d'), stan);
      panelKlucz = klucz;
    }
    ctx.drawImage(panelObraz, 0, 0);
  }

  // --- Caly ekran ---
  const SPIRALA = Robbo.spirala();
  Robbo.rok1997 = {
    W, H, SPIRALA, tekst,
    tekstSrodek(ctx, tresc, y, nr, skala = 1) { tekst(ctx, tresc, Math.round(W / 2 - ((tresc.length * 6 - 1) * skala) / 2), y, nr, skala); },
    czysc(ctx, x = 0, y = 0, w = W, h = H) { ctx.fillStyle = EGA[0]; ctx.fillRect(x, y, w, h); },
    ramka(ctx, x, y, w, h, nr) { pisak(ctx, x, y).kolor(nr).ramka(0, 0, w - 1, h - 1); },
    // ile: tyle pol jest juz narysowanych. Mury dostaja kolejne kolory po spirali, od brzegu do srodka.
    pola(ctx, pola, ile = SPIRALA.length) {
      let kolorMuru = 0;
      for (const pole of SPIRALA.slice(0, ile)) {
        const znak = pola[pole.y][pole.x];
        if (znak === '1') { const nr = ++kolorMuru % 16; wstaw(ctx, 'mur' + nr, pole, (p) => mur(p, nr)); }
        else if (znak !== ' ') wstaw(ctx, znak, pole, (p, k) => element(p, k, znak));
      }
    },
    robot(ctx, pole, kierunek) { wstaw(ctx, 'robot' + kierunek, pole, (p) => robot(p, kierunek)); },
    bomba(ctx, pole) { wstaw(ctx, 'o', pole, (p) => bomba(p)); },
    wybuch(ctx, pole, nr) { wstaw(ctx, 'wybuch' + nr, pole, (p) => wybuch(p, nr)); },
    panel: wstawPanel,
  };
})();
