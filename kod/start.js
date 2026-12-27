// Start gry. Adres wybiera fragment, np. ?scena=menu albo ?poziom=4&trudnosc=latwy (lista: fragmenty.html).
(async function () {
  'use strict';
  const { petla, ekran, ustawienia } = Robbo;
  const adres = new URLSearchParams(location.search);

  const SCENY = {
    start: () => new Robbo.EkranStartowy(),
    intro: () => new Robbo.Intro(adres.get('logo')),
    autor: () => new Robbo.Autor(),
    tytul: () => new Robbo.Tytul(),
    menu: () => new Robbo.Menu(),
    kampanie: () => new Robbo.WyborKampanii(),
    wlasne: () => new Robbo.WlasnePlansze(),
    opcje: () => new Robbo.Opcje(),
    pomoc: () => new Robbo.Pomoc(() => petla.idz(SCENY.menu)),
    rekordy: () => new Robbo.Rekordy(),
    wpis: () => new Robbo.Rekordy({ punkty: 6500, poziom: 5 }),
    zwyciestwo: () => new Robbo.Zwyciestwo(43210, { punkty: 43210, poziom: 8 }),
    wybuch: () => new Robbo.Wybuch(),
    odlot: () => new Robbo.Odlot(),
    galeria: () => new Robbo.Galeria(),
    intro97: () => new Robbo.Intro97(),
    tytul97: () => new Robbo.Tytul97(),
    menu97: () => new Robbo.Menu97(),
    opcje97: () => new Robbo.Opcje97(),
    rekordy97: () => new Robbo.Rekordy97(),
    wpis97: () => new Robbo.Wpis97(4, { punkty: 6500, poziom: 5 }),
  };

  // Plansze z linku (#k=...). Zly link daje pusty obiekt.
  const zLinku = async () => { try { return await Robbo.wymiana.zLinku(location.hash); } catch { return {}; } };
  addEventListener('hashchange', () => { if (Robbo.wymiana.jestLinkiem(location.hash)) location.reload(); }); // link wklejony w otwarta gre
  // Ramka w edytorze: plansza jest w adresie, a wynik proby idzie do edytora.
  const doEdytora = (co) => parent.postMessage({ robbo: 'proba', ...co }, '*');

  try {
    const link = Robbo.wymiana.jestLinkiem(location.hash) ? await zLinku() : null, proba = adres.has('proba');
    if (link && !proba) history.replaceState(null, '', location.pathname + location.search); // po odswiezeniu nie pyta drugi raz
    Robbo.plansze = proba && link?.kampania ? link.kampania
      : adres.has('plansze') ? await Robbo.wczytajPlansze(adres.get('plansze'))
        : Robbo.kampanie.zSzufladki(adres.has('kampania') ? '-' + adres.get('kampania') : adres.has('poziom') ? '' : Robbo.pamiec.ostatnia()) || Robbo.PLANSZE; // np. ?kampania=30&poziom=1
    if (!proba) Robbo.pamiec.posprzataj();
    ekran.crt(ustawienia.crt);
    if (adres.has('jajka')) { Robbo.jajka.proba(Number(adres.get('jajka'))); ustawienia.monitor = true; } // proby ostatniego sekretu, np. ?jajka=1
    Robbo.stanowisko.odswiez();
    if (adres.get('rok') === '1997') Robbo.stanowisko.wlozDyskietke(); // wersja z 1997 roku, np. ?poziom=3&rok=1997
    if (adres.has('wygaszacz')) Robbo.wygaszacz.poMs = Number(adres.get('wygaszacz')) * 1000; // np. ?wygaszacz=3 (sekundy)
    if (adres.has('rozped')) Robbo.klawiatura.rozpedMs = Number(adres.get('rozped')); // proby sterowania, np. ?rozped=220 (0: bez rozpedu)
    if (proba) Robbo.plansze = { ...Robbo.plansze, pierwszy: Number(adres.get('numer')) || 1 }; // numer taki jak w edytorze
    const nr = Number(adres.get('poziom')) - 1;
    if (link && !proba) petla.ruszaj(() => new Robbo.Otrzymane(link));
    else if (Robbo.plansze.poziomy[nr]) {
      // Pojedynczy poziom do prob: zycia nie ubywaja, a po ukonczeniu zaczyna sie od nowa.
      petla.ruszaj(() => Robbo.nowaPlansza(new Robbo.Rozgrywka({
        plansze: Robbo.plansze, stan: { nr }, proba: true, edytor: proba ? doEdytora : null, oryginal: Robbo.stanowisko.wersja1997(),
        trudnosc: adres.get('trudnosc') || ustawienia.trudnosc,
        zCzasem: adres.has('bezczasu') ? false : ustawienia.zCzasem,
      })));
    } else {
      petla.ruszaj(SCENY[adres.get('scena')] || SCENY.start);
    }
  } catch (blad) {
    const p = document.getElementById('blad');
    p.textContent = blad.message;
    p.hidden = false;
    throw blad;
  }
})();
