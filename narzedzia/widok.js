// Tester widokow: index.html?debug=view albo edytor.html?debug=view pokazuje gre w ramce o wybranym rozmiarze.
// Musi byc pierwszym skryptem strony, bo zatrzymuje wczytywanie reszty i sam buduje strone z ramka.
// Wybor zostaje w adresie, wiec przezywa odswiezenie i mozna go komus wyslac. Bez ?debug=view nic nie robi.
(function () {
  'use strict';
  const adres = new URLSearchParams(location.search);
  if (adres.get('debug') !== 'view') return;
  window.stop();

  // [id, napis na przycisku, szerokosc, wysokosc, pelna nazwa], w pikselach strony, bez paskow przegladarki.
  // Telefony: najczesciej kupowane w 2026 roku i nowosci (A07 i Duo w przyblizeniu). Tablety: wedlug StatCounter, a do tego najmniejszy i najwiekszy iPad.
  const WIDOKI = {
    iPhone: [['iphone17', '17', 402, 874, 'iPhone 17 i 18 Pro'], ['iphone17max', 'Max', 440, 956, 'iPhone 17 i 18 Pro Max'], ['iphonese', 'SE', 375, 667, 'iPhone SE'], ['duo', 'Duo', 466, 678, 'iPhone Duo złożony'], ['duo2', 'Duo otwarty', 669, 951, 'iPhone Duo otwarty']],
    Android: [['s26', 'S26', 360, 780, 'Galaxy S26'], ['s26u', 'S26 Ultra', 412, 891, 'Galaxy S26 Ultra'], ['a07', 'A07', 360, 800, 'Galaxy A07'], ['pixel9', 'Pixel 9', 412, 924, 'Pixel 9']],
    iPad: [['ipadmini', 'mini', 744, 1133, 'iPad mini'], ['ipad97', '9,7″', 768, 1024, 'iPad 9,7″'], ['ipad102', '10,2″', 810, 1080, 'iPad 10,2″'], ['tablet', '11″', 820, 1180, 'iPad 11″'], ['ipadpro', 'Pro 13″', 1032, 1376, 'iPad Pro 13″']],
    Tablet: [['android7', 'Android 7-8″', 601, 1007, 'Mały tablet z Androidem'], ['android10', 'Android 10-11″', 800, 1280, 'Tablet z Androidem']],
    PC: [['laptop', 'Laptop', 1366, 768, 'Laptop'], ['fullhd', 'Full HD', 1920, 1080, 'Monitor Full HD'], ['szeroki', '21:9', 2560, 1080, 'Szeroki monitor'], ['okienko', 'Małe', 900, 640, 'Małe okno'], ['okno', 'Całe', 0, 0, 'Całe okno']],
  };
  const naPalec = (id) => !WIDOKI.PC.some(([k]) => k === id);
  const EKRANY = { // strona, na ktorej zaczyna sie gra w ramce
    'Od początku': 'index.html', Menu: 'index.html?scena=menu', Kampanie: 'index.html?scena=kampanie', Rekordy: 'index.html?scena=rekordy',
    Pomoc: 'index.html?scena=pomoc', 'Plansze graczy': 'index.html?scena=wlasne', 'Edytor plansz': 'edytor.html',
  };
  const wszystkie = Object.values(WIDOKI).flat();
  const strona = location.pathname.split('/').pop() || 'index.html';

  // --- Stan, zapisany w adresie ---
  const stan = { widok: adres.get('widok') || 's26', obrot: adres.has('obrot'), w: Number(adres.get('w')) || 1024, h: Number(adres.get('h')) || 600, palec: adres.has('mysz') ? false : null, ekran: '' };
  for (const k of ['debug', 'widok', 'obrot', 'w', 'h', 'mysz']) adres.delete(k);
  stan.ekran = strona + (String(adres) ? '?' + adres : '') + location.hash; // reszta adresu nalezy do gry
  function rozmiar() {
    if (stan.widok === 'okno') return [innerWidth, innerHeight, false];
    if (stan.widok === 'wlasny') return [stan.w, stan.h, false];
    const [id, , w, h] = wszystkie.find(([k]) => k === stan.widok) || wszystkie[0];
    return stan.obrot ? [h, w, naPalec(id)] : [w, h, naPalec(id)];
  }
  const palec = () => stan.palec ?? rozmiar()[2];
  function zapamietaj() {
    const [plik, reszta = ''] = stan.ekran.split('#')[0].split('?'), nowy = new URLSearchParams(reszta);
    nowy.set('debug', 'view');
    nowy.set('widok', stan.widok);
    if (stan.obrot) nowy.set('obrot', '');
    if (stan.widok === 'wlasny') { nowy.set('w', stan.w); nowy.set('h', stan.h); }
    if (stan.palec === false) nowy.set('mysz', '');
    try { history.replaceState(null, '', `${plik}?${String(nowy).replace(/=(?=&|$)/g, '')}`); } catch { /* strona otwarta z dysku */ }
  }

  // --- Strona ---
  document.documentElement.innerHTML = `<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Robbo: podgląd widoku</title><style>
    html, body { margin: 0; height: 100%; overflow: hidden; background: #2a2e3c; color: #e8ebf5; font: 14px/1.4 "Segoe UI", system-ui, sans-serif; }
    #stol { position: fixed; inset: 0; }
    iframe { position: absolute; border: 0; background: #000; transform-origin: 0 0; } .ramka iframe { outline: 10px solid #0b0d14; border-radius: 2px; }
    #uchwyt { position: fixed; z-index: 4; top: 14px; right: 14px; width: 30px; height: 30px; padding: 0; border: 1px solid #5c80e0; border-radius: 4px; background: #20263f; color: #ffe14d; font: 700 16px/1 system-ui, sans-serif; cursor: pointer; opacity: 0.4; }
    #uchwyt:hover, #uchwyt:focus-visible, .otwarte #uchwyt { opacity: 1; }
    #menu { position: fixed; z-index: 3; top: 8px; right: 8px; width: 336px; box-sizing: border-box; display: grid; gap: 5px; padding: 10px; border: 1px solid #5c80e0; border-radius: 6px; background: #14192cf2; font-size: 13px; line-height: 1.3; } #menu[hidden] { display: none; }
    .wiersz { display: flex; align-items: center; gap: 6px; } .teraz { height: 28px; padding-right: 36px; font-weight: 600; } .teraz span { font-weight: 400; }
    #menu button, input[type=number] { height: 28px; box-sizing: border-box; padding: 0 8px; border: 1px solid #45507a; border-radius: 4px; background: #20263f; color: inherit; font: inherit; } #menu button { flex: 1; cursor: pointer; } #menu button:hover { border-color: #7ff4ff; } #menu button[aria-pressed=true] { background: #ffe14d; border-color: #ffe14d; color: #14161f; }
    .typ { display: grid; grid-template-columns: 50px 1fr; align-items: center; } .typ > span { color: #a7aec8; } .typ div { display: flex; gap: 4px; } #menu .typ button { flex: 1 1 auto; height: 25px; padding: 0 5px; font-size: 12px; white-space: nowrap; } .ekrany { align-items: start; } .ekrany > span { line-height: 25px; } .ekrany div { flex-wrap: wrap; }
    input[type=number] { width: 66px; } .wiersz span { color: #a7aec8; }
    .dol { justify-content: space-between; } #menu .dol button { flex: none; height: 25px; font-size: 12px; } .pamiec { display: grid; gap: 5px; }  </style></head><body><div id="stol"><iframe title="Podgląd" allow="fullscreen; autoplay; clipboard-write"></iframe></div><button id="uchwyt" type="button"></button><div id="menu"></div></body>`;
  const stol = document.getElementById('stol'), ramka = stol.firstChild, uchwyt = document.getElementById('uchwyt'), menu = document.getElementById('menu');
  // Menu i jego przycisk sa zawsze w prawym gornym rogu, na wierzchu, a otwiera je i zamyka tylko ten przycisk.
  // Ramka jest jak najblizej 100%, a jej wielkosc i miejsce nie zaleza od tego, czy menu jest otwarte.
  // Stoi na srodku miejsca na lewo od menu, a gdy sie tam nie miesci, przy lewym brzegu, wiec menu zaslania jak najmniej.
  const ZAPAS = 24, PANEL = 352, KLUCZ = 'robbo-widok-menu';
  let skala = 1, otwarte = true;
  try { otwarte = sessionStorage.getItem(KLUCZ) !== 'zamkniete'; } catch { /* pamiec zablokowana */ }

  function dopasuj() {
    const [w, h] = rozmiar(), wOknie = stan.widok === 'okno';
    skala = wOknie ? 1 : Math.min(1, (innerWidth - ZAPAS) / w, (innerHeight - ZAPAS) / h);
    const wolne = innerWidth - PANEL - ZAPAS / 2 - w * skala, lewo = wOknie ? 0 : ZAPAS / 2 + Math.max(0, wolne / 2);
    stol.classList.toggle('ramka', !wOknie);
    Object.assign(ramka.style, { width: w + 'px', height: h + 'px', left: Math.round(lewo) + 'px', top: Math.round((innerHeight - h * skala) / 2) + 'px', transform: skala < 1 ? `scale(${skala})` : '' });
  }

  function wczytaj() {
    const [plik, hasz] = stan.ekran.split('#'), znak = plik.includes('?') ? '&' : '?';
    ramka.src = plik + (palec() ? znak + 'telefon' : '') + (hasz ? '#' + hasz : '');
  }
  // Zmiana rozmiaru dziala jak obrocenie telefonu, wiec gra trwa dalej. Od nowa zaczyna sie tylko, gdy zmienia sie mysz na palec.
  function zmien(co, zPalcem = palec()) {
    Object.assign(stan, co);
    ulozWszystko();
    zapamietaj();
    if (palec() !== zPalcem || 'ekran' in co) wczytaj();
  }
  function ulozWszystko() {
    dopasuj();
    menu.hidden = !otwarte;
    document.body.classList.toggle('otwarte', otwarte);
    uchwyt.textContent = otwarte ? '×' : '⛶';
    uchwyt.title = otwarte ? 'Zamknij menu widoku' : 'Otwórz menu widoku';
    uchwyt.setAttribute('aria-label', uchwyt.title);
    uchwyt.setAttribute('aria-expanded', otwarte);
    if (otwarte) wypelnijMenu();
  }

  // --- Pamiec gry: zeby zobaczyc wszystko jak za pierwszym razem ---
  const PRZEDROSTEK = 'robbo-remake.';
  let pytaOPamiec = false;
  function wyczyscPamiec(zPlanszami) {
    pytaOPamiec = false;
    // Najpierw pusta ramka, bo gra i edytor zapisuja sie jeszcze przy zamykaniu.
    ramka.addEventListener('load', () => {
      try { for (const k of Object.keys(localStorage)) if (k.startsWith(PRZEDROSTEK) && (zPlanszami || k !== PRZEDROSTEK + 'wlasne')) localStorage.removeItem(k); } catch { /* pamiec zablokowana */ }
      ulozWszystko();
      wczytaj();
    }, { once: true });
    ramka.src = 'about:blank';
  }
  const pytaj = (tak) => () => { pytaOPamiec = tak; ulozWszystko(); };
  const pytanie = () => el('div', { className: 'pamiec' }, 'Skasować zapisane gry, rekordy i ustawienia w tej przeglądarce? Tego nie da się cofnąć.',
    guzik('Skasuj, ale zostaw plansze z edytora', null, () => wyczyscPamiec(false)), guzik('Skasuj wszystko', null, () => wyczyscPamiec(true)), guzik('Nie kasuj', null, pytaj(false)));

  // --- Menu ---
  function el(nazwa, wlasnosci, ...dzieci) { const e = Object.assign(document.createElement(nazwa), wlasnosci); e.append(...dzieci); return e; }
  function guzik(napis, wybrany, onclick) { const b = el('button', { type: 'button', onclick }, napis); if (wybrany !== null) b.setAttribute('aria-pressed', wybrany); return b; }
  const wiersz = (...co) => el('div', { className: 'wiersz' }, ...co);
  // Cale menu ma sie miescic bez suwaka, a wszystkie urzadzenia maja byc widoczne naraz, po jednym wierszu na typ.
  function wypelnijMenu() {
    const [w, h] = rozmiar(), nazwaWidoku = wszystkie.find(([id]) => id === stan.widok)?.[4] || 'Własny rozmiar', swoj = stan.widok === 'wlasny';
    const urzadzenia = Object.entries(WIDOKI).map(([typ, lista]) => el('div', { className: 'typ' }, el('span', {}, typ), el('div', {}, ...lista.map(([id, napis, a, b, nazwa]) => {
      const g = guzik(napis, id === stan.widok, () => { zmien({ widok: id, palec: null, obrot: stan.obrot && naPalec(id) }); ramka.focus(); });
      g.title = a ? `${nazwa}, ${a} × ${b}` : nazwa;
      g.dataset.id = id;
      return g;
    }))));
    const liczba = (k, teraz) => el('input', { type: 'number', min: 200, max: 4000, value: teraz, ariaLabel: k === 'w' ? 'Szerokość' : 'Wysokość', onchange: (e) => zmien({ widok: 'wlasny', palec: palec(), obrot: false, w, h, [k]: Math.max(200, Math.min(4000, Number(e.target.value) || teraz)) }) });
    // Klikniecie zawsze wczytuje ekran od nowa, takze ten juz wybrany.
    const ekrany = el('div', { className: 'typ ekrany' }, el('span', {}, 'Ekran'), el('div', {}, ...Object.entries(EKRANY).map(([n, plik]) => guzik(n, plik === stan.ekran, () => zmien({ ekran: plik })))));
    const zPalcem = el('input', { type: 'checkbox', checked: palec(), onchange: () => zmien({ palec: zPalcem.checked }) });
    const obroc = guzik('Obróć', stan.obrot, () => (swoj ? zmien({ w: h, h: w }) : zmien({ obrot: !stan.obrot })));
    obroc.className = 'obroc';
    menu.replaceChildren(el('div', { className: 'wiersz teraz' }, nazwaWidoku, el('span', {}, stan.widok === 'okno' ? '' : `w skali ${Math.round(skala * 100)}%`)), ...urzadzenia,
      wiersz(obroc, liczba('w', w), '×', liczba('h', h)),
      ekrany,
      el('div', { className: 'wiersz dol' }, el('label', { className: 'wiersz', title: 'Kliknięcie to stuknięcie, przeciągnięcie to przesunięcie' }, zPalcem, 'mysz działa jak palec'), guzik('Wyczyść pamięć', null, pytaj(true))));
    if (pytaOPamiec) menu.replaceChildren(el('div', { className: 'wiersz teraz' }, 'Pamięć gry'), pytanie());
  }

  uchwyt.addEventListener('click', () => {
    otwarte = !otwarte;
    pytaOPamiec = false;
    try { sessionStorage.setItem(KLUCZ, otwarte ? 'otwarte' : 'zamkniete'); } catch { /* pamiec zablokowana */ } // odswiezenie strony go nie otwiera
    ulozWszystko();
    if (!otwarte) ramka.focus();
  });
  addEventListener('resize', ulozWszystko);
  ramka.addEventListener('load', () => ramka.focus());

  ulozWszystko();
  zapamietaj();
  wczytaj();
})();
