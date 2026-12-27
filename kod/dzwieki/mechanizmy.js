// Dzwieki urzadzen: klikniecia, szurniecia i silniczek. Sposob z ksiazki "Designing Sound" (Andy Farnell):
// krotkie, waskie pasma szumu, ktore na koniec odbijaja sie w obudowie (pudlo).
// Kazda funkcja dopisuje swoj dzwiek do bufora b. s: poczatek w sekundach, f: czestotliwosc w Hz.
(function () {
  'use strict';
  const Robbo = (window.Robbo = window.Robbo || {});
  const { HZ } = Robbo.synteza;
  const TAU = 2 * Math.PI;
  const szum = () => Math.random() * 2 - 1;

  // Filtr przepuszczajacy okolice f. Im wieksze q, tym wezej.
  function pasmo(f, q) {
    const w = (TAU * Math.min(f, HZ * 0.45)) / HZ, alfa = Math.sin(w) / (2 * q), a0 = 1 + alfa;
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    return (x) => {
      const y = (alfa * (x - x2) + 2 * Math.cos(w) * y1 - (1 - alfa) * y2) / a0;
      [x2, x1, y2, y1] = [x1, x, y1, y];
      return y;
    };
  }

  // obwiednia(p): glosnosc w trakcie dzwieku, p od 0 do 1.
  function szur(b, s, dlugosc, f, q, glos, obwiednia) {
    const filtr = pasmo(f, q), od = Math.floor(s * HZ), n = Math.floor(dlugosc * HZ);
    for (let i = 0; i < n && od + i < b.length; i++) b[od + i] += filtr(szum()) * Math.sqrt(q) * glos * obwiednia(i / n);
  }

  function klik(b, s, ms, f, glos, q = 8) { szur(b, s, ms / 1000, f, q, glos, (p) => Math.min(1, p * 20) * (1 - p) ** 2); }

  // Dzwiek wraca co ms milisekund, za kazdym razem cichszy (powrot) i zabarwiony na f.
  function pudlo(b, f, ms, powrot, ile) {
    const filtr = pasmo(f, 3), d = Math.floor((ms / 1000) * HZ), petla = new Float32Array(b.length);
    for (let i = 0; i < b.length; i++) petla[i] = filtr(b[i] + (i >= d ? petla[i - d] * powrot : 0));
    for (let i = 0; i < b.length; i++) b[i] += petla[i] * ile;
  }

  // Szczotki terkocza (terkot: ile razy na sekunde), zebatki piszcza, a predkosc rosnie na poczatku i opada na koncu.
  function silnik(b, s, dlugosc, { obroty, terkot, pisk, szczotki, jasnosc, buczenie }) {
    const [filtr, drugi] = [pasmo(jasnosc, 1), pasmo(jasnosc, 1)], od = Math.floor(s * HZ), n = Math.floor(dlugosc * HZ);
    let faza = 0, takt = 0;
    for (let i = 0; i < n && od + i < b.length; i++) {
      const t = i / HZ, v = Math.min(1, Math.sqrt(t / 0.09), Math.sqrt((dlugosc - t) / 0.07));
      faza += (TAU * obroty * v * (1 + 0.012 * Math.sin(TAU * 7 * t))) / HZ;
      takt += (Math.PI * terkot * v) / HZ;
      b[od + i] += v * (drugi(filtr(szum())) * szczotki * (0.12 + 0.88 * Math.cos(takt) ** 4) + Math.sin(faza) * buczenie + (Math.sin(faza * 9) + 0.5 * Math.sin(faza * 18.1)) * pisk);
    }
  }

  // Tworzy bufor, wypelnia go i wyrownuje glosnosc do podanego szczytu.
  function mechanizm(sekundy, szczyt, wypelnij) {
    const b = new Float32Array(Math.ceil(sekundy * HZ));
    wypelnij(b);
    const max = b.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
    return b.map((v) => (v * szczyt) / max);
  }

  Robbo.mechanizmy = { szur, klik, pudlo, silnik, mechanizm };
})();
