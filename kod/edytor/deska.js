// Plansza w edytorze: rysowanie, mysz, palce, lupa, powiekszenie i kursor z robotem.
(function () {
  'use strict';
  const Robbo = (window.Robbo = window.Robbo || {});
  const { KOLUMNY, WIERSZE, PRZEJSCIA, para, polePlanszy, kafelNa, plotno } = Robbo;
  const KOLORY_PAR = ['#ffe14d', '#7ff4ff', '#ff9ad5', '#ffffff'], BEZ_PARY = '#d82020';
  const { el, klocekZnaku, KLOCKI } = Robbo.edytor;
  const PUSTE = KLOCKI.find((k) => k.id === 'puste');
  const CELUJE_PO_MS = 220; // tyle palec musi postac w miejscu, zeby zamiast rysowac celowac
  const LUPA = 126, LUPA_POLE = 42, NAJWIEKSZE = 3;
  const udawany = new URLSearchParams(location.search).has('telefon'); // podglad telefonu: mysz dziala jak palec
  const toPalec = (e) => e.pointerType === 'touch' || udawany;

  // miejsce: element, w ktorym lezy plansza. stan: {narzedzie, klocek, lustro, kursor, projekt}
  // zdarzenia: ruch(x, y) nad polem, postawiono(klocek, udane) po stawianiu, powiekszenie() po przyblizeniu i oddaleniu
  function zbudujDeske(miejsce, stan, zdarzenia) {
    const obraz = plotno(1, 1), ctx = obraz.getContext('2d');
    obraz.className = 'deska';
    const szklo = plotno(LUPA, LUPA), okienko = el('div.lupa.okno95', { hidden: true }, el('header.tyt', {}, el('span', {}, '+')), szklo);
    miejsce.append(obraz, okienko);
    const pionowy = przewijak('pion', (ile) => przesun(0, ile), (ulamek) => ustawPrzesuniecie(null, ulamek));
    const poziomy = przewijak('poziom', (ile) => przesun(ile, 0), (ulamek) => ustawPrzesuniecie(ulamek, null));
    miejsce.append(pionowy.element, poziomy.element);

    let pole = 16, bok = 16;            // rozmiar pola na stronie i na plotnie
    let zoom = 1, przes = { x: 0, y: 0 }; // powiekszenie i przesuniecie
    let nad = null, znaczone = [], znaczoneDo = 0; // pole pod wskaznikiem i pola pokazywane przez asystenta
    let zaznaczenie = null, przenosi = null; // {x0, y0, x1, y1} i {od, dx, dy}
    let ramka = null;                   // rysowany prostokat: {a, b}
    const kursor = { x: 1, y: 1 };
    let trzebaRysowac = false;

    // --- Rozmiar ---
    function dopasuj() {
      const pasek = zoom > 1 ? SZEROKOSC_PASKA() : 0, w = miejsce.clientWidth - pasek, h = miejsce.clientHeight - pasek; // widoczna czesc
      if (w <= 0 || h <= 0) return;
      const cale = Math.min(miejsce.clientWidth / KOLUMNY, miejsce.clientHeight / WIERSZE);
      pole = (cale >= 16 && !toMaly() ? Math.floor(cale / 2) * 2 : Math.floor(cale * 10) / 10) * zoom;
      const gestosc = devicePixelRatio || 1;
      bok = Math.min(64, 16 * Math.max(1, Math.ceil((pole * gestosc) / 16 - 0.2)));
      if (obraz.width !== KOLUMNY * bok) Object.assign(obraz, { width: KOLUMNY * bok, height: WIERSZE * bok });
      const [szer, wys] = [pole * KOLUMNY, pole * WIERSZE];
      const wGranicach = (v, okno, calosc) => (calosc <= okno ? (okno - calosc) / 2 : Math.max(okno - calosc, Math.min(0, v)));
      przes = { x: wGranicach(przes.x, w, szer), y: wGranicach(przes.y, h, wys) };
      Object.assign(obraz.style, { width: szer + 'px', height: wys + 'px', left: Math.round(przes.x) + 'px', top: Math.round(przes.y) + 'px' });
      pionowy.ustaw(zoom > 1, h / wys, -przes.y / wys);
      poziomy.ustaw(zoom > 1, w / szer, -przes.x / szer);
      odswiez();
    }
    // Przesuwa widok o tyle pol.
    function przesun(kolumn, wierszy) {
      przes.x -= kolumn * pole;
      przes.y -= wierszy * pole;
      dopasuj();
    }
    // Ktora czesc planszy (0-1) ma byc przy lewym i gornym brzegu. null: bez zmian.
    function ustawPrzesuniecie(x, y) {
      if (x !== null) przes.x = -x * pole * KOLUMNY;
      if (y !== null) przes.y = -y * pole * WIERSZE;
      dopasuj();
    }
    const toMaly = () => miejsce.clientWidth < 600;
    new ResizeObserver(dopasuj).observe(miejsce);

    // Powieksza tak, zeby punkt strony (cx, cy) zostal na miejscu.
    function powieksz(nowy, cx, cy) {
      const r = miejsce.getBoundingClientRect(), stare = pole;
      const [px, py] = [(cx - r.left - przes.x) / stare, (cy - r.top - przes.y) / stare];
      const stary = zoom;
      zoom = Math.max(1, Math.min(NAJWIEKSZE, nowy));
      if (zoom < 1.05) zoom = 1; // bez paskow, gdy widac prawie wszystko
      if ((stary > 1) !== (zoom > 1)) zdarzenia.powiekszenie();
      dopasuj(); // nowy rozmiar pola
      przes = { x: cx - r.left - px * pole, y: cy - r.top - py * pole };
      dopasuj(); // i przesuniecie w granicach
    }

    // --- Rysowanie ---
    function odswiez() {
      if (trzebaRysowac) return;
      trzebaRysowac = true;
      requestAnimationFrame(() => { trzebaRysowac = false; rysuj(); });
    }
    const obrys = (x, y, w, h, kolor, grubosc = Math.max(2, bok / 12)) => { ctx.strokeStyle = kolor; ctx.lineWidth = grubosc; ctx.strokeRect(x * bok + grubosc / 2, y * bok + grubosc / 2, w * bok - grubosc, h * bok - grubosc); };
    // Oba konce przejscia maja ten sam numer i kolor, a przejscie bez drugiego konca znak zapytania. W grze tego nie widac.
    function oznaczPrzejscie(c, znak, px, py, b) {
      const nr = PRZEJSCIA.indexOf(znak);
      if (nr < 0) return;
      const jest = stan.projekt.gdzie(para(PRZEJSCIA, znak)).length > 0, d = Math.round(b * 0.58), g = Math.max(1, Math.round(b / 16));
      c.fillStyle = c.strokeStyle = jest ? KOLORY_PAR[nr >> 1] : BEZ_PARY;
      c.lineWidth = g;
      c.strokeRect(px + g / 2, py + g / 2, b - g, b - g);
      c.fillRect(px + b - d, py + b - d, d, d);
      c.fillStyle = jest ? '#000000' : '#ffffff';
      Object.assign(c, { font: `700 ${d}px Tahoma, sans-serif`, textAlign: 'center', textBaseline: 'middle' });
      c.fillText(jest ? (nr >> 1) + 1 : '?', px + b - d / 2, py + b - d * 0.45);
    }
    function rysuj() {
      const { projekt } = stan, { poziom, wiersze } = projekt, motyw = poziom.motyw || 0;
      wiersze.forEach((w, y) => [...w].forEach((z, x) => { polePlanszy(ctx, z, x, y, motyw, x * bok, y * bok, bok); oznaczPrzejscie(ctx, z, x * bok, y * bok, bok); }));
      ctx.fillStyle = 'rgba(200, 215, 240, 0.13)';
      for (let x = 1; x < KOLUMNY; x++) ctx.fillRect(x * bok, 0, 1, WIERSZE * bok);
      for (let y = 1; y < WIERSZE; y++) ctx.fillRect(0, y * bok, KOLUMNY * bok, 1);
      if (stan.lustro) { ctx.fillStyle = 'rgba(127, 244, 255, 0.55)'; ctx.fillRect((KOLUMNY / 2) * bok - 1, 0, 2, WIERSZE * bok); }
      if (ramka) {
        const { a, b } = ramka;
        for (let y = Math.min(a.y, b.y); y <= Math.max(a.y, b.y); y++) for (let x = Math.min(a.x, b.x); x <= Math.max(a.x, b.x); x++) {
          if (x === a.x || x === b.x || y === a.y || y === b.y) { ctx.globalAlpha = 0.75; polePlanszy(ctx, znakKlocka(stan.klocek), x, y, motyw, x * bok, y * bok, bok); ctx.globalAlpha = 1; }
        }
      }
      if (zaznaczenie) {
        const { x0, y0, x1, y1 } = zaznaczenie, { dx, dy } = przenosi || { dx: 0, dy: 0 };
        if (dx || dy) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) polePlanszy(ctx, wiersze[y][x], x + dx, y + dy, motyw, (x + dx) * bok, (y + dy) * bok, bok);
        obrys(x0 + dx, y0 + dy, x1 - x0 + 1, y1 - y0 + 1, '#ffffff');
        ctx.setLineDash([bok / 4, bok / 4]); obrys(x0 + dx, y0 + dy, x1 - x0 + 1, y1 - y0 + 1, '#000080'); ctx.setLineDash([]);
      }
      if (nad && !ramka) obrys(nad.x, nad.y, 1, 1, '#ffffff');
      if (stan.kursor) {
        ctx.globalAlpha = 0.85; kafelNa(ctx, 'robot-dol0', kursor.x * bok, kursor.y * bok, bok); ctx.globalAlpha = 1;
        obrys(kursor.x, kursor.y, 1, 1, '#ffe14d');
      }
      if (performance.now() < znaczoneDo) {
        if (performance.now() % 600 < 380) for (const p of znaczone) if (p.pokoj === projekt.pokoj) obrys(p.x, p.y, 1, 1, '#ff6a55', bok / 6);
        odswiez();
      }
    }
    const znakKlocka = (k) => k.znak ?? k.pary[0];

    function rysujLupe({ x, y }, cx, cy) {
      const l = szklo.getContext('2d'), { projekt } = stan, motyw = projekt.poziom.motyw || 0;
      l.fillStyle = '#808080'; l.fillRect(0, 0, LUPA, LUPA);
      for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) {
        const z = projekt.pole(x + a, y + b);
        if (z === undefined) continue;
        const stawiane = !a && !b && ['pedzel', 'gumka', 'wypelnij'].includes(stan.narzedzie), px = (a + 1) * LUPA_POLE, py = (b + 1) * LUPA_POLE;
        polePlanszy(l, stawiane ? znakKlocka(aktywny()) : z, x + a, y + b, motyw, px, py, LUPA_POLE);
        if (!stawiane) oznaczPrzejscie(l, z, px, py, LUPA_POLE);
      }
      l.strokeStyle = '#ffe14d'; l.lineWidth = 3; l.strokeRect(LUPA_POLE + 1.5, LUPA_POLE + 1.5, LUPA_POLE - 3, LUPA_POLE - 3);
      okienko.hidden = false;
      const [w, h] = [okienko.offsetWidth, okienko.offsetHeight], nadPalcem = cy - h - 46;
      okienko.style.left = Math.max(2, Math.min(innerWidth - w - 2, nadPalcem < 2 ? (cx > innerWidth / 2 ? cx - w - 50 : cx + 50) : cx - w / 2)) + 'px';
      okienko.style.top = Math.max(2, nadPalcem) + 'px';
    }

    // --- Stawianie ---
    let gumuje = false; // prawy przycisk myszy
    const aktywny = () => (gumuje || stan.narzedzie === 'gumka' ? PUSTE : stan.klocek);
    function maluj({ x, y }) {
      const { projekt } = stan, klocek = aktywny(), udane = projekt.postaw(klocek, x, y);
      if (stan.lustro && !klocek.jeden && !klocek.pary) projekt.postaw(klocek, KOLUMNY - 1 - x, y);
      zdarzenia.postawiono(klocek, udane || klocekZnaku(projekt.pole(x, y)) === klocek);
      odswiez();
    }
    function linia(a, b) { // bez dziur, gdy wskaznik przeskoczy kilka pol
      if (aktywny().pary) return; // pary stawia sie po jednym
      const kroki = Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y), 1);
      for (let i = 1; i <= kroki; i++) maluj({ x: Math.round(a.x + ((b.x - a.x) * i) / kroki), y: Math.round(a.y + ((b.y - a.y) * i) / kroki) });
    }

    // --- Wskaznik ---
    const palce = new Map(); // id -> [x, y]
    let gest = null;         // {id, od, ostatnie, tryb: 'czeka' | 'rysuje' | 'celuje', zegar, palec}
    let szczypta = null;     // {odleglosc, zoom, srodek}
    let ciagnie = null;      // [x, y]: plansza przesuwana srodkowym przyciskiem albo ze spacja
    let spacja = false;
    const reka = () => { miejsce.style.cursor = ciagnie ? 'grabbing' : spacja && zoom > 1 ? 'grab' : ''; };
    miejsce.addEventListener('keydown', (e) => { if (e.key === ' ' && !stan.kursor) { e.preventDefault(); spacja = true; reka(); } });
    miejsce.addEventListener('keyup', (e) => { if (e.key === ' ') { spacja = false; reka(); } });
    miejsce.addEventListener('blur', () => { spacja = false; reka(); });

    function polePod(cx, cy, zCiagniecia = false) {
      const r = obraz.getBoundingClientRect(), x = Math.floor((cx - r.left) / pole), y = Math.floor((cy - r.top) / pole);
      if (zCiagniecia) return { x: Math.max(0, Math.min(KOLUMNY - 1, x)), y: Math.max(0, Math.min(WIERSZE - 1, y)) };
      return x >= 0 && y >= 0 && x < KOLUMNY && y < WIERSZE ? { x, y } : null;
    }
    const wZaznaczeniu = ({ x, y }) => zaznaczenie && x >= zaznaczenie.x0 && x <= zaznaczenie.x1 && y >= zaznaczenie.y0 && y <= zaznaczenie.y1;

    miejsce.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.pad, .przewijak')) return;
      e.preventDefault();
      miejsce.focus({ preventScroll: true });
      palce.set(e.pointerId, [e.clientX, e.clientY]);
      miejsce.setPointerCapture(e.pointerId);
      if (palce.size === 2) { przerwij(); zacznijSzczypte(); return; }
      if (!gest && (e.button === 1 || spacja)) { ciagnie = [e.clientX, e.clientY]; reka(); return; }
      if (gest || szczypta || (e.button && e.button !== 2)) return;
      const p = polePod(e.clientX, e.clientY);
      if (!p) { zaznaczenie = null; odswiez(); return; }
      gumuje = e.button === 2;
      const palec = toPalec(e), { narzedzie } = stan;
      gest = { id: e.pointerId, od: p, ostatnie: p, tryb: 'rysuje', palec };
      nad = p;
      stan.projekt.zacznij();
      if (gumuje || narzedzie === 'pedzel' || narzedzie === 'gumka') {
        if (palec) { gest.tryb = 'czeka'; gest.zegar = setTimeout(() => { if (gest?.tryb === 'czeka') gest.tryb = 'celuje'; }, CELUJE_PO_MS); } else maluj(p);
      } else if (narzedzie === 'prostokat') ramka = { a: p, b: p };
      else if (narzedzie === 'zaznacz') { if (wZaznaczeniu(p)) przenosi = { od: p, dx: 0, dy: 0 }; else zaznaczenie = { x0: p.x, y0: p.y, x1: p.x, y1: p.y }; }
      if (palec) rysujLupe(p, e.clientX, e.clientY);
      odswiez();
    });

    miejsce.addEventListener('pointermove', (e) => {
      if (palce.has(e.pointerId)) palce.set(e.pointerId, [e.clientX, e.clientY]);
      if (szczypta) { ruchSzczypty(); return; }
      if (ciagnie) {
        przes.x += e.clientX - ciagnie[0];
        przes.y += e.clientY - ciagnie[1];
        ciagnie = [e.clientX, e.clientY];
        dopasuj();
        return;
      }
      const p = polePod(e.clientX, e.clientY, Boolean(gest));
      if (!gest || e.pointerId !== gest.id) {
        if (!toPalec(e) && (p?.x !== nad?.x || p?.y !== nad?.y)) { nad = p; zdarzenia.ruch(p); odswiez(); }
        return;
      }
      if (p.x === gest.ostatnie.x && p.y === gest.ostatnie.y) { if (gest.palec) rysujLupe(p, e.clientX, e.clientY); return; }
      const { narzedzie } = stan;
      nad = p;
      if (gumuje || narzedzie === 'pedzel' || narzedzie === 'gumka') {
        if (gest.tryb === 'czeka') { gest.tryb = 'rysuje'; maluj(gest.od); }
        if (gest.tryb === 'rysuje') linia(gest.ostatnie, p);
      } else if (ramka) ramka.b = p;
      else if (przenosi) Object.assign(przenosi, { dx: p.x - przenosi.od.x, dy: p.y - przenosi.od.y });
      else if (narzedzie === 'zaznacz') zaznaczenie = { x0: Math.min(gest.od.x, p.x), y0: Math.min(gest.od.y, p.y), x1: Math.max(gest.od.x, p.x), y1: Math.max(gest.od.y, p.y) };
      gest.ostatnie = p;
      if (gest.palec) rysujLupe(p, e.clientX, e.clientY);
      zdarzenia.ruch(p);
      odswiez();
    });

    function puszczony(e) {
      palce.delete(e.pointerId);
      if (ciagnie) { ciagnie = null; reka(); return; }
      if (szczypta) { if (!palce.size) szczypta = null; return; }
      if (!gest || e.pointerId !== gest.id) return;
      if (e.type === 'pointercancel') { przerwij(); return; }
      const { ostatnie: p, tryb } = gest, { projekt, narzedzie, klocek } = stan;
      clearTimeout(gest.zegar);
      if (tryb !== 'rysuje') maluj(p);
      else if (ramka) { projekt.prostokat(klocek, ramka.a, ramka.b); if (stan.lustro) projekt.prostokat(klocek, { ...ramka.a, x: KOLUMNY - 1 - ramka.a.x }, { ...ramka.b, x: KOLUMNY - 1 - ramka.b.x }); }
      else if (przenosi) {
        const { dx, dy } = przenosi, z = zaznaczenie;
        if (dx || dy) { projekt.przenies(z, dx, dy); zaznaczenie = { x0: Math.max(0, z.x0 + dx), y0: Math.max(0, z.y0 + dy), x1: Math.min(KOLUMNY - 1, z.x1 + dx), y1: Math.min(WIERSZE - 1, z.y1 + dy) }; }
      } else if (narzedzie === 'wypelnij' && !gumuje) projekt.wypelnij(klocek, p.x, p.y);
      koniecGestu(e);
      projekt.zakoncz();
    }
    function koniecGestu(e) {
      clearTimeout(gest?.zegar);
      if (!e || gest?.palec) nad = null;
      gest = ramka = przenosi = null;
      gumuje = false;
      okienko.hidden = true;
      odswiez();
    }
    // Drugi palec albo przerwany gest: to, co juz narysowane, znika.
    function przerwij() { if (!gest) return; koniecGestu(); stan.projekt.anuluj(); }
    miejsce.addEventListener('pointerup', puszczony);
    miejsce.addEventListener('pointercancel', puszczony);
    miejsce.addEventListener('pointerleave', () => { if (!gest) { nad = null; zdarzenia.ruch(null); odswiez(); } });
    miejsce.addEventListener('contextmenu', (e) => e.preventDefault());
    // Kolko przybliza, a z Shiftem albo w bok (gladzik) przesuwa.
    miejsce.addEventListener('wheel', (e) => { e.preventDefault(); if (e.deltaX || e.shiftKey) { przesun((e.deltaX || e.deltaY) / pole, e.shiftKey ? 0 : e.deltaY / pole); return; } powieksz(zoom * (e.deltaY < 0 ? 1.25 : 0.8), e.clientX, e.clientY); }, { passive: false });

    const dwaPalce = () => { const [[x0, y0], [x1, y1]] = [...palce.values()]; return { odleglosc: Math.max(20, Math.hypot(x1 - x0, y1 - y0)), srodek: [(x0 + x1) / 2, (y0 + y1) / 2] }; };
    function zacznijSzczypte() { szczypta = { ...dwaPalce(), zoom }; }
    function ruchSzczypty() {
      if (palce.size < 2) return;
      const { odleglosc, srodek } = dwaPalce();
      przes.x += srodek[0] - szczypta.srodek[0];
      przes.y += srodek[1] - szczypta.srodek[1];
      szczypta.srodek = srodek;
      powieksz((szczypta.zoom * odleglosc) / szczypta.odleglosc, ...srodek);
    }

    return {
      odswiez, dopasuj, kursor,
      get zaznaczenie() { return zaznaczenie; },
      odznacz() { zaznaczenie = null; odswiez(); },
      przelaczPowiekszenie() { const r = miejsce.getBoundingClientRect(); powieksz(zoom > 1 ? 1 : 2, r.left + r.width / 2, r.top + r.height / 2); return zoom > 1; },
      get powiekszona() { return zoom > 1; },
      // Kursor z robotem, sterowany klawiszami albo krzyzakiem na ekranie.
      przesunKursor(dx, dy) {
        kursor.x = Math.max(0, Math.min(KOLUMNY - 1, kursor.x + dx));
        kursor.y = Math.max(0, Math.min(WIERSZE - 1, kursor.y + dy));
        if (zoom > 1) { // plansza jedzie za kursorem
          const w = miejsce.clientWidth, h = miejsce.clientHeight;
          przes = { x: w / 2 - (kursor.x + 0.5) * pole, y: h / 2 - (kursor.y + 0.5) * pole };
          dopasuj();
        }
        zdarzenia.ruch(kursor);
        odswiez();
      },
      postawKursorem(gumka = false) { gumuje = gumka; stan.projekt.zacznij(); maluj(kursor); stan.projekt.zakoncz(); gumuje = false; },
      // Pokazuje pola, migajaca czerwona ramka przez kilka sekund.
      pokazPola(pola) { znaczone = pola; znaczoneDo = performance.now() + 4500; odswiez(); },
    };
  }

  // Pasek przewijania w stylu reszty okna. krok(pol): strzalka albo klikniecie obok uchwytu, na(ulamek): przeciagniety uchwyt.
  const SZEROKOSC_PASKA = () => (Robbo.edytor.naDotyk() ? 28 : 18);
  function przewijak(kierunek, krok, na) {
    const pion = kierunek === 'pion', uchwyt = el('div.uchwyt.g95'), tor = el('div.tor', {}, uchwyt);
    const strzalka = (znak, ile) => el('button.g95', { type: 'button', tabIndex: -1, 'aria-hidden': 'true', onclick: () => krok(ile) }, znak);
    const element = el(`div.przewijak.${kierunek}`, { hidden: true }, strzalka(pion ? '▲' : '◀', -2), tor, strzalka(pion ? '▼' : '▶', 2));
    let widac = 1, chwyt = null; // jaka czesc planszy widac i gdzie zlapano uchwyt
    const miejsceNaTorze = (e) => { const r = tor.getBoundingClientRect(); return pion ? (e.clientY - r.top) / r.height : (e.clientX - r.left) / r.width; };
    tor.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      const u = uchwyt.getBoundingClientRect(), t = tor.getBoundingClientRect(), od = pion ? (u.top - t.top) / t.height : (u.left - t.left) / t.width, p = miejsceNaTorze(e);
      chwyt = p >= od && p <= od + widac ? p - od : widac / 2; // klikniecie obok uchwytu ustawia go pod wskaznikiem
      tor.setPointerCapture(e.pointerId);
      na(p - chwyt);
    });
    tor.addEventListener('pointermove', (e) => { if (chwyt !== null) na(miejsceNaTorze(e) - chwyt); });
    for (const koniec of ['pointerup', 'pointercancel']) tor.addEventListener(koniec, () => { chwyt = null; });
    return {
      element,
      ustaw(jest, czesc, od) {
        widac = Math.min(1, czesc);
        element.hidden = !jest;
        Object.assign(uchwyt.style, pion ? { height: widac * 100 + '%', top: Math.max(0, od) * 100 + '%' } : { width: widac * 100 + '%', left: Math.max(0, od) * 100 + '%' });
      },
    };
  }

  Robbo.edytor = { ...Robbo.edytor, zbudujDeske, naDotyk: () => udawany || matchMedia('(pointer: coarse)').matches };
})();
