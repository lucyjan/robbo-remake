// Sprawdzanie i wczytywanie plansz. Z tego samego korzystaja gra, linki z planszami i edytor.
//
// Kampania: {id?, nazwa, autor, zycia, pierwszy?, poziomy}. pierwszy: numer pierwszej planszy, domyslnie 1.
// Poziom: {nazwa?, muzyka?, motyw?, czas, bomby, premia, pomieszczenia}. Znaki pol sa opisane w dane/plansze.js.
//   czas: sekundy, {latwy, sredni, trudny} albo null (bez limitu); motyw: kolor murow 0-3
(function () {
  'use strict';
  const Robbo = (window.Robbo = window.Robbo || {});
  const { KOLUMNY, WIERSZE, TELEPORTY, PRZEJSCIA, para } = Robbo;
  const DOZWOLONE = ' 1zbtorklqp23456789' + TELEPORTY + PRZEJSCIA;
  const TRUDNOSCI = ['latwy', 'sredni', 'trudny'];
  // Muzyka do wyboru na planszy, nazwy z Robbo.UTWORY.
  const MUZYKA = ['gra', 'srubka', 'obchod', 'teleport', 'magazyn', 'neon', 'sekundy', 'dom', 'zakret', 'pokoje', 'klucz', 'lont', 'labirynt', 'nocna', 'szyb', 'orbita'];
  // Granice dla plansz z zewnatrz.
  const NAJWIECEJ = { poziomow: 50, pomieszczen: 8, nazwa: 22, autor: 18, zyc: 9, bomb: 20, premii: 5000, sekund: 999 };

  const ile = (znak, tekst) => tekst.split(znak).length - 1;

  // Zwraca liste problemow: {kod, pokoj?, znak?}. Pusta lista oznacza poprawny poziom. Slowa do kodow ma edytor.
  function sprawdzPoziom(poziom) {
    const pokoje = poziom?.pomieszczenia;
    if (!Array.isArray(pokoje) || !pokoje.length) return [{ kod: 'brak-pomieszczen' }];
    if (pokoje.length > NAJWIECEJ.pomieszczen) return [{ kod: 'za-duzo-pomieszczen' }];
    const zlyRozmiar = pokoje.findIndex((p) => !Array.isArray(p) || p.length !== WIERSZE || p.some((w) => typeof w !== 'string' || w.length !== KOLUMNY));
    if (zlyRozmiar >= 0) return [{ kod: 'zly-rozmiar', pokoj: zlyRozmiar }];

    const bledy = [], calosc = pokoje.flat().join('');
    for (const znak of new Set(calosc)) if (!DOZWOLONE.includes(znak)) bledy.push({ kod: 'nieznany-znak', znak });
    if (ile('r', calosc) !== 1) bledy.push({ kod: 'robot' });
    if (ile('k', calosc) !== 1) bledy.push({ kod: 'statek' });
    for (const znak of PRZEJSCIA) {
      if (ile(znak, calosc) > 1) bledy.push({ kod: 'dwa-przejscia', znak });
      if (ile(znak, calosc) && !ile(para(PRZEJSCIA, znak), calosc)) bledy.push({ kod: 'przejscie-bez-pary', znak, pokoj: pokoje.findIndex((p) => ile(znak, p.join(''))) });
    }
    pokoje.forEach((wiersze, pokoj) => {
      const pola = wiersze.join('');
      for (const znak of TELEPORTY) if (ile(znak, pola) && ile(para(TELEPORTY, znak), pola) !== 1) bledy.push({ kod: 'teleport-bez-pary', znak, pokoj });
    });
    const { czas } = poziom, dobry = (v) => Number.isFinite(v) && v > 0;
    if (czas !== null && !dobry(czas) && !(czas && TRUDNOSCI.every((t) => dobry(czas[t])))) bledy.push({ kod: 'czas' });
    return bledy;
  }

  // To samo dla calej kampanii, z numerem poziomu (nr, od 0) przy kazdym problemie.
  function sprawdzPlansze(plansze) {
    if (!Array.isArray(plansze?.poziomy) || !plansze.poziomy.length) return [{ kod: 'brak-poziomow' }];
    if (plansze.poziomy.length > NAJWIECEJ.poziomow) return [{ kod: 'za-duzo-poziomow' }];
    return plansze.poziomy.flatMap((p, nr) => sprawdzPoziom(p).map((b) => ({ nr, ...b })));
  }

  // Kampania od kogos innego: przepisuje tylko znane pola, w dozwolonych granicach. Uklad plansz sprawdza potem sprawdzPlansze.
  function oczysc(dane) {
    const napis = (t, dlugosc) => (typeof t === 'string' ? Robbo.doCzcionki(t.slice(0, 200).toUpperCase()).trim().slice(0, dlugosc) : '');
    const liczba = (v, od, doIlu, domyslnie) => (Number.isFinite(v) ? Math.max(od, Math.min(doIlu, Math.round(v))) : domyslnie);
    const sekundy = (v) => liczba(v, 1, NAJWIECEJ.sekund, 0);
    const czas = (c) => (c === null || typeof c !== 'object' ? (c === null ? null : sekundy(c)) : Object.fromEntries(TRUDNOSCI.map((t) => [t, sekundy(c[t])])));
    const poziomy = Array.isArray(dane?.poziomy) ? dane.poziomy.slice(0, NAJWIECEJ.poziomow + 1) : [];
    return {
      nazwa: napis(dane?.nazwa, NAJWIECEJ.nazwa) || 'NO NAME',
      autor: napis(dane?.autor, NAJWIECEJ.autor),
      zycia: liczba(dane?.zycia, 1, NAJWIECEJ.zyc, 2),
      poziomy: poziomy.map((p) => ({
        nazwa: napis(p?.nazwa, NAJWIECEJ.nazwa),
        muzyka: MUZYKA.includes(p?.muzyka) ? p.muzyka : MUZYKA[0],
        motyw: liczba(p?.motyw, 0, 3, 0),
        czas: czas(p?.czas),
        bomby: liczba(p?.bomby, 0, NAJWIECEJ.bomb, 0),
        premia: liczba(p?.premia, 0, NAJWIECEJ.premii, 0),
        pomieszczenia: p?.pomieszczenia,
      })),
    };
  }

  // Plansze z gry albo z pliku JSON podanego w adresie.
  async function wczytajPlansze(adres) {
    if (!adres) return Robbo.PLANSZE;
    const odpowiedz = await fetch(adres);
    if (!odpowiedz.ok) throw new Error(`Nie ma pliku z planszami: ${adres}`);
    const plansze = oczysc(await odpowiedz.json()), bledy = sprawdzPlansze(plansze);
    if (bledy.length) throw new Error(`Plansze z ${adres} mają błędy:\n${bledy.map((b) => JSON.stringify(b)).join('\n')}`);
    return plansze;
  }

  Object.assign(Robbo, { sprawdzPoziom, sprawdzPlansze, oczysc, wczytajPlansze, GRANICE: NAJWIECEJ, MUZYKA_PLANSZ: MUZYKA });
})();
