// Tajny kod: Alt+strzalka w lewo albo w prawo przechodzi do poprzedniej albo nastepnej planszy, w kazdej kampanii.
// Poza gra zaczyna od pierwszej (w prawo) albo ostatniej (w lewo) planszy ostatnio wybranej kampanii.
// Na telefonie zastepuje go w pauzie przytrzymane OK i strzalka w bok (zob. dotyk.js).
// Gra z kodu nie rusza zapisanej gry i nie trafia do rekordow.
(function () {
  'use strict';
  const Robbo = (window.Robbo = window.Robbo || {});
  const { petla, dzwiek, ustawienia } = Robbo;

  // Plansze, w ktore sie teraz gra, a poza gra te z ostatnio wybranej kampanii. Z dyskietki sa zawsze te z 1997 roku.
  const teraz = () => (Robbo.stanowisko.wersja1997() ? Robbo.PLANSZE : Robbo.plansze);

  addEventListener('keydown', (e) => {
    const k = { ArrowLeft: 'lewo', ArrowRight: 'prawo' }[e.code];
    if (!k || !e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault(); // zawsze, bo w przegladarce to Wstecz i Dalej
    if (!e.repeat) Robbo.kody.sasiedni(k);
  });

  function uruchom(nr) {
    const { trudnosc, zCzasem } = ustawienia;
    dzwiek.graj('punkty');
    petla.idz(() => Robbo.nowaPlansza(new Robbo.Rozgrywka({ plansze: teraz(), stan: { nr }, trudnosc, zCzasem, zKodu: true, oryginal: Robbo.stanowisko.wersja1997() })));
  }

  Robbo.kody = {
    // Plansza przed ta (lewo) albo po niej (prawo). Zwraca, czy sie udalo.
    sasiedni(k) {
      const o = { lewo: -1, prawo: 1 }[k], { scena } = petla, ile = teraz().poziomy.length;
      if (!o || !scena || scena.znak || scena.wylaczony || scena.rozgrywka?.edytor || petla.zmieniaScene || Robbo.stanowisko.zablokowana()) return false;
      const nr = scena.rozgrywka?.nr ?? (o > 0 ? -1 : ile);
      uruchom((nr + o + ile) % ile);
      return true;
    },
  };
})();
