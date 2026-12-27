// Kampanie wbudowane i te od graczy. Kazda ma w pamieci wlasna szufladke na zapis gry i rekordy.
(function () {
  'use strict';
  const Robbo = (window.Robbo = window.Robbo || {});

  Robbo.KAMPANIE = [Robbo.PLANSZE, Robbo.PLANSZE_30].filter(Boolean);

  // Skrot ukladu plansz. Zmieniona plansza to inna kampania, wiec wyniki ze starej wersji sie z nia nie mieszaja.
  function odcisk(dane) {
    const tekst = JSON.stringify(dane);
    let a = 0xdeadbeef, b = 0x41c6ce57;
    for (let i = 0; i < tekst.length; i++) {
      const z = tekst.charCodeAt(i);
      a = Math.imul(a ^ z, 2654435761);
      b = Math.imul(b ^ z, 1597334677);
    }
    a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
    b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
    return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
  }
  const zasady = ({ czas, bomby, premia, pomieszczenia }) => [czas, bomby, premia, pomieszczenia]; // nazwa, muzyka i kolor nie zmieniaja gry
  const odciskPoziomu = (poziom) => odcisk(zasady(poziom));

  // Koncowka klucza w pamieci (pamiec.js): '' to plansze z 1997 roku, tak jak zawsze.
  const szufladka = (kampania) => kampania.id ?? '-w' + odcisk([kampania.zycia, kampania.poziomy.map(zasady)]);

  // Wszystkie, w ktore mozna teraz zagrac: wbudowane i zapisane na tym urzadzeniu.
  const wszystkie = () => [...Robbo.KAMPANIE, ...Robbo.pamiec.wlasne().map((w) => w.kampania).filter((k) => !Robbo.sprawdzPlansze(k).length)];
  const zSzufladki = (nazwa) => wszystkie().find((k) => szufladka(k) === nazwa);

  // Dopisuje cudza kampanie do listy na tym urzadzeniu. Ta sama druga kopia nie powstaje.
  // Zwraca miejsce na liscie albo -1, gdy nie udalo sie zapisac.
  function dodaj({ kampania, wyzwanie = null }) {
    const { pamiec } = Robbo, lista = pamiec.wlasne(), taka = lista.findIndex((w) => !w.moja && szufladka(w.kampania) === szufladka(kampania));
    if (taka >= 0) {
      if (wyzwanie) { lista[taka].wyzwanie = wyzwanie; pamiec.zapiszWlasne(lista); }
      return taka;
    }
    lista.unshift({ id: noweId(), moja: false, kampania, przejscia: [], wyzwanie, zmiana: Date.now() });
    return pamiec.zapiszWlasne(lista) ? 0 : -1;
  }
  const noweId = () => Date.now().toString(36) + Math.floor(Math.random() * 46656).toString(36);
  // Znaczek ze statkiem: autor sam przeszedl wszystkie plansze.
  const przeszedl = ({ kampania, przejscia = [] }) => kampania.poziomy.every((p) => przejscia.includes(odciskPoziomu(p)));

  Robbo.kampanie = { odciskPoziomu, szufladka, wszystkie, zSzufladki, dodaj, noweId, przeszedl };
})();
