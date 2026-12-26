// Sterowanie dotykiem: przesuwanie palcem po planszy, krzyzak i przyciski na ekranie, stukanie w menu.
// Wszystko zamienia sie na te same klawisze co klawiatura (lewo, prawo, gora, dol, akcja, cofnij).
(function () {
  'use strict';
  const Robbo = (window.Robbo = window.Robbo || {});
  const { ekran, dzwiek, petla, klawiatura, ustawienia, plotno, KIERUNKI, PALETA } = Robbo;
  const PRZESUNIECIE = 20;      // px: o tyle trzeba przesunac palec, zeby to byl ruch
  const ZAPAS_PRZESUNIECIA = 120; // ms: palec odrywa sie wolniej niz klawisz, wiec marsz zaczyna sie pozniej
  const pole = document.getElementById('pole');
  const krzyzak = document.getElementById('krzyzak');
  const pisak = document.getElementById('pisak');

  const dotyk = {
    jest: matchMedia('(pointer: coarse)').matches,
    // Uklad strony: przyciski sa zawsze na ekranach dotykowych, krzyzak mozna wylaczyc w opcjach.
    odswiez() {
      document.body.classList.toggle('dotyk', dotyk.jest);
      document.body.classList.toggle('z-krzyzakiem', dotyk.jest && ustawienia.krzyzak);
      ekran.dopasuj();
    },
    // Otwiera klawiature telefonu. Musi byc wolane prosto ze stukniecia.
    pisz(tekst) {
      pisak.value = tekst;
      pisak.focus();
    },
  };
  // Podpis zachecajacy do przejscia dalej.
  Robbo.zacheta = () => (dotyk.jest ? 'TAP THE SCREEN' : 'PRESS ENTER');

  addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'touch' || dotyk.jest) return;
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
      if (k) klawiatura.wcisnij(k, this.zapas);
    }
  }
  const zPrzesuniecia = (dx, dy) => (Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'prawo' : 'lewo') : dy > 0 ? 'dol' : 'gora');
  const nacisnij = (k) => { klawiatura.wcisnij(k); klawiatura.pusc(k); };

  // --- Przesuwanie i stukanie po planszy ---
  const palec = { id: null, x: 0, y: 0, ruszyl: false, stuknal: false, kierunek: new Kierunek(ZAPAS_PRZESUNIECIA) };
  pole.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'touch' || palec.id !== null) return;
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
    const { x, y } = ekran.punkt(cx, cy);
    if (scena.dotknij) scena.dotknij(x, y);
    else nacisnij('akcja');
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
    p(20, 0, 20, 60, PALETA.d); p(0, 20, 60, 20, PALETA.d);
    p(21, 1, 18, 58, '#20263f'); p(1, 21, 58, 18, '#20263f');
    for (const [k, [dx, dy]] of Object.entries(KIERUNKI)) {
      const wcisniety = naKrzyzaku.k === k, cx = 30 + dx * 20, cy = 30 + dy * 20;
      if (wcisniety) p(cx - 9, cy - 9, 18, 18, PALETA.b);
      for (let i = 0; i < 6; i++) { // trojkat z coraz krotszych kresek
        const s = 12 - i * 2, o = i - 3;
        p(cx + (dx ? dx * o - 0.5 : -s / 2), cy + (dy ? dy * o - 0.5 : -s / 2), dx ? 1 : s, dy ? 1 : s, wcisniety ? PALETA.w : PALETA.y);
      }
    }
  }

  // --- Przyciski bomby i pauzy ---
  function przycisk(id, k, rysuj) {
    const element = document.getElementById(id), obraz = plotno(16, 16);
    rysuj(obraz.getContext('2d'));
    element.append(obraz);
    element.addEventListener('pointerdown', () => {
      if (petla.scena?.znak) pisak.blur();
      nacisnij(k);
    });
  }
  przycisk('przycisk-bomba', 'akcja', (ctx) => ekran.kafelNa(ctx, 'bomba0'));
  przycisk('przycisk-pauza', 'cofnij', (ctx) => {
    ctx.fillStyle = PALETA.y;
    ctx.fillRect(4, 3, 3, 10);
    ctx.fillRect(9, 3, 3, 10);
  });

  // --- Pisanie z klawiatury telefonu (imie do rekordow) ---
  pisak.addEventListener('input', () => petla.scena?.tekst?.(pisak.value));
  pisak.addEventListener('keydown', (e) => {
    e.stopPropagation(); // petla czytalaby te same litery drugi raz
    if (e.key !== 'Enter') return;
    pisak.blur();
    petla.scena?.znak?.('Enter');
  });

  Robbo.dotyk = dotyk;
  dotyk.odswiez();
  rysujKrzyzak();
})();
