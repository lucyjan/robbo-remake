// Szuka przejscia poziomu, zeby sprawdzic, czy plansza jest w ogole do ukonczenia.
// Dziala w osobnym watku (Worker). Wynik to trasa: l p g d = ruchy, B + kierunek = bomba, W = czekanie na wybuch.
// Znaleziona trasa jest zawsze sprawdzana w testach na prawdziwych zasadach z kod/zasady/gra.js.
'use strict';
self.window = self;
importScripts('../kod/zasady/gra.js' + self.location.search);
const { TELEPORTY, PRZEJSCIA, para } = Robbo;

// Plansza jako jedna tablica z obwodka z muru, zeby nie sprawdzac granic.
const SZER = 23, POKOJ = 23 * 15;
const RUCHY = [['l', -1], ['p', 1], ['g', -SZER], ['d', SZER]];
const OKOLICA = [-SZER - 1, -SZER, -SZER + 1, -1, 0, 1, SZER - 1, SZER, SZER + 1];
const KLUCZ = { 2: '6', 3: '7', 4: '8', 5: '9' };
const NAJDLUZSZA_UCIECZKA = 15; // pol w czasie palenia sie lontu, z zapasem

function wczytaj(poziom) {
  const pola = [];
  poziom.pomieszczenia.forEach((wiersze) => {
    pola.push(...Array(SZER).fill('1'));
    wiersze.forEach((w) => pola.push('1', ...w, '1'));
    pola.push(...Array(SZER).fill('1'));
  });
  const robot = pola.indexOf('r');
  pola[robot] = ' ';
  return { pola, robot, klucze: '', bomby: poziom.bomby, trasa: '', poprzedni: null };
}

// Pola dostepne pieszo: Map pole -> [skad, ruch].
function zasieg(pola, start, zakazane = -1) {
  const skad = new Map([[start, null]]);
  for (const c of skad.keys()) {
    for (const [z, d] of RUCHY) if (pola[c + d] === ' ' && c + d !== zakazane && !skad.has(c + d)) skad.set(c + d, [c, z]);
  }
  return skad;
}
function dojscie(skad, cel) {
  let trasa = '';
  for (let k = skad.get(cel); k; k = skad.get(k[0])) trasa = k[1] + trasa;
  return trasa;
}

// Zbiera wszystko, do czego da sie dojsc bez pchania. Zwraca true, gdy robot dotarl do statku.
function pozbieraj(s) {
  for (;;) {
    const skad = zasieg(s.pola, s.robot);
    let znalezione = false;
    szukaj: for (const c of skad.keys()) for (const [z, d] of RUCHY) {
      const co = s.pola[c + d];
      if (co === 'k' && !s.pola.includes('t')) { s.trasa += dojscie(skad, c) + z; return true; }
      if (!('topql6789'.includes(co) || (KLUCZ[co] && s.klucze.includes(KLUCZ[co])))) continue;
      s.trasa += dojscie(skad, c) + z;
      if (co === 'o') s.bomby++;
      if ('6789'.includes(co)) s.klucze += co;
      s.pola[c + d] = ' ';
      s.robot = c + d;
      znalezione = true;
      break szukaj;
    }
    if (!znalezione) { s.skad = skad; return false; }
  }
}

function* nastepne(s, bezPchania) {
  const nowy = (trasa, robot, zmiana, bomby = s.bomby) => {
    const pola = s.pola.slice();
    zmiana?.(pola);
    return { pola, robot, klucze: s.klucze, bomby, trasa, poprzedni: s };
  };
  const wejscie = (pola, n, d) => { // co sie stanie po wejsciu na pole n w kierunku d
    if (pola[n] === ' ' || 'topql6789'.includes(pola[n]) || PRZEJSCIA.includes(pola[n])) return () => {};
    if (KLUCZ[pola[n]] && s.klucze.includes(KLUCZ[pola[n]])) return () => {};
    if (pola[n] === 'b' && pola[n + d] === ' ') return (p) => { p[n] = ' '; p[n + d] = 'b'; };
    return null;
  };
  const bombowe = new Set();
  for (const c of s.skad.keys()) for (const [z, d] of RUCHY) {
    const n = c + d, co = s.pola[n];
    if (co === 'b') {
      if (bezPchania) continue;
      const zmiana = wejscie(s.pola, n, d);
      if (zmiana) yield nowy(dojscie(s.skad, c) + z, n, zmiana);
    } else if (PRZEJSCIA.includes(co)) {
      const cel = s.pola.indexOf(para(PRZEJSCIA, co));
      if (cel >= 0) yield nowy(dojscie(s.skad, c) + z, cel);
    } else if (TELEPORTY.includes(co)) {
      const pokoj = Math.floor(n / POKOJ) * POKOJ;
      const drugi = s.pola.indexOf(para(TELEPORTY, co), pokoj);
      if (drugi < 0 || drugi >= pokoj + POKOJ) continue;
      let cel = drugi + d;
      if (s.pola[cel] === 'k' && !s.pola.includes('t')) { yield { ...nowy(dojscie(s.skad, c) + z, cel), wygrana: true }; continue; }
      const zmiana = wejscie(s.pola, cel, d);
      if (!zmiana) continue;
      if (PRZEJSCIA.includes(s.pola[cel])) { // zaraz za teleportem stoi przejscie do innego pokoju
        cel = s.pola.indexOf(para(PRZEJSCIA, s.pola[cel]));
        if (cel >= 0) yield nowy(dojscie(s.skad, c) + z, cel);
        continue;
      }
      // Rzeczy na polu wyjscia zostaja jeszcze na planszy, wiec zbieramy je od razu.
      const zebrane = s.pola[cel];
      const nast = nowy(dojscie(s.skad, c) + z, cel, (p) => { zmiana(p); if (zebrane !== 'b') p[cel] = ' '; });
      if (zebrane === 'o') nast.bomby++;
      if ('6789'.includes(zebrane)) nast.klucze += zebrane;
      yield nast;
    } else if (co === ' ' && s.bomby > 0 && !bombowe.has(n)) {
      bombowe.add(n);
      const cele = OKOLICA.map((o) => n + o).filter((i) => 'zbo'.includes(s.pola[i]));
      if (!cele.length) continue;
      const ucieczka = zasieg(s.pola, c, n);
      const obok = new Set(OKOLICA.map((o) => n + o));
      for (const cel of ucieczka.keys()) {
        if (obok.has(cel)) continue;
        const droga = dojscie(ucieczka, cel);
        if (droga.length <= NAJDLUZSZA_UCIECZKA) yield nowy(dojscie(s.skad, c) + 'B' + z + droga + 'W', cel, (p) => { for (const i of cele) p[i] = ' '; }, s.bomby - 1);
        break;
      }
    }
  }
}

// Ile przeszkod trzeba by usunac po drodze do kazdego pola: blok 1, krata 2, drzwi bez klucza 3.
function przeszkody(pola, start) {
  const koszt = new Int16Array(pola.length).fill(999);
  const kubelki = [[start]];
  koszt[start] = 0;
  const wejdz = (i, k) => {
    const co = pola[i];
    if (co === '1') return;
    if (co === 'b') k += 1;
    else if (co === 'z') k += 2;
    else if (co in KLUCZ) k += 3;
    if (k < koszt[i]) { koszt[i] = k; (kubelki[k] ??= []).push(i); }
  };
  for (let k = 0; k < kubelki.length; k++) {
    for (const c of kubelki[k] || []) {
      if (koszt[c] !== k) continue;
      for (const [, d] of RUCHY) {
        const n = c + d, co = pola[n];
        if (PRZEJSCIA.includes(co)) {
          const cel = pola.indexOf(para(PRZEJSCIA, co));
          if (cel >= 0 && k < koszt[cel]) { koszt[cel] = k; kubelki[k].push(cel); }
        } else if (TELEPORTY.includes(co)) {
          const pokoj = Math.floor(n / POKOJ) * POKOJ, cel = pola.indexOf(para(TELEPORTY, co), pokoj);
          if (cel >= 0 && cel < pokoj + POKOJ && !TELEPORTY.includes(pola[cel + d])) wejdz(cel + d, k);
        } else wejdz(n, k);
      }
    }
  }
  return koszt;
}

// Im mniej, tym blizej celu. Bomby sa cenne, bo jest ich malo.
function ocena(s, wagi) {
  const koszt = przeszkody(s.pola, s.robot);
  let suma = 0;
  s.pola.forEach((z, i) => {
    const daleko = Math.min(koszt[i], 20) * wagi.przeszkoda;
    if (z === 't') suma += 12 + daleko;
    else if (z === 'k') suma += daleko;
    else if ('6789'.includes(z)) suma += 9 + daleko / 2;
    else if (z === 'o') suma += wagi.bomba;
    else if (z in KLUCZ) suma += 2;
  });
  return suma - s.bomby * wagi.bomba * 1.3 - Math.log2(s.skad.size) * wagi.miejsce + s.glebokosc * wagi.glebokosc + Math.random() * wagi.los;
}
class Kopiec {
  constructor() { this.t = []; }
  dodaj(waga, s) {
    const t = this.t;
    let i = t.push([waga, s]) - 1;
    while (i && t[(i - 1) >> 1][0] > t[i][0]) { const r = (i - 1) >> 1; [t[i], t[r]] = [t[r], t[i]]; i = r; }
  }
  zdejmij() {
    const t = this.t, [szczyt] = t, ostatni = t.pop();
    if (t.length) {
      t[0] = ostatni;
      for (let i = 0; ;) {
        let m = i;
        for (const d of [2 * i + 1, 2 * i + 2]) if (d < t.length && t[d][0] < t[m][0]) m = d;
        if (m === i) break;
        [t[i], t[m]] = [t[m], t[i]];
        i = m;
      }
    }
    return szczyt[1];
  }
}

// Czekajacy stan trzyma tylko krotki tekst, inaczej tysiace stanow zapychaja pamiec.
function odchudz(s) {
  s.tekst = s.pola.join('');
  s.pola = s.skad = null;
}

function szukaj(poziom, wagi, koniec, limit) {
  const pelna = (s) => { let t = ''; for (; s; s = s.poprzedni) t = s.trasa + t; return t; };
  const start = wczytaj(poziom);
  start.glebokosc = 0;
  if (pozbieraj(start)) return { trasa: pelna(start), stany: 1 };
  // Z bombami mozna wiecej, niz tu przewidziano (np. uciec teleportem), wiec wtedy brak drogi niczego nie dowodzi.
  const bylo = new Set(), kopiec = new Kopiec(), bomby = start.bomby > 0 || start.pola.includes('o');
  let najmniej = 999, zostaly = [];
  odchudz(start);
  kopiec.dodaj(0, start);
  while (kopiec.t.length && Date.now() < koniec && bylo.size < limit) {
    const s = kopiec.zdejmij();
    s.pola = [...s.tekst];
    s.skad = zasieg(s.pola, s.robot);
    for (const n of nastepne(s, wagi.bezPchania)) {
      n.glebokosc = n.poprzedni.glebokosc + 1;
      if (n.wygrana || pozbieraj(n)) return { trasa: pelna(n), stany: bylo.size };
      const podpis = n.pola.join('') + n.bomby + ',' + Math.min(...n.skad.keys());
      if (bylo.has(podpis)) continue;
      bylo.add(podpis);
      const sruby = n.pola.flatMap((z, i) => (z === 't' ? [i] : []));
      if (sruby.length < najmniej) [najmniej, zostaly] = [sruby.length, sruby];
      const waga = ocena(n, wagi);
      odchudz(n);
      kopiec.dodaj(waga, n);
    }
    odchudz(s);
  }
  // Ktorych srub nie udalo sie zebrac w najlepszej probie.
  const miejsca = zostaly.map((i) => ({ pokoj: Math.floor(i / POKOJ), x: (i % SZER) - 1, y: Math.floor((i % POKOJ) / SZER) - 1 }));
  return { trasa: null, stany: bylo.size, najmniej, zostaly: miejsca, wyczerpane: !kopiec.t.length && !wagi.bezPchania && !bomby };
}

onmessage = ({ data: { poziom, sekundy = 60 } }) => {
  const koniec = Date.now() + sekundy * 1000;
  let wynik, proby = 0;
  do {
    const r = Math.random;
    const wagi = { bomba: 2 + r() * 14, przeszkoda: r() < 0.3 ? 0 : 1 + r() * 7, bezPchania: r() < 0.25, miejsce: r() * 3, glebokosc: r() ** 2 * 2, los: 1 + r() * 6 };
    const nowy = szukaj(poziom, wagi, koniec, 20000 + r() ** 2 * 130000);
    proby++;
    if (!wynik || nowy.trasa || nowy.wyczerpane || nowy.najmniej < wynik.najmniej) wynik = nowy;
  } while (!wynik.trasa && !wynik.wyczerpane && Date.now() < koniec);
  postMessage({ ...wynik, proby });
};
