// Wczytywanie i sprawdzanie plansz. Z tego samego sprawdzania skorzysta kiedys edytor.
(function () {
  'use strict';
  const Robbo = (window.Robbo = window.Robbo || {});
  const { KOLUMNY, WIERSZE, TELEPORTY, PRZEJSCIA, para } = Robbo;
  const DOZWOLONE = ' 1zbtorklqp23456789' + TELEPORTY + PRZEJSCIA;

  // Zwraca liste problemow po polsku. Pusta lista oznacza poprawny poziom.
  function sprawdzPoziom(poziom) {
    const bledy = [];
    const pokoje = poziom.pomieszczenia;
    if (!Array.isArray(pokoje) || !pokoje.length) return ['brak pomieszczeń'];

    pokoje.forEach((wiersze, nr) => {
      if (wiersze.length !== WIERSZE) bledy.push(`pomieszczenie ${nr + 1}: ${wiersze.length} wierszy zamiast ${WIERSZE}`);
      wiersze.forEach((w, y) => {
        if (w.length !== KOLUMNY) bledy.push(`pomieszczenie ${nr + 1}, wiersz ${y + 1}: ${w.length} znaków zamiast ${KOLUMNY}`);
        for (const znak of w) if (!DOZWOLONE.includes(znak)) bledy.push(`pomieszczenie ${nr + 1}, wiersz ${y + 1}: nieznany znak "${znak}"`);
      });
    });

    const ile = (znak, tekst) => [...tekst].filter((z) => z === znak).length;
    const calosc = pokoje.flat().join('');
    if (ile('r', calosc) !== 1) bledy.push('musi być dokładnie jeden robot (r)');
    if (ile('k', calosc) !== 1) bledy.push('musi być dokładnie jeden statek (k)');
    for (const znak of PRZEJSCIA) {
      if (ile(znak, calosc) > 1) bledy.push(`przejście ${znak} występuje więcej niż raz`);
      if (ile(znak, calosc) && !ile(para(PRZEJSCIA, znak), calosc)) bledy.push(`przejście ${znak} nie ma pary`);
    }
    pokoje.forEach((wiersze, nr) => {
      const pokoj = wiersze.join('');
      for (const znak of TELEPORTY) {
        if (ile(znak, pokoj) && ile(para(TELEPORTY, znak), pokoj) !== 1) bledy.push(`pomieszczenie ${nr + 1}: teleport ${znak} nie ma pary`);
      }
    });
    for (const t of ['latwy', 'sredni', 'trudny']) if (!(poziom.czas?.[t] > 0)) bledy.push(`brak czasu: ${t}`);
    return bledy;
  }

  function sprawdzPlansze(plansze) {
    if (!Array.isArray(plansze?.poziomy) || !plansze.poziomy.length) return ['plik nie zawiera poziomów'];
    return plansze.poziomy.flatMap((p, i) => sprawdzPoziom(p).map((b) => `Poziom ${i + 1}: ${b}`));
  }

  // Plansze z gry albo z pliku JSON podanego w adresie.
  async function wczytajPlansze(adres) {
    if (!adres) return Robbo.PLANSZE;
    const odpowiedz = await fetch(adres);
    if (!odpowiedz.ok) throw new Error(`Nie ma pliku z planszami: ${adres}`);
    const plansze = await odpowiedz.json();
    const bledy = sprawdzPlansze(plansze);
    if (bledy.length) throw new Error(`Plansze z ${adres} mają błędy:\n${bledy.join('\n')}`);
    return plansze;
  }

  Object.assign(Robbo, { sprawdzPoziom, sprawdzPlansze, wczytajPlansze });
})();
