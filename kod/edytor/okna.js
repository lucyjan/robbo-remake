// Okna, przyciski i menu edytora w stylu programow z 1995 roku. Wyglad jest w okna.css.
(function () {
  'use strict';
  const Robbo = (window.Robbo = window.Robbo || {});
  const { plotno } = Robbo;
  const { T } = Robbo.edytor;

  // Element strony: nazwa.klasa1.klasa2, wlasnosci i dzieci (elementy albo teksty).
  function el(opis, wlasnosci = {}, ...dzieci) {
    const [nazwa, ...klasy] = opis.split('.'), e = document.createElement(nazwa);
    if (klasy.length) e.className = klasy.join(' ');
    for (const [k, v] of Object.entries(wlasnosci)) {
      if (k === 'style') Object.assign(e.style, v);
      else if (k.startsWith('on') || k in e) e[k] = v;
      else e.setAttribute(k, v);
    }
    e.append(...dzieci.filter((d) => d !== null && d !== undefined && d !== false));
    return e;
  }

  // --- Ikony 12x12 ---
  const BARWY = { k: '#000000', w: '#ffffff', y: '#ffe14d', o: '#c87830', r: '#d02c38', b: '#000080', t: '#008080', g: '#808080', e: '#2fae4a' };
  const COFNIJ = ['............', '...b........', '..bb........', '.bbbbbbb....', 'bbbbbbbbb...', '.bbbbbbbbb..', '..bb....bbb.', '...b.....bb.', '.........bb.', '........bbb.', '......bbbb..', '............'];
  const IKONY = {
    pedzel: ['.........kk.', '........krrk', '.......kyrk.', '......kyyk..', '.....kyyk...', '....kyyk....', '...kyyk.....', '..kyyk......', '..kwk.......', '..kk........', '.k..........', '............'],
    gumka: ['............', '......kkkkk.', '.....kyyyykk', '....kyyyykok', '...kyyyykook', '..kyyyykook.', '.kkkkkkook..', '.kwwwwkok...', '.kwwwwkk....', '.kkkkkk.....', '............', '............'],
    prostokat: ['............', 'kkkkkkkkkkkk', 'kwwwwwwwwwwk', 'kwwwwwwwwwwk', 'kwwwwwwwwwwk', 'kwwwwwwwwwwk', 'kwwwwwwwwwwk', 'kwwwwwwwwwwk', 'kwwwwwwwwwwk', 'kkkkkkkkkkkk', '............', '............'],
    wypelnij: ['....kk......', '...k..k.....', '...k.kwk....', '...kkwwwk...', '...kwwwwwk.b', '..kwwwwwwwkb', '.kwwwwwwwkbb', '..kwwwwwk.bb', '...kwwwk..bb', '....kwk...b.', '.....k......', '............'],
    zaznacz: ['............', 'kk.kk.kk.kk.', 'k.........k.', '............', 'k.........k.', 'k.........k.', '............', 'k.........k.', 'k.........k.', 'kk.kk.kk.kk.', '............', '............'],
    lustro: ['.....kk.....', '....bkkt....', '...bbkktt...', '..bbbkkttt..', '.bbbbkktttt.', 'bbbbbkkttttt', '.bbbbkktttt.', '..bbbkkttt..', '...bbkktt...', '....bkkt....', '.....kk.....', '............'],
    lupa: ['..kkkk......', '.kwwwwk.....', 'kwwwwwwk....', 'kwwwwwwk....', 'kwwwwwwk....', 'kwwwwwwk....', '.kwwwwk.....', '..kkkkkk....', '......kkk...', '.......kkk..', '........kkk.', '.........kk.'],
    cofnij: COFNIJ, powtorz: COFNIJ.map((w) => [...w].reverse().join('')),
    nowa: ['.kkkkkkk....', '.kwwwwwkk...', '.kwwwwwkwk..', '.kwwwwwkkkk.', '.kwwwwwwwwk.', '.kwwwwwwwwk.', '.kwwwwwwwwk.', '.kwwwwwwwwk.', '.kwwwwwwwwk.', '.kwwwwwwwwk.', '.kwwwwwwwwk.', '.kkkkkkkkkk.'],
    otworz: ['............', '.kkkk.......', 'kyyyyk......', 'kyyyyykkkk..', 'kyyyyyyyyyk.', 'kyyykkkkkkkk', 'kyykoooooook', 'kykoooooook.', 'kkoooooook..', 'kkkkkkkkk...', '............', '............'],
    zapisz: ['kkkkkkkkkkkk', 'kbkwwwwwwkbk', 'kbkwwwwwwkbk', 'kbkwwwwwwkbk', 'kbkkkkkkkkbk', 'kbbbbbbbbbbk', 'kbbkkkkkkbbk', 'kbbkggwwkbbk', 'kbbkggwwkbbk', 'kbbkggwwkbbk', '.kkkkkkkkkkk', '............'],
    wyslij: ['............', 'kkkkkkkkkkkk', 'kkwwwwwwwwkk', 'kwkwwwwwwkwk', 'kwwkwwwwkwwk', 'kwwwkwwkwwwk', 'kwwwwkkwwwwk', 'kwwwwwwwwwwk', 'kwwwwwwwwwwk', 'kkkkkkkkkkkk', '............', '............'],
    graj: ['..kk........', '..kekk......', '..keeekk....', '..keeeeekk..', '..keeeeeeekk', '..keeeeeeekk', '..keeeeekk..', '..keeekk....', '..kekk......', '..kk........', '............', '............'],
  };
  function ikona(nazwa) {
    if (nazwa === 'robot') { const c = plotno(32, 32); Robbo.kafelNa(c.getContext('2d'), 'robot-dol0', 0, 0, 32); c.className = 'ik'; return c; }
    const c = plotno(12, 12), ctx = c.getContext('2d');
    IKONY[nazwa].forEach((w, y) => [...w].forEach((z, x) => { if (z !== '.') { ctx.fillStyle = BARWY[z]; ctx.fillRect(x, y, 1, 1); } }));
    c.className = 'ik';
    return c;
  }

  const guzik = (napis, onclick, wlasnosci = {}) => el('button.g95', { type: 'button', onclick, ...wlasnosci }, napis);
  const guzikZIkona = (nazwa, tytul, onclick, napis) => el('button.g95' + (napis ? '.zpodpisem' : ''), { type: 'button', title: tytul, 'aria-label': tytul, onclick }, ikona(nazwa), napis);

  function pasekTytulu(tytul, ...przyciski) { return el('header.tyt', {}, el('span', {}, tytul), el('i', {}, ...przyciski.filter(Boolean))); }
  const krzyzyk = (onclick) => el('button', { type: 'button', title: T('zamknij'), 'aria-label': T('zamknij'), onclick }, '×');

  // Maksymalizacja to pelny ekran. Na iPhonie strony go nie maja, wiec przycisku nie ma.
  const { pelnyEkran } = Robbo;
  const przelaczPelny = () => (pelnyEkran.jest ? pelnyEkran.wylacz() : pelnyEkran.wlacz()).catch(() => {}); // przegladarka moze odmowic
  function opiszMaks(b) { const opis = T(pelnyEkran.jest ? 'przywroc' : 'maksymalizuj'); b.classList.toggle('przywroc', pelnyEkran.jest); b.title = opis; b.setAttribute('aria-label', opis); b.hidden = !pelnyEkran.mozna; return b; }
  const maks = () => opiszMaks(el('button.maks', { type: 'button', onclick: przelaczPelny }));
  pelnyEkran.odswiezaj(() => document.querySelectorAll('.maks').forEach(opiszMaks));

  // --- Okno na wierzchu. przyciski: [[napis, wartosc]], a pierwszy jest domyslny. Obietnica oddaje wartosc nacisnietego albo null ---
  // tresc: elementy albo funkcja, ktora je tworzy i dostaje zamknij(wartosc).
  function okno(tytul, tresc, przyciski = [[T('ok'), true]]) {
    return new Promise((gotowe) => {
      const poprzedni = document.activeElement;
      const zamknij = (wartosc) => { zaslona.remove(); poprzedni?.focus?.(); gotowe(wartosc); };
      const rzad = przyciski.map(([napis, wartosc]) => guzik(napis, () => zamknij(wartosc)));
      const pasek = pasekTytulu(tytul, krzyzyk(() => zamknij(null)));
      const pudelko = el('section.okno95.dialog', { role: 'dialog', 'aria-modal': 'true', 'aria-label': tytul, tabIndex: -1 }, pasek, // tabIndex: klikniecie w tekst nie wyprowadza klawiszy poza okno
        el('div.tresc', {}, ...[typeof tresc === 'function' ? tresc(zamknij) : tresc].flat()), rzad.length ? el('div.rzad', {}, ...rzad) : null);
      const zaslona = el('div.zaslona', { onclick: (e) => { if (e.target === zaslona) zamknij(null); } }, pudelko);
      zaslona.addEventListener('keydown', (e) => {
        e.stopPropagation(); // skroty edytora nie dzialaja pod oknem
        if (e.key === 'Escape') zamknij(null);
        if (e.key === 'Enter' && e.target.tagName === 'INPUT' && rzad[0]) rzad[0].click();
        if (e.key !== 'Tab') return;
        const pola = [...pudelko.querySelectorAll('button, input, select, a')].filter((p) => !p.disabled && p.offsetParent), i = pola.indexOf(document.activeElement); // Tab krazy w oknie
        e.preventDefault();
        pola[(i + (e.shiftKey ? pola.length - 1 : 1)) % pola.length]?.focus();
      });
      przesuwanie(pasek, pudelko);
      document.body.append(zaslona);
      (rzad[0] || pudelko.querySelector('button.g95, input') || pasek.querySelector('button')).focus();
    });
  }
  // Okno mozna przesunac za pasek tytulu.
  function przesuwanie(pasek, co) {
    let skad = null, [dx, dy] = [0, 0];
    pasek.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; skad = [e.clientX - dx, e.clientY - dy]; pasek.setPointerCapture(e.pointerId); });
    pasek.addEventListener('pointermove', (e) => { if (!skad) return; [dx, dy] = [e.clientX - skad[0], e.clientY - skad[1]]; co.style.transform = `translate(${dx}px, ${dy}px)`; });
    for (const koniec of ['pointerup', 'pointercancel']) pasek.addEventListener(koniec, () => { skad = null; });
  }
  const komunikat = (tytul, tekst) => okno(tytul, el('p', {}, tekst));

  // --- Menu. pozycje: [napis, funkcja, {skrot, zaznaczona, nieczynna}] albo null (kreska) ---
  let otwarte = null;
  function zamknijMenu() { otwarte?.remove(); otwarte = null; document.querySelectorAll('.menu95 .on').forEach((b) => b.classList.remove('on')); }
  function rozwin(przycisk, pozycje) {
    const { left, bottom, top } = przycisk.getBoundingClientRect();
    zamknijMenu();
    przycisk.classList.add('on');
    otwarte = el('div.rozwijane.okno95', { role: 'menu' }, ...pozycje.map((p) => (p === null ? el('hr') : el('button', {
      type: 'button', role: 'menuitem', disabled: Boolean(p[2]?.nieczynna), onclick: () => { zamknijMenu(); p[1](); },
    }, el('b', {}, p[2]?.zaznaczona ? '✓' : ''), el('span', {}, p[0]), el('em', {}, p[2]?.skrot || '')))));
    document.body.append(otwarte);
    const { offsetWidth: w, offsetHeight: h } = otwarte;
    Object.assign(otwarte.style, { left: Math.max(2, Math.min(left, innerWidth - w - 2)) + 'px', top: Math.max(2, bottom + h > innerHeight ? Math.max(2, Math.min(top, innerHeight) - h) : bottom) + 'px' });
    otwarte.querySelector('button:enabled')?.focus({ preventScroll: true });
  }
  addEventListener('pointerdown', (e) => { if (otwarte && !otwarte.contains(e.target) && !e.target.closest('.menu95')) zamknijMenu(); }, true);
  addEventListener('keydown', (e) => {
    if (!otwarte) return;
    const pola = [...otwarte.querySelectorAll('button:enabled')], i = pola.indexOf(document.activeElement);
    if (e.key === 'Escape') zamknijMenu();
    else if (e.key === 'ArrowDown') pola[(i + 1) % pola.length].focus();
    else if (e.key === 'ArrowUp') pola[(i + pola.length - 1) % pola.length].focus();
    else if (e.key !== 'Enter' && e.key !== ' ' && e.key !== 'Tab') return;
    if (e.key !== 'Enter' && e.key !== ' ') e.preventDefault();
    e.stopPropagation();
  }, true);

  Robbo.edytor = { ...Robbo.edytor, el, ikona, guzik, guzikZIkona, pasekTytulu, krzyzyk, maks, przelaczPelny, okno, komunikat, rozwin, zamknijMenu };
})();
