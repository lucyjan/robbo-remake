// Pelny ekran, wspolny dla gry i edytora.
// Przegladarka wylacza go przy kazdej zmianie strony. Dlatego na pelnym ekranie nastepna strona otwiera sie w ramce na wierzchu,
// a ta pod spodem zasypia. Potem wszystko zmienia sie juz w tej ramce, wiec pelny ekran zostaje.
(function () {
  'use strict';
  const Robbo = (window.Robbo = window.Robbo || {});

  // Najwyzsza ze stron gry: to ona zajmuje ekran. Obca strona i tester widokow (narzedzia/widok.js) sie nie licza.
  function najwyzsza() {
    let w = window;
    try { while (w.parent !== w && w.parent.Robbo?.pelnyEkran) w = w.parent; } catch { /* strona z innego adresu albo z dysku */ }
    return w;
  }
  const okno = najwyzsza(), strona = okno.document;
  const jakAplikacja = matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches || navigator.standalone; // dodana do ekranu poczatkowego

  function otworzNaWierzchu(adres) {
    Robbo.petla?.uspij();
    Robbo.dzwiek?.muzyka(null);
    Robbo.dzwiek?.wstrzymaj(true);
    history.pushState(null, '', adres);
    addEventListener('popstate', () => location.reload()); // Wstecz wraca do poprzedniej strony
    const ramka = document.createElement('iframe');
    ramka.allow = 'autoplay; fullscreen; gamepad; clipboard-write; web-share';
    ramka.style.cssText = 'position: fixed; inset: 0; width: 100%; height: 100%; border: 0; background: #000; z-index: 1000';
    ramka.addEventListener('load', () => {
      ramka.contentWindow.focus();
      try { history.replaceState(null, '', ramka.contentWindow.location.href); document.title = ramka.contentDocument.title; } catch { /* odswiezenie otworzy wtedy poprzedni adres */ }
    });
    ramka.src = adres;
    document.body.style.display = 'none';
    document.documentElement.append(ramka); // nie w body, bo na telefonie blokuje ono przewijanie palcem
  }

  Robbo.pelnyEkran = {
    okno,
    get mozna() { return Boolean(strona.fullscreenEnabled) && !jakAplikacja; },
    get jest() { return Boolean(strona.fullscreenElement); },
    wlacz: () => strona.documentElement.requestFullscreen(),
    wylacz: () => strona.exitFullscreen(),
    naZmiane(funkcja) {
      addEventListener('pageshow', () => strona.addEventListener('fullscreenchange', funkcja));
      addEventListener('pagehide', () => strona.removeEventListener('fullscreenchange', funkcja)); // ta strona znika, a najwyzsza zostaje
    },
    idzDo(adres) {
      if (okno === window && strona.fullscreenElement) otworzNaWierzchu(adres);
      else location.href = adres;
    },
  };
})();
