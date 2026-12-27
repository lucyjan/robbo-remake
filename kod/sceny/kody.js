// Tajne kody: Alt+1, Alt+2... uruchamia poziom o tym numerze z dowolnego miejsca gry (Alt+0 to poziom 10).
// Na telefonie zastepuje je w pauzie przytrzymane OK i strzalka w bok (zob. dotyk.js).
// Ctrl+cyfra sie nie nadaje, bo przegladarka przelacza tym karty.
// Gra z kodu nie rusza zapisanej gry i nie trafia do rekordow.
(function () {
  'use strict';
  const Robbo = (window.Robbo = window.Robbo || {});
  const { petla, dzwiek, ustawienia } = Robbo;

  addEventListener('keydown', (e) => {
    const cyfra = /^Digit(\d)$/.exec(e.code);
    if (!cyfra || !e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    const nr = (Number(cyfra[1]) || 10) - 1;
    if (e.repeat || !petla.scena || petla.scena.znak || petla.scena.wylaczony || Robbo.stanowisko.zablokowana() || !Robbo.plansze.poziomy[nr]) return;
    uruchom(nr);
  });

  function uruchom(nr) {
    const { trudnosc, zCzasem } = ustawienia;
    dzwiek.graj('punkty');
    petla.idz(() => Robbo.nowaPlansza(new Robbo.Rozgrywka({ plansze: Robbo.plansze, stan: { nr }, trudnosc, zCzasem, zKodu: true, oryginal: Robbo.stanowisko.wersja1997() })));
  }

  Robbo.kody = {
    // Plansza przed ta (lewo) albo po niej (prawo). Zwraca, czy sie udalo.
    sasiedni(k) {
      const o = { lewo: -1, prawo: 1 }[k], { scena } = petla, ile = Robbo.plansze.poziomy.length;
      if (!o || !scena?.rozgrywka || petla.zmieniaScene || Robbo.stanowisko.zablokowana()) return false;
      uruchom((scena.rozgrywka.nr + o + ile) % ile);
      return true;
    },
  };
})();
