// Sterowanie dotykiem: przesuwanie palcem po planszy, krzyzak i przyciski na ekranie, stukanie w menu.
// Wszystko zamienia sie na te same klawisze co klawiatura (nazwy: KLAWISZE w petla.js).
(function () {
  'use strict';
  const Robbo = (window.Robbo = window.Robbo || {});
  const { ekran, dzwiek, petla, klawiatura, wygaszacz, ustawienia, plotno, KIERUNKI, PALETA } = Robbo;
  const PRZESUNIECIE = 20;      // px: o tyle trzeba przesunac palec, zeby to byl ruch
  const ZAPAS_PRZESUNIECIA = 120; // ms: palec odrywa sie wolniej niz klawisz, wiec marsz zaczyna sie pozniej
  const pole = document.getElementById('pole');
  const krzyzak = document.getElementById('krzyzak');
  const pisak = document.getElementById('pisak');

  // ?telefon: podglad telefonu na komputerze (narzedzia/widok.js), w ktorym mysz dziala jak palec.
  const udawany = new URLSearchParams(location.search).has('telefon');
  const pionowo = matchMedia('(orientation: portrait)');

  const dotyk = {
    jest: udawany || matchMedia('(pointer: coarse)').matches,
    toPalec: (e) => e.pointerType === 'touch' || udawany,
    // Przycisk z dzojstikiem chowa interfejs: zostaje on, cofanie i bomba. Gra sie przesuwaniem palca, a stukac mozna w komputer i kawe.
    naBiurku: false,
    // W poziomie krzyzak lezy na biurku, wiec w trakcie gry stukniecia w biurko nic nie robia.
    get biurkoDziala() { return pionowo.matches || dotyk.naBiurku || !(petla.scena instanceof Robbo.Plansza); },
    get moznaNaBiurko() { return dotyk.jest && ustawienia.monitor && !pionowo.matches; },
    biurko(tak) {
      dotyk.naBiurku = tak;
      document.body.classList.toggle('na-biurku', tak);
      wygaszacz.aktywnosc();
    },
    // Uklad strony: przyciski sa zawsze na ekranach dotykowych, krzyzak mozna wylaczyc w opcjach.
    odswiez() {
      document.body.classList.toggle('dotyk', dotyk.jest);
      document.body.classList.toggle('z-krzyzakiem', dotyk.jest && ustawienia.krzyzak);
      ekran.dopasuj();
      rysujKrzyzak();
    },
    // Otwiera klawiature telefonu. Musi byc wolane prosto ze stukniecia.
    pisz(tekst) {
      pisak.value = tekst;
      pisak.focus();
    },
  };
  // W pionie na wolnym miejscu nad gra jest rada, zeby obrocic telefon.
  document.getElementById('rada').append(Robbo.napis('BEST EXPERIENCE IN LANDSCAPE.', 1, [PALETA.c]), Robbo.napis('PROBABLY.', 1, [PALETA.m]));

  // Podpis zachecajacy do przejscia dalej.
  Robbo.zacheta = () => (dotyk.jest ? 'TAP THE SCREEN' : 'PRESS ENTER');

  addEventListener('pointerdown', (e) => {
    if (!dotyk.toPalec(e) || dotyk.jest) return;
    dotyk.jest = true; // np. laptop z ekranem dotykowym
    dotyk.odswiez();
  }, true);
  addEventListener('contextmenu', (e) => { if (dotyk.jest) e.preventDefault(); });

  // Trzymany kierunek jednego palca. Zmiana kierunku puszcza poprzedni.
  class Kierunek {
    constructor(zapas) { this.zapas = zapas; this.k = null; }
    ustaw(k) {
      if (k === this.k) return;
      if (this.k) klawiatura.pusc(this.k);
      this.k = k;
      if (!k || tajnyKod(k)) return;
      klawiatura.wcisnij(k, this.zapas);
    }
  }
  // W pauzie przytrzymane OK (bomba) i strzalka w bok to sasiednia plansza.
  function tajnyKod(k) {
    if (!glowny.czeka || !petla.scena?.pauza || !Robbo.kody.sasiedni(k)) return false;
    glowny.czeka = false; // puszczenie OK juz nic nie wybierze
    return true;
  }
  const zPrzesuniecia = (dx, dy) => (Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'prawo' : 'lewo') : dy > 0 ? 'dol' : 'gora');
  const nacisnij = (k) => { klawiatura.wcisnij(k); klawiatura.pusc(k); };

  // --- Przesuwanie i stukanie po planszy ---
  const palec = { id: null, x: 0, y: 0, ruszyl: false, stuknal: false, kierunek: new Kierunek(ZAPAS_PRZESUNIECIA) };
  pole.addEventListener('pointerdown', (e) => {
    if (!dotyk.toPalec(e) || palec.id !== null) return;
    Object.assign(palec, { id: e.pointerId, x: e.clientX, y: e.clientY, ruszyl: false, stuknal: false });
    pole.setPointerCapture(e.pointerId);
  });
  pole.addEventListener('pointermove', (e) => {
    if (e.pointerId !== palec.id) return;
    const dx = e.clientX - palec.x, dy = e.clientY - palec.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < PRZESUNIECIE) return;
    palec.ruszyl = true;
    palec.kierunek.ustaw(zPrzesuniecia(dx, dy));
    palec.x = e.clientX; // skret liczy sie od miejsca, w ktorym palec jest teraz
    palec.y = e.clientY;
  });
  function koniecDotyku(e) {
    if (e.pointerId !== palec.id) return;
    palec.id = null;
    palec.kierunek.ustaw(null);
    palec.stuknal = e.type === 'pointerup' && !palec.ruszyl;
  }
  // Dopiero 'click' na pewno pozwala otworzyc klawiature telefonu i pelny ekran.
  pole.addEventListener('click', (e) => {
    if (!palec.stuknal) return;
    palec.stuknal = false;
    stuknij(e.clientX, e.clientY);
  });
  pole.addEventListener('pointerup', koniecDotyku);
  pole.addEventListener('pointercancel', koniecDotyku);

  function stuknij(cx, cy) {
    dzwiek.odblokuj();
    const { scena } = petla;
    if (!scena || petla.zmieniaScene) return;
    if (dotyk.biurkoDziala && Robbo.stanowisko.stuknij(cx, cy)) return;
    const { x, y } = ekran.punkt(cx, cy);
    if (!scena.dotknij) nacisnij('akcja');
    else if (scena.dotknij(x, y) !== false) wygaszacz.aktywnosc();
  }

  // --- Krzyzak: palec moze sie po nim slizgac bez odrywania ---
  const naKrzyzaku = new Kierunek(0);
  let palecKrzyzaka = null;
  function ruchKrzyzaka(e) {
    const r = krzyzak.getBoundingClientRect(), dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2;
    const martwe = Math.hypot(dx, dy) < r.width * 0.1;
    naKrzyzaku.ustaw(martwe ? naKrzyzaku.k : zPrzesuniecia(dx, dy));
    rysujKrzyzak();
  }
  krzyzak.addEventListener('pointerdown', (e) => {
    if (palecKrzyzaka !== null) return;
    palecKrzyzaka = e.pointerId;
    krzyzak.setPointerCapture(e.pointerId);
    ruchKrzyzaka(e);
  });
  krzyzak.addEventListener('pointermove', (e) => { if (e.pointerId === palecKrzyzaka) ruchKrzyzaka(e); });
  for (const koniec of ['pointerup', 'pointercancel']) {
    krzyzak.addEventListener(koniec, (e) => {
      if (e.pointerId !== palecKrzyzaka) return;
      palecKrzyzaka = null;
      naKrzyzaku.ustaw(null);
      rysujKrzyzak();
    });
  }

  function rysujKrzyzak() {
    const ctx = krzyzak.getContext('2d');
    ctx.clearRect(0, 0, 60, 60);
    const p = (x, y, w, h, kolor) => { ctx.fillStyle = kolor; ctx.fillRect(x, y, w, h); };
    p(20, 0, 20, 60, PALETA.G); p(0, 20, 60, 20, PALETA.G);
    ctx.clearRect(21, 1, 18, 58); ctx.clearRect(1, 21, 58, 18);
    const tlo = ustawienia.monitor ? 'rgba(32, 38, 63, 0.6)' : '#20263f'; // przy monitorze widac przez krzyzak wieze
    p(21, 1, 18, 58, tlo); p(1, 21, 20, 18, tlo); p(39, 21, 20, 18, tlo);
    for (const [k, [dx, dy]] of Object.entries(KIERUNKI)) {
      const wcisniety = naKrzyzaku.k === k, cx = 30 + dx * 20, cy = 30 + dy * 20;
      if (wcisniety) p(cx - 9, cy - 9, 18, 18, PALETA.b);
      for (let i = 0; i < 6; i++) { // trojkat z coraz krotszych kresek
        const s = 12 - i * 2, o = i - 3;
        const bok = (srodek, d) => (d ? (d > 0 ? srodek + o - 1 : srodek - o) : srodek - s / 2); // zawsze cale piksele
        p(bok(cx, dx), bok(cy, dy), dx ? 1 : s, dy ? 1 : s, wcisniety ? PALETA.w : PALETA.y);
      }
    }
  }

  // --- Przyciski: bomba albo OK, pauza albo powrot, pelny ekran ---
  function przycisk(id, zdarzenie, akcja) {
    const element = document.getElementById(id), obraz = plotno(16, 16);
    element.append(obraz);
    element.addEventListener(zdarzenie, akcja);
    return { element, ctx: obraz.getContext('2d') };
  }
  const paski = (ctx, prostokaty) => {
    ctx.fillStyle = PALETA.y;
    for (const p of prostokaty) ctx.fillRect(...p);
  };

  const glowny = przycisk('przycisk-bomba', 'pointerdown', (e) => {
    if (petla.scena?.znak) pisak.blur();
    glowny.element.setPointerCapture(e.pointerId);
    glowny.czeka = Boolean(petla.scena?.pauza); // w pauzie dziala dopiero po puszczeniu (zob. tajnyKod)
    if (!glowny.czeka) nacisnij('akcja');
  });
  glowny.element.addEventListener('pointerup', () => {
    if (glowny.czeka && petla.scena?.pauza) nacisnij('akcja'); // pauza mogla sie tymczasem skonczyc
    glowny.czeka = false;
  });
  glowny.element.addEventListener('pointercancel', () => { glowny.czeka = false; });
  // Ten sam przycisk podklada bombe w grze, a wszedzie indziej zatwierdza jak Enter, wiec pokazuje, co teraz zrobi.
  // Scena moze podac przyciskAkcji: 'bomba', 'brak' (nie ma bomb) albo 'celuje'. Bez tego jest OK.
  const napisOk = Robbo.napis('OK', 1, [PALETA.w, PALETA.y, PALETA.Y]);
  function pokazGlowny(stan) {
    if (stan === glowny.element.dataset.stan) return;
    glowny.ctx.clearRect(0, 0, 16, 16);
    if (stan === 'ok') glowny.ctx.drawImage(napisOk, 0, 2);
    else ekran.kafelNa(glowny.ctx, 'bomba0');
    glowny.element.dataset.stan = stan;
    glowny.element.setAttribute('aria-label', stan === 'ok' ? 'OK' : 'Bomba');
  }

  // Drugi przycisk dziala jak Esc: w grze to pauza, a w menu i oknach X, czyli powrot.
  // Scena moze podac przyciskCofania: 'pauza', 'wroc' (domyslnie) albo 'ukryty', gdy nie ma do czego wracac.
  // Dziala tez przy klawiaturze zamknietej na kluczyk, bo inaczej nie byloby jak do niego wrocic.
  const drugi = przycisk('przycisk-pauza', 'pointerdown', () => {
    if (Robbo.stanowisko.zablokowana()) petla.scena?.klawisz?.('cofnij');
    else nacisnij('cofnij');
  });
  // Cofanie ruchu, z ikona jak na magnetowidzie. Przytrzymany cofa ruch za ruchem.
  const wstecz = przycisk('przycisk-wstecz', 'pointerdown', (e) => {
    wstecz.element.setPointerCapture(e.pointerId);
    klawiatura.wcisnij('wstecz');
  });
  for (const koniec of ['pointerup', 'pointercancel']) wstecz.element.addEventListener(koniec, () => klawiatura.pusc('wstecz'));
  paski(wstecz.ctx, [2, 8].flatMap((x) => Array.from({ length: 6 }, (_, i) => [x + i, 7 - i, 1, 2 + i * 2])));

  const PAUZA = [[4, 3, 3, 10], [9, 3, 3, 10]];
  const IKS = Array.from({ length: 9 }, (_, i) => [[3 + i, 3 + i, 2, 2], [11 - i, 3 + i, 2, 2]]).flat();
  function pokazDrugi(stan) {
    if (stan === drugi.element.dataset.stan) return;
    drugi.ctx.clearRect(0, 0, 16, 16);
    paski(drugi.ctx, stan === 'pauza' ? PAUZA : IKS);
    drugi.element.dataset.stan = stan;
    drugi.element.setAttribute('aria-label', stan === 'pauza' ? 'Pauza' : 'Wróć');
  }

  // Obrazek z warstw prostokatow: pierwsza zolta, druga wycieta z niej, trzecia znowu zolta.
  function ikona(ctx, warstwy) {
    warstwy.forEach((prostokaty, i) => { if (i % 2) for (const p of prostokaty) ctx.clearRect(...p); else paski(ctx, prostokaty); });
  }

  // Dzojstik chowa i pokazuje interfejs. Jest tylko tam, gdzie krzyzak zaslania komputer.
  const dzojstik = przycisk('przycisk-biurko', 'pointerdown', () => dotyk.biurko(!dotyk.naBiurku));
  ikona(dzojstik.ctx, [
    [[6, 0, 4, 1], [5, 1, 6, 4], [6, 5, 4, 1], [7, 6, 2, 5], [3, 10, 10, 1], [2, 11, 12, 1], [1, 12, 14, 3]],
    [[6, 1, 2, 1], [6, 2, 1, 1], [3, 13, 2, 1], [11, 13, 2, 1]],
  ]);
  // Przelaczniki zamiast klawiszy M, C i I. Wylaczony jest przygaszony.
  const KOMPUTER = [[[1, 3, 4, 10], [6, 3, 9, 1], [6, 10, 9, 1], [6, 3, 1, 8], [14, 3, 1, 8], [9, 11, 3, 1], [8, 12, 5, 1], [0, 14, 16, 1]]]; // na biurku
  dotyk.ikonaBiurka = plotno(16, 16); // ta sama ikona w menu
  ikona(dotyk.ikonaBiurka.getContext('2d'), KOMPUTER);
  const PRZELACZNIKI = [ // [przycisk, ustawienie, klawisz, obrazek]
    ['przycisk-muzyka', 'muzyka', 'muzyka', [[[6, 2, 8, 2], [6, 2, 2, 10], [12, 2, 2, 8], [3, 10, 5, 4], [9, 8, 5, 4]]]], // nuta
    ['przycisk-crt', 'crt', 'crt', [ // stary telewizor z antenami
      [[3, 0, 2, 1], [5, 1, 1, 1], [6, 2, 1, 1], [11, 0, 2, 1], [10, 1, 1, 1], [9, 2, 1, 1], [1, 3, 14, 1], [0, 4, 16, 9], [1, 13, 14, 1], [2, 14, 2, 1], [12, 14, 2, 1]],
      [[1, 4, 14, 9]],
      [[2, 5, 9, 1], [2, 7, 9, 1], [2, 9, 9, 1], [2, 11, 9, 1], [12, 5, 2, 2], [12, 8, 2, 2]],
    ]],
    ['przycisk-immersive', 'monitor', 'biurko', KOMPUTER],
  ].map(([id, ustawienie, k, obrazek]) => {
    const { element, ctx } = przycisk(id, 'pointerdown', () => nacisnij(k));
    ikona(ctx, obrazek);
    return () => element.classList.toggle('wylaczony', !ustawienia[ustawienie]);
  });

  // Bomba (OK) ma stale miejsce i rozmiar, a schowanie interfejsu zabiera jej tylko ramke. Gdzie zaslanialaby szklanke, stoi nad nia.
  let ukladBomby = '';
  function ustawBombe() {
    const uklad = [innerWidth, innerHeight, dotyk.moznaNaBiurko, ekran.szerokoscNaStronie()].join();
    if (uklad === ukladBomby) return;
    ukladBomby = uklad;
    const b = glowny.element;
    b.style.cssText = '';
    if (!dotyk.moznaNaBiurko) return;
    const s = document.querySelector('.szklanka').getBoundingClientRect(), r = b.getBoundingClientRect();
    if (r.left >= s.left + s.width * 0.9) return; // stoi obok (dalej na prawo jest juz tylko cien szklanki)
    const bok = Math.floor(Math.min(r.width, innerWidth - document.querySelector('.obudowa').getBoundingClientRect().right - 8)); // na prawo od monitora
    const gora = Math.floor(s.top - bok - 2), kolumna = document.getElementById('przycisk-immersive').getBoundingClientRect();
    const prawo = gora < kolumna.bottom ? kolumna.left : innerWidth; // nie wchodzi na przyciski w rogu
    b.style.cssText = `position: fixed; width: ${bok}px; left: ${Math.floor(Math.min((s.left + s.right - bok) / 2, prawo - bok - 4))}px; top: ${gora}px`;
  }
  dotyk.pokazPrzyciski = (scena) => {
    dzojstik.element.hidden = !dotyk.moznaNaBiurko;
    for (const odswiez of PRZELACZNIKI) odswiez();
    if (dotyk.naBiurku && !dotyk.moznaNaBiurko) dotyk.biurko(false); // np. telefon sie obrocil
    pokazGlowny(scena.przyciskAkcji || 'ok');
    pokazDrugi(scena.przyciskCofania || 'wroc');
    wstecz.element.dataset.stan = scena.przyciskWstecz || 'ukryty';
    ustawBombe();
  };
  // Pelny ekran wolno wlaczyc dopiero przy 'click'. iPhone nie pozwala na to stronom, wiec tam przycisku nie ma.
  const pelny = przycisk('przycisk-ekran', 'click', () => petla.przelaczPelnyEkran());
  function rysujPelny() {
    const w = Boolean(document.fullscreenElement); // rogi na zewnatrz: wlacz, do srodka: wylacz
    pelny.ctx.clearRect(0, 0, 16, 16);
    paski(pelny.ctx, w
      ? [[1, 5, 6, 2], [5, 1, 2, 6], [9, 5, 6, 2], [9, 1, 2, 6], [1, 9, 6, 2], [5, 9, 2, 6], [9, 9, 6, 2], [9, 9, 2, 6]]
      : [[1, 1, 6, 2], [1, 1, 2, 6], [9, 1, 6, 2], [13, 1, 2, 6], [1, 13, 6, 2], [1, 9, 2, 6], [9, 13, 6, 2], [13, 9, 2, 6]]);
  }
  document.addEventListener('fullscreenchange', rysujPelny);
  rysujPelny();
  const jakAplikacja = matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches || navigator.standalone;
  pelny.element.hidden = !document.fullscreenEnabled || Boolean(jakAplikacja);

  // --- Pisanie z klawiatury telefonu (imie do rekordow) ---
  pisak.addEventListener('input', () => petla.scena?.tekst?.(pisak.value));
  pisak.addEventListener('keydown', (e) => {
    e.stopPropagation(); // petla czytalaby te same litery drugi raz
    if (e.key !== 'Enter') return;
    pisak.blur();
    petla.scena?.znak?.('Enter');
  });

  // W podgladzie na komputerze mysz to jeden palec, wiec tajny kod konczy strzalka z klawiatury.
  if (udawany) addEventListener('keydown', (e) => { if (tajnyKod({ ArrowLeft: 'lewo', ArrowRight: 'prawo' }[e.key])) e.stopImmediatePropagation(); }, true);

  Robbo.dotyk = dotyk;
  dotyk.odswiez();
})();
