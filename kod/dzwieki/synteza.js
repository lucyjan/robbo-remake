// Generator dzwiekow w stylu starych ukladow: fala prostokatna, trojkat i szum.
(function () {
  'use strict';
  const Robbo = (window.Robbo = window.Robbo || {});
  const HZ = 22050;
  const nuta = (midi) => 440 * 2 ** ((midi - 69) / 12);

  const FALE = {
    kwadrat: (f) => (f % 1 < 0.5 ? 1 : -1),
    puls: (f) => (f % 1 < 0.25 ? 1 : -1),
    trojkat: (f) => 4 * Math.abs((f % 1) - 0.5) - 1,
  };

  // Czysta fala do muzyki. FALE maja skladowe wyzsze, niz miesci nagranie, i brzmia przez to jak przesterowane.
  // Tu jeden okres powstaje z samych tych skladowych, ktore sie mieszcza, a najwyzsze lagodnie cichna.
  // wypelnienie: jaka czesc okresu fala jest na gorze (0.5 kwadrat, 0.25 puls).
  const PUNKTY = 2048, CICHNIE_OD = 6000; // Hz
  const okresy = new Map();
  function czysta(f, wypelnienie) {
    const klucz = `${f} ${wypelnienie}`;
    if (!okresy.has(klucz)) {
      const okres = new Float32Array(PUNKTY);
      for (let k = 1; k * f < HZ / 2; k++) {
        const wysoko = Math.max(0, (k * f - CICHNIE_OD) / (HZ / 2 - CICHNIE_OD));
        const a = (4 / (Math.PI * k)) * Math.sin(Math.PI * k * wypelnienie) * Math.cos((Math.PI / 2) * wysoko) ** 2;
        for (let i = 0; i < PUNKTY; i++) okres[i] += a * Math.cos(2 * Math.PI * k * (i / PUNKTY - wypelnienie / 2));
      }
      okresy.set(klucz, (faza) => okres[Math.floor((faza % 1) * PUNKTY)]);
    }
    return okresy.get(klucz);
  }

  // Dodaje do bufora dzwiek plynnie przechodzacy od czestotliwosci f0 do f1.
  // fala: nazwa z FALE albo gotowa funkcja, np. z czysta(). 'wiatr' to lagodny szum, w ktorym f0 i f1 mowia, jak jest jasny.
  // laser: wysokosc najpierw spada gwaltownie, a potem coraz wolniej (piu!).
  // miekko: glosnosc plynnie narasta i opada, zamiast startowac od razu.
  function ton(bufor, startS, dlugoscS, { fala = 'kwadrat', f0, f1 = f0, glos = 0.5, wygas = 1, miekko = false, laser = false }) {
    const od = Math.floor(startS * HZ), n = Math.floor(dlugoscS * HZ);
    const wartosc = typeof fala === 'function' ? fala : FALE[fala];
    let faza = 0, szum = 0, wiatr = 0;
    for (let i = 0; i < n && od + i < bufor.length; i++) {
      const p = i / n;
      const przed = Math.floor(faza);
      faza += (laser ? f0 * (f1 / f0) ** Math.sqrt(p) : f0 + (f1 - f0) * p) / HZ;
      if (fala === 'szum' && Math.floor(faza) !== przed) szum = Math.random() * 2 - 1;
      let probka;
      if (fala === 'wiatr') {
        const a = 1 - Math.exp((-2 * Math.PI * (f0 + (f1 - f0) * p)) / HZ);
        wiatr += a * (Math.random() * 2 - 1 - wiatr);
        probka = wiatr * Math.sqrt((2 - a) / a); // filtr sciszal by ciemny szum, wiec to wyrownujemy
      } else probka = fala === 'szum' ? szum : wartosc(faza);
      bufor[od + i] += probka * glos * (miekko ? Math.sin(Math.PI * p) ** 2 : (1 - p) ** wygas * Math.min(1, i / 40));
    }
  }

  // tony: [start w sekundach, dlugosc, opis]
  function efekt(tony) {
    const bufor = new Float32Array(Math.ceil(Math.max(...tony.map((t) => t[0] + t[1])) * HZ));
    for (const [start, dlugosc, opis] of tony) ton(bufor, start, dlugosc, opis);
    return bufor;
  }

  // Utwor: tempo, akordy (po jednym na takt) i melodia [nuta MIDI, dlugosc w szesnastkach], 0 = pauza.
  // perkusja: 0 brak, 1 zwykla, 2 disco ze stopa na kazde uderzenie. szybkosc: 0.5 gra te same nuty dwa razy wolniej.
  function utwor({ tempo, akordy, melodia, perkusja = 1, szybkosc = 1 }) {
    const krok = 60 / tempo / 4 / szybkosc;
    const bufor = new Float32Array(Math.floor(akordy.length * 16 * krok * HZ));
    let s = 0;
    for (const [midi, dl] of melodia) {
      if (midi) ton(bufor, s * krok, dl * krok, { fala: czysta(nuta(midi), 0.25), f0: nuta(midi), glos: 0.2, wygas: 0.7 });
      s += dl;
    }
    akordy.forEach((akord, takt) => {
      for (let i = 0; i < 16; i++) {
        const t = (takt * 16 + i) * krok;
        const f0 = nuta(akord[i % 3] + 12);
        ton(bufor, t, krok, { fala: czysta(f0, 0.5), f0, glos: 0.07 });
        if (i % 2 === 0) ton(bufor, t, krok * 1.8, { fala: 'trojkat', f0: nuta(akord[0] - 12 + (i % 4 ? 12 : 0)), glos: 0.32, wygas: 0.5 });
        if (!perkusja) continue;
        if (i % (perkusja === 2 ? 4 : 8) === 0) ton(bufor, t, 0.12, { fala: 'trojkat', f0: 150, f1: 40, glos: 0.45 });
        if (i % 8 === 4) ton(bufor, t, 0.12, { fala: 'szum', f0: 9000, glos: 0.18, wygas: 2 });
        if (i % 4 === 2) ton(bufor, t, 0.03, { fala: 'szum', f0: 11000, glos: 0.08, wygas: 2 });
      }
    });
    return bufor;
  }

  Robbo.synteza = { HZ, efekt, utwor };
})();
