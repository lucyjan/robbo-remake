// Klawiatura, petla gry i przelaczanie scen.
// Scena to obiekt z metodami: krok(dt), rysuj() oraz opcjonalnie start(), klawisz(k), klik() (mysz),
// dotknij(x, y) (palec), znak(e) i tekst(t) (pisanie). spoczynek: czy moze wlaczyc sie wygaszacz (domyslnie tak).
// naWarstwie97: scena rysuje na plotnie wersji z 1997 roku (ekran.warstwa97).
(function () {
  'use strict';
  const Robbo = (window.Robbo = window.Robbo || {});
  const { ekran, efekty, dzwiek, wygaszacz, KIERUNKI, zakres } = Robbo;
  const PRZEJSCIE_MS = 260;

  let scena = null;
  let zmiana = null; // {nowa, ms, podmieniona}
  let spi = false;   // na wierzchu jest inna strona (zob. pelnyEkran.js)

  // --- Klawiatura ---
  const KLAWISZE = {
    ArrowLeft: 'lewo', ArrowRight: 'prawo', ArrowUp: 'gora', ArrowDown: 'dol',
    KeyA: 'lewo', KeyD: 'prawo', KeyW: 'gora', KeyS: 'dol',
    Enter: 'akcja', NumpadEnter: 'akcja', Space: 'akcja', Escape: 'cofnij', KeyP: 'cofnij', KeyM: 'muzyka', KeyF: 'pelny-ekran',
    KeyC: 'crt', KeyG: 'grafika', KeyI: 'biurko', Backspace: 'wstecz', KeyZ: 'wstecz',
  };
  const wcisniete = new Map(); // klawisz -> kiedy zostal wcisniety
  let kolejka = []; // szybkie nacisniecia czekaja na koniec biezacego ruchu

  addEventListener('keydown', (e) => {
    if (spi) return;
    dzwiek.odblokuj();
    if (e.ctrlKey || e.metaKey || e.altKey || !scena) return;
    if (scena.znak && !zmiana) { // scena czyta tekst, np. imie do rekordow
      if (zamknieta(e.repeat)) return;
      if (e.key.length === 1 || ['Enter', 'Backspace'].includes(e.key)) { e.preventDefault(); scena.znak(e.key); }
      return;
    }
    const k = KLAWISZE[e.code];
    if (!k) return;
    e.preventDefault();
    if (!e.repeat) wcisnij(k);
  });
  addEventListener('keyup', (e) => pusc(KLAWISZE[e.code]));
  addEventListener('blur', () => wcisniete.clear());
  addEventListener('pointerdown', (e) => {
    dzwiek.odblokuj();
    if (Robbo.dotyk.toPalec(e) || zmiana || !scena?.klik) return;
    wygaszacz.aktywnosc();
    scena.klik(e);
  });
  const plansza = ekran.ctx.canvas;
  plansza.addEventListener('pointermove', (e) => { const { x, y } = ekran.punkt(e.clientX, e.clientY); plansza.style.cursor = scena?.klikalne?.(x, y) ? 'pointer' : ''; });
  addEventListener('pointerup', () => dzwiek.odblokuj()); // na telefonach dzwiek wolno wlaczyc dopiero tu

  // Klawiatura zamknieta na kluczyk w komputerze na biurku tylko popiskuje.
  function zamknieta(cicho = false) {
    const tak = Robbo.stanowisko.zablokowana() && !scena?.wylaczony; // wylaczony komputer mozna wlaczyc Enterem
    if (tak && !cicho) { dzwiek.graj('blokada'); Robbo.jajka.znajdz('zamek'); }
    return tak;
  }

  // zapas: o ile ms pozniej niz zwykle przytrzymanie zamienia sie w marsz.
  function wcisnij(k, zapas = 0) {
    if (!scena) return;
    wygaszacz.aktywnosc();
    if (k !== 'biurko' && k !== 'pelny-ekran' && zamknieta()) return;
    wcisniete.set(k, performance.now() + zapas);
    if (k === 'muzyka') return przelaczMuzyke();
    if (k === 'pelny-ekran') return void przelaczPelnyEkran();
    if (k === 'crt' || k === 'biurko' || k === 'grafika') return przelaczWyglad(k);
    if (scena.znak && !zmiana) { if (k === 'akcja') scena.znak('Enter'); return; }
    if (zmiana) return;
    if ((KIERUNKI[k] || k === 'akcja') && kolejka.length < 4) kolejka.push(k);
    scena.klawisz?.(k);
  }
  function pusc(k) { wcisniete.delete(k); }

  // Gdy karta jest w tle (np. dzwoni telefon), gra czeka.
  document.addEventListener('visibilitychange', () => {
    dzwiek.wstrzymaj(document.hidden || spi);
    if (document.hidden) { wcisniete.clear(); scena?.wTle?.(); }
  });

  // --- Pelny ekran ---
  // Zwykle Esc wychodzi z pelnego ekranu i gra go nie widzi. Chrome i Edge pozwalaja przejac ten klawisz
  // (wyjscie: F albo przytrzymany Esc). Gdzie indziej samo wyjscie traktujemy jak nacisniecie Esc.
  let escJestNasz = false;
  let wyjscieKlawiszemF = false;
  // Na pelny ekran, wybor pliku i udostepnianie przegladarka zgadza sie dopiero, gdy palec oderwie sie od ekranu.
  function zaZgoda(akcja) {
    if (navigator.userActivation?.isActive === false) addEventListener('pointerup', () => akcja(), { once: true });
    else akcja();
  }
  const przelaczPelnyEkran = () => zaZgoda(zmienPelnyEkran);
  const { pelnyEkran } = Robbo, klawisze = pelnyEkran.okno.navigator.keyboard;
  async function zmienPelnyEkran() {
    try {
      if (pelnyEkran.jest) {
        wyjscieKlawiszemF = true;
        await pelnyEkran.wylacz();
        return;
      }
      await pelnyEkran.wlacz();
    } catch { return; } // przegladarka odmowila, gramy dalej w oknie
    try {
      await klawisze.lock(['Escape']);
      escJestNasz = true;
    } catch { escJestNasz = false; }
  }
  pelnyEkran.naZmiane(() => {
    if (pelnyEkran.jest || !scena) return;
    if (!spi && !escJestNasz && !wyjscieKlawiszemF && !zmiana && !scena.znak) scena.klawisz?.('cofnij');
    if (escJestNasz) klawisze.unlock();
    escJestNasz = wyjscieKlawiszemF = false;
  });

  // Linie starego monitora (C), karta graficzna (G) i komputer na biurku wokol gry (I). Wersja z 1997 roku ma wlasna grafike.
  function przelaczWyglad(k) {
    const { ustawienia, stanowisko, pamiec } = Robbo;
    if (k === 'grafika') { if (scena.naWarstwie97) return; Robbo.karty.zmien(1); }
    else if (k === 'crt') { ustawienia.crt = !ustawienia.crt; ekran.crt(ustawienia.crt); }
    else { ustawienia.monitor = !ustawienia.monitor; stanowisko.odswiez(); }
    pamiec.zapiszUstawienia();
  }

  let poprzedniaGlosnosc = 7;
  function przelaczMuzyke() {
    const { ustawienia } = Robbo;
    if (ustawienia.muzyka) { poprzedniaGlosnosc = ustawienia.muzyka; ustawienia.muzyka = 0; } else ustawienia.muzyka = poprzedniaGlosnosc;
    dzwiek.ustawGlosnosc();
    Robbo.pamiec.zapiszUstawienia();
  }

  const klawiatura = {
    wcisnij, pusc,
    // Jak dlugo trzeba trzymac strzalke, zeby robot szedl dalej. Krotsze nacisniecie to zawsze jedno pole.
    rozpedMs: 180,
    // Nastepny klawisz do wykonania: {k, nowy} albo null. nowy: swiezo nacisniety, a nie powtarzany przez trzymanie.
    nastepny() {
      if (kolejka.length) return { k: kolejka.shift(), nowy: true };
      const trzymany = [...wcisniete].reverse().find(([k]) => KIERUNKI[k]);
      if (!trzymany || performance.now() - trzymany[1] < this.rozpedMs) return null;
      return { k: trzymany[0], nowy: false };
    },
    czeka: () => kolejka.length > 0,
    // Ile ms klawisz jest juz trzymany, 0 gdy nie jest.
    trzymany: (k) => (wcisniete.has(k) ? performance.now() - wcisniete.get(k) : 0),
    czysc() { kolejka = []; },
    zwolnij() { wcisniete.clear(); kolejka = []; },
  };

  // --- Sceny ---
  function podmien(nowa) {
    efekty.czysc();
    klawiatura.czysc();
    scena = nowa;
    scena.start?.();
  }

  // Zaslona z kwadratow, ktore rosna, a po zmianie sceny maleja.
  function rysujZaslone() {
    const p = zmiana.podmieniona ? 1 - zmiana.ms / PRZEJSCIE_MS : zmiana.ms / PRZEJSCIE_MS;
    for (let y = 0; y < ekran.H; y += 16) for (let x = 0; x < ekran.W; x += 16) {
      const q = zakres(p * 2 - (x + y) / (ekran.W + ekran.H)) * 16;
      if (q > 0) ekran.prostokat(x + 8 - q / 2, y + 8 - q / 2, q, q, '#000000');
    }
  }

  let poprzednio = 0;
  function klatka(teraz) {
    if (spi) return;
    const dt = Math.min(50, teraz - poprzednio);
    poprzednio = teraz;
    if (zmiana) {
      zmiana.ms += dt;
      if (zmiana.ms >= PRZEJSCIE_MS) {
        if (zmiana.podmieniona) zmiana = null;
        else { podmien(zmiana.nowa()); zmiana.podmieniona = true; zmiana.ms = 0; }
      }
    }
    wygaszacz.krok(dt, zmiana ? null : scena);
    if (!zmiana && !wygaszacz.aktywny) scena.krok(dt);
    efekty.krok(dt);

    ekran.ctx.setTransform(1, 0, 0, 1, 0, 0);
    ekran.prostokat(0, 0, ekran.W, ekran.H, '#06070f');
    ekran.ctx.save();
    efekty.przesun();
    (wygaszacz.aktywny ? wygaszacz : scena).rysuj();
    efekty.rysuj();
    ekran.ctx.restore();
    if (zmiana) rysujZaslone();
    const rok1997 = !zmiana && !wygaszacz.aktywny && Boolean(scena.naWarstwie97);
    ekran.warstwa97.pokaz(rok1997);
    Robbo.karty.rysuj(!rok1997);
    Robbo.dotyk.pokazPrzyciski(scena);
    requestAnimationFrame(klatka);
  }

  Robbo.petla = {
    // nowa: funkcja tworzaca scene, wolana dopiero pod zaslona.
    idz(nowa) { if (!zmiana) zmiana = { nowa, ms: 0, podmieniona: false }; },
    // Zmiana sceny bez zaslony, od razu.
    natychmiast(nowa) { zmiana = null; podmien(nowa()); },
    ruszaj(pierwsza) {
      podmien(pierwsza());
      requestAnimationFrame((t) => { poprzednio = t; klatka(t); });
    },
    get scena() { return scena; },
    get zmieniaScene() { return Boolean(zmiana); },
    uspij() { spi = true; wcisniete.clear(); },
    przelaczPelnyEkran, zaZgoda,
  };
  Robbo.klawiatura = klawiatura;
})();
