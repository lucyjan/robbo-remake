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
  // Gra dodana do ekranu poczatkowego zawsze zajmuje caly ekran. Zwykly pelny ekran tez wlacza display-mode: fullscreen,
  // wiec trzeba je odroznic, i to za kazdym razem, bo strona moze wczytac sie juz na pelnym ekranie.
  const osobna = okno.matchMedia('(display-mode: standalone)'), caly = okno.matchMedia('(display-mode: fullscreen)');
  const jakAplikacja = () => Boolean(okno.navigator.standalone) || osobna.matches || (caly.matches && !strona.fullscreenElement);
  // Sluchacze cudzej (najwyzszej) strony musza zniknac razem z ta, bo tamta zostaje.
  function sluchaj(cel, zdarzenie, funkcja) {
    addEventListener('pageshow', () => cel.addEventListener(zdarzenie, funkcja));
    addEventListener('pagehide', () => cel.removeEventListener(zdarzenie, funkcja));
  }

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
    get mozna() { return Boolean(strona.fullscreenEnabled) && !jakAplikacja(); },
    get jest() { return Boolean(strona.fullscreenElement); },
    wlacz: () => strona.documentElement.requestFullscreen(),
    wylacz: () => strona.exitFullscreen(),
    naZmiane(funkcja) { sluchaj(strona, 'fullscreenchange', funkcja); },
    // Dla przyciskow: takze gdy zmienia sie samo display-mode, bo przegladarka robi to chwile pozniej.
    odswiezaj(funkcja) { sluchaj(strona, 'fullscreenchange', funkcja); sluchaj(caly, 'change', funkcja); },
    idzDo(adres) {
      if (okno === window && strona.fullscreenElement) otworzNaWierzchu(adres);
      else location.href = adres;
    },
  };
})();
