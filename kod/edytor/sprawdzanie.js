// Co jest nie tak z plansza: bledy, przez ktore nie da sie zagrac, i uwagi. Do tego szukanie przejscia w tle.
(function () {
  'use strict';
  const Robbo = (window.Robbo = window.Robbo || {});
  const { KOLUMNY, WIERSZE, TELEPORTY, PRZEJSCIA, para, kampanie } = Robbo;
  const KIERUNKI = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  const KLUCZ_DO_DRZWI = { 2: '6', 3: '7', 4: '8', 5: '9' };

  // Pola, do ktorych nie ma drogi nawet po usunieciu wszystkich blokow, krat i drzwi.
  function dostepne({ pomieszczenia }) {
    const gdzie = new Map(); // znak z pary -> [pokoj, x, y]
    let start = null;
    pomieszczenia.forEach((w, p) => w.forEach((wiersz, y) => [...wiersz].forEach((z, x) => {
      if (z === 'r') start = [p, x, y];
      if (PRZEJSCIA.includes(z)) gdzie.set(z, [p, x, y]);
      if (TELEPORTY.includes(z)) gdzie.set(z + p, [p, x, y]);
    })));
    const byly = new Set(), kolejka = start ? [start] : [];
    while (kolejka.length) {
      const [p, x, y] = kolejka.pop(), klucz = `${p},${x},${y}`, znak = pomieszczenia[p][y]?.[x];
      if (znak === undefined || znak === '1' || byly.has(klucz)) continue;
      byly.add(klucz);
      const cel = PRZEJSCIA.includes(znak) ? gdzie.get(para(PRZEJSCIA, znak)) : null;
      if (cel) kolejka.push(cel);
      for (const [dx, dy] of KIERUNKI) {
        const sasiad = pomieszczenia[p][y + dy]?.[x + dx];
        if (sasiad && TELEPORTY.includes(sasiad)) { // wychodzi sie za drugim teleportem, w te sama strone
          byly.add(`${p},${x + dx},${y + dy}`);
          const drugi = gdzie.get(para(TELEPORTY, sasiad) + p);
          if (drugi) kolejka.push([p, drugi[1] + dx, drugi[2] + dy]);
        } else kolejka.push([p, x + dx, y + dy]);
      }
    }
    return byly;
  }

  // Lista problemow planszy: {kod, blad: czy nie da sie zagrac, pola: [{pokoj, x, y}], znak?}
  function problemy(poziom) {
    const lista = Robbo.sprawdzPoziom(poziom).map((b) => ({ ...b, blad: true, pola: [] })), pola = [];
    poziom.pomieszczenia.forEach((w, pokoj) => w.forEach((wiersz, y) => [...wiersz].forEach((znak, x) => { if (znak !== ' ' && znak !== '1') pola.push({ znak, pokoj, x, y }); })));
    const wszystkie = (znaki) => pola.filter((p) => znaki.includes(p.znak));
    for (const p of lista) if (p.znak) p.pola = wszystkie(p.znak).filter((q) => p.pokoj === undefined || q.pokoj === p.pokoj);
    if (!wszystkie('r').length) return lista;

    const droga = dostepne(poziom), odciete = pola.filter(({ znak, pokoj, x, y }) => !TELEPORTY.includes(znak) && !droga.has(`${pokoj},${x},${y}`));
    const wazne = odciete.filter((p) => 'tk'.includes(p.znak)), reszta = odciete.filter((p) => 'olqp6789'.includes(p.znak));
    if (wazne.some((p) => p.znak === 'k')) lista.push({ kod: 'statek-odciety', blad: true, pola: wazne.filter((p) => p.znak === 'k') });
    if (wazne.some((p) => p.znak === 't')) lista.push({ kod: 'sruby-odciete', blad: true, pola: wazne.filter((p) => p.znak === 't') });
    if (reszta.length) lista.push({ kod: 'rzeczy-odciete', pola: reszta });
    for (const [drzwi, klucz] of Object.entries(KLUCZ_DO_DRZWI)) {
      if (wszystkie(drzwi).length && !wszystkie(klucz).length) lista.push({ kod: 'brak-klucza', pola: wszystkie(drzwi) });
    }
    if (wszystkie('z').length && !poziom.bomby && !wszystkie('o').length) lista.push({ kod: 'brak-bomb', pola: wszystkie('z') });
    if (!wszystkie('t').length) lista.push({ kod: 'brak-srub', pola: [] });
    return lista;
  }

  // --- Szukanie przejscia ---
  // Wyniki pamietamy po odcisku planszy: {trasa} albo {trasa: null, wyczerpane}.
  const wyniki = new Map();
  let pracownik = null;
  const stop = () => { pracownik?.terminate(); pracownik = null; };

  // Dziala w osobnym watku, wiec edytor sie nie zacina. gotowe(wynik), a null: tu sie nie da (strona otwarta z dysku).
  function szukajPrzejscia(poziom, sekundy, gotowe) {
    const klucz = kampanie.odciskPoziomu(poziom);
    stop();
    if (wyniki.get(klucz)?.trasa || wyniki.get(klucz)?.wyczerpane) { gotowe(wyniki.get(klucz)); return; }
    try { pracownik = new Worker(document.querySelector('link[rel=prefetch]').href); } catch { gotowe(null); return; } // adres z numerem wersji (wersje.ps1)
    pracownik.onmessage = ({ data }) => { stop(); wyniki.set(klucz, data); gotowe(data); };
    pracownik.onerror = () => { stop(); gotowe(null); };
    pracownik.postMessage({ poziom: JSON.parse(JSON.stringify(poziom)), sekundy });
  }
  const znanePrzejscie = (poziom) => wyniki.get(kampanie.odciskPoziomu(poziom)) || null;

  // Rozsadny limit czasu dla znalezionej trasy: okolo pol sekundy na ruch i zapas na rozejrzenie sie.
  const proponowanyCzas = (trasa) => Math.min(990, Math.ceil((trasa.length * 0.6 + 40) / 10) * 10);

  Robbo.edytor = { ...Robbo.edytor, problemy, szukajPrzejscia, przerwijSzukanie: stop, znanePrzejscie, proponowanyCzas };
})();
