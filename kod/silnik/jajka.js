// Ostatni sekret: za kazdy znaleziony zart kura znosi inna pisanke, a pisanka sama wskakuje do wytlaczanki
// za szklanka. Pelna wytlaczanka chowa dyplom. Scenka gra tylko na biurku w poziomie, a do tego czasu czeka.
(function () {
  'use strict';
  const Robbo = (window.Robbo = window.Robbo || {});
  const { dzwiek, petla, wygaszacz, impreza, pamiec, ustawienia, plotno, pisanki, zakres, krzywe, miedzy } = Robbo;
  const { SEKRETY } = pisanki;
  const spokojnie = matchMedia('(prefers-reduced-motion: reduce)').matches, pionowo = matchMedia('(orientation: portrait)');

  const stan = { znalezione: [], wlozone: [], loga: [], data: null, ...pamiec.jajka() };
  // Pisanki za zarty, ktore od tamtej pory sie zmienily, znikaja raz z wytlaczanki i trzeba je znalezc od nowa (razem z dyplomem).
  const WERSJA = 2, ZMIENIONE = ['nuda', 'ufo', 'kawa', 'wygaszacz'];
  if (stan.wersja !== WERSJA) {
    const zostaja = (lista) => lista.filter((n) => !ZMIENIONE.includes(n)), mial = stan.znalezione.length;
    Object.assign(stan, { wersja: WERSJA, znalezione: zostaja(stan.znalezione), wlozone: zostaja(stan.wlozone) });
    if (stan.wlozone.length < SEKRETY.length) Object.assign(stan, { data: null, otwarta: false });
    if (mial) pamiec.zapiszJajka(stan);
  }
  let probne = false; // proba z adresu (start.js) nie rusza zapisanego stanu
  const zapisz = () => { if (!probne) pamiec.zapiszJajka(stan); };
  const pelna = () => stan.wlozone.length === SEKRETY.length;
  const KURA_PO_MS = 2500; // tyle spokoju potrzebuje kura, zanim wejdzie
  let ostatnieMs = 0;      // kiedy cos sie ostatnio dzialo: nowy sekret, poprzednia wizyta, zart albo schowane biurko

  function znajdz(nazwa) {
    if (stan.znalezione.includes(nazwa)) return;
    stan.znalezione.push(nazwa);
    ostatnieMs = performance.now();
    zapisz();
  }

  // --- Biurko. Wspolrzedne sa w pikselach gry od lewego gornego rogu obrazu gry ---
  const MIEJSCE = { x: 347, y: 262 }, SCENA = { x: 340, y: 186, w: 440, h: 106 };
  const ZIEMIA = 286 - SCENA.y, KURA_W = 33, PREDKOSC = 0.055; // px na ms
  let karton, kurnik, u; // [ctx, p] wytlaczanki i warstwy z kura
  let trwa = null;       // {nazwa, od, pierwsza, odglosy}
  let otwarcie = 0, przesuniecie = 0, uchyl = 0;

  function zbuduj({ rysunek, klikalny, u: jednostka }) {
    u = jednostka;
    karton = rysunek('jajka karton', 34, 24, { left: u(MIEJSCE.x), top: u(MIEJSCE.y) });
    kurnik = rysunek('jajka', SCENA.w, SCENA.h, { left: u(SCENA.x), top: u(SCENA.y), pointerEvents: 'none' });
    klikalny(karton[0].canvas, [['wytlaczanka', 0, 8, 29, 24]]);
    odrysuj();
    setInterval(pilnuj, 250);
  }

  function odrysuj() {
    const [ctx, p] = karton, widac = stan.wlozone.length > 0 || trwa?.widacKarton;
    ctx.canvas.style.visibility = widac ? '' : 'hidden';
    ctx.canvas.style.left = u(MIEJSCE.x + przesuniecie);
    ctx.clearRect(0, 0, 34, 24);
    if (widac) pisanki.wytlaczankaNaBiurku(p, otwarcie, stan.wlozone, uchyl);
  }

  // Pelna wytlaczanka podskakuje, jakby cos chcialo sie z niej wykluc, dopoki ktos do niej nie zajrzy.
  const SKOKI = [[0, 250, 4, 0], [290, 190, 2, 0], [950, 380, 8, 4], [1370, 170, 2, 0], [2300, 200, 3, 1]], SKOKI_MS = 3400; // [kiedy, jak dlugo, wysokosc, uchylenie wieka]
  let skacze = false, ostatniSkok = -1;
  const wierciSie = () => pelna() && !stan.otwarta && !otwarta && !trwa && widacBiurko();
  function skacz() {
    const { style } = karton[0].canvas, t = performance.now() % SKOKI_MS, nr = SKOKI.findIndex(([od, ile]) => t >= od && t < od + ile);
    skacze = wierciSie();
    const [od, ile, wysoko, wieko] = SKOKI[nr] || [0, 1, 0, 0], luk = skacze && nr >= 0 ? Math.sin(((t - od) / ile) * Math.PI) : 0;
    style.transform = luk ? `translateY(${(-luk * wysoko * 100) / 24}%) rotate(${(nr % 2 ? 1 : -1) * luk * 4}deg)` : '';
    if (nr !== ostatniSkok) { // wyladowala. Male podrygi sa bezglosne
      if (skacze && ostatniSkok >= 0 && SKOKI[ostatniSkok][2] > 2) dzwiek.graj('podskok');
      ostatniSkok = nr;
    }
    const nowe = Math.round(luk * wieko);
    if (nowe !== uchyl) { uchyl = nowe; odrysuj(); }
    if (skacze) requestAnimationFrame(skacz);
  }

  const widacBiurko = () => ustawienia.monitor && !document.hidden && !(Robbo.dotyk.jest && pionowo.matches);
  // Pisanki czekaja w kolejce (znalezione, ale jeszcze nie wlozone), az ktos patrzy na biurko i skonczy sie zart.
  function pilnuj() {
    if (wierciSie() && !skacze && !spokojnie) { skacze = true; requestAnimationFrame(skacz); }
    // W trakcie wygaszacza i imprezy przychodzi tylko pisanka za nie. Reszta czeka, az sie skoncza.
    const tylko = wygaszacz.aktywny ? 'wygaszacz' : impreza.trwa ? 'cd' : null;
    const nazwa = stan.znalezione.find((n) => !stan.wlozone.includes(n) && (!tylko || n === tylko));
    if (trwa || otwarta || !widacBiurko() || (tylko && !nazwa)) { ostatnieMs = performance.now(); return; }
    if (!nazwa || performance.now() - ostatnieMs < KURA_PO_MS) return;
    if (spokojnie) { wloz(nazwa); return; }
    trwa = { nazwa, od: performance.now(), pierwsza: !stan.wlozone.length, odglosy: new Set() };
    requestAnimationFrame(klatka);
  }

  function wloz(nazwa) {
    stan.wlozone.push(nazwa);
    if (pelna()) stan.data = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).toUpperCase();
    zapisz();
    odrysuj();
  }

  // Kura idzie w lewo albo w prawo. krok: ktora noga z przodu, siedzi: bez nog.
  function kura(p0, x, y, { wPrawo, krok = 0, siedzi, mruga, gdacze }) {
    const p = (a, b, w, h, kolor) => p0(wPrawo ? 2 * x + KURA_W - a - w : a, b, w, h, kolor);
    const [BIEL, CIEN, CZERWONY, DZIOB] = ['#f6f0e0', '#d8ccb0', '#e03c3c', '#ffb13d'], g = y - (krok ? 1 : 0), glowa = x + 4 - (krok ? 1 : 0);
    if (!siedzi) { p(x + 13 - krok * 2, y + 20, 1, 5, DZIOB); p(x + 12 - krok * 2, y + 24, 2, 1, DZIOB); p(x + 19 + krok * 2, y + 20, 1, 5, DZIOB); p(x + 18 + krok * 2, y + 24, 2, 1, DZIOB); }
    p(x + 7, g + 9, 20, 12, BIEL); p(x + 5, g + 11, 24, 8, BIEL); p(x + 26, g + 6, 6, 9, BIEL); p(x + 29, g + 5, 3, 3, CIEN); p(x + 13, g + 12, 11, 6, CIEN);
    p(glowa, g + 2, 9, 12, BIEL);
    for (const [dx, dy] of [[1, -2], [4, -3], [7, -2]]) p(glowa + dx, g + 2 + dy, 2, 3, CZERWONY);
    p(glowa + 2, g + 5, 2, mruga ? 1 : 2, '#10142a'); p(glowa - 4, g + 7, 4, 1, DZIOB); p(glowa - 4 + (gdacze ? 1 : 0), g + 8 + (gdacze ? 1 : 0), 3, 1, '#d88a1c'); p(glowa, g + 10, 2, 3, CZERWONY);
  }

  function raz(kiedy, t, dzwiekNazwa) { // odglos scenki, kazdy tylko raz
    const klucz = `${dzwiekNazwa} ${kiedy}`;
    if (t < kiedy || trwa.odglosy.has(klucz)) return;
    trwa.odglosy.add(klucz);
    dzwiek.graj(dzwiekNazwa);
  }

  function koniecScenki() {
    kurnik[0].clearRect(0, 0, SCENA.w, SCENA.h);
    trwa = null;
    otwarcie = przesuniecie = 0;
    odrysuj();
  }
  // Biurko zniklo w trakcie: scenka, ktorej nikt nie zobaczyl do konca, zagra jeszcze raz.
  document.addEventListener('visibilitychange', () => { if (document.hidden && trwa) koniecScenki(); });

  function klatka() {
    if (!trwa) return;
    if (!widacBiurko()) { koniecScenki(); return; }
    const [ctx, p] = kurnik, t = performance.now() - trwa.od;
    const rama = document.getElementById('rama'), piksel = parseFloat(rama.style.getPropertyValue('--piksel')) || 1;
    const prawa = Math.min(SCENA.w, (innerWidth - rama.getBoundingClientRect().left) / piksel - SCENA.x); // brzeg okna
    const postoj = Math.min(Robbo.dotyk.jest ? 44 : 88, prawa - KURA_W - 4), // na telefonie dalej na prawo jest przycisk bomby
      droga = (prawa - postoj) / PREDKOSC;
    // Kolejne chwile: doszla, usiadla, zniosla, odchodzi, wytlaczanka gotowa, jajko leci, wieko sie zamyka.
    const siada = droga + 250, znosi = siada + 1300, odchodzi = znosi + 450, otwiera = odchodzi + (trwa.pierwsza ? 1500 : 500), leci = otwiera + 450, wpada = leci + 950, koniec = Math.max(wpada + 700, odchodzi + droga);
    ctx.clearRect(0, 0, SCENA.w, SCENA.h);

    // Wytlaczanka: za pierwszym razem wsuwa sie od prawej, potem tylko podnosi wieko.
    trwa.widacKarton = !trwa.pierwsza || t > odchodzi;
    przesuniecie = trwa.pierwsza ? Math.round((1 - krzywe.wyhamuj(zakres((t - odchodzi) / 1300))) * (prawa + SCENA.x - MIEJSCE.x)) : 0;
    otwarcie = zakres((t - otwiera) / 300) * (1 - zakres((t - wpada - 250) / 250));
    if (t > wpada && !trwa.wlozona) { trwa.wlozona = true; wloz(trwa.nazwa); }
    odrysuj();

    const jx = postoj + 12, jy = ZIEMIA - 13; // tu lezy zniesiona pisanka
    if (t > znosi && t < leci) pisanki.pisankaNaBiurku(p, trwa.nazwa, jx + (t > odchodzi + 200 && t % 500 < 90 ? 1 : 0), jy, 10, 13);
    if (t >= leci && t < wpada) {
      const q = (t - leci) / (wpada - leci), nr = SEKRETY.indexOf(trwa.nazwa), cx = MIEJSCE.x - SCENA.x + 2 + (nr % 6) * 5, cy = MIEJSCE.y - SCENA.y + 9;
      const x = miedzy(jx, cx, q), y = miedzy(jy, cy, q) - Math.sin(q * Math.PI) * 48, maly = q > 0.8;
      for (let i = 1; i < 6; i++) { const w = q - i * 0.05; if (w > 0) p(Math.round(miedzy(jx, cx, w) + 5), Math.round(miedzy(jy, cy, w) - Math.sin(w * Math.PI) * 48 + 6), i < 3 ? 2 : 1, i < 3 ? 2 : 1, i % 2 ? '#ffffff' : '#ffe14d'); }
      pisanki.pisankaNaBiurku(p, trwa.nazwa, Math.round(x), Math.round(y), maly ? 5 : 10, maly ? 6 : 13);
    }
    if (t < odchodzi + droga) {
      const wraca = t > odchodzi, idzie = t < droga || wraca, siedzi = t > siada && t < znosi, steka = siedzi && t > siada + 500;
      const x = Math.round(t < droga ? miedzy(prawa, postoj, t / droga) : wraca ? postoj + (t - odchodzi) * PREDKOSC : postoj) + (steka && t % 80 < 40 ? 1 : 0);
      const skok = t > znosi && !wraca ? Math.round(Math.sin(zakres((t - znosi) / 300) * Math.PI) * 9) : 0;
      kura(p, x, ZIEMIA - 25 + (siedzi ? 4 : 0) - skok, { wPrawo: wraca, krok: idzie ? Math.floor(t / 130) % 2 : 0, siedzi, mruga: steka || t % 1700 < 100, gdacze: t % 900 < 200 });
    }
    raz(200, t, 'kura'); raz(siada + 500, t, 'kura'); raz(znosi, t, 'znosi'); raz(leci, t, 'jajkoLeci'); raz(wpada + 450, t, 'karton');
    if (trwa.pierwsza) raz(odchodzi, t, 'suniecie');

    if (t < koniec) { requestAnimationFrame(klatka); return; }
    koniecScenki();
  }

  // --- Otwarta wytlaczanka i dyplom, na wierzchu calej strony ---
  const zaslona = document.createElement('div');
  Object.assign(zaslona.style, { position: 'fixed', inset: '0', zIndex: 6, display: 'none', placeItems: 'center', background: 'rgba(4, 6, 16, 0.82)', touchAction: 'none', cursor: 'pointer' });
  const widok = plotno(236, 186), papier = plotno(336, 264); // pod dyplomem jest pasek na przyciski
  for (const c of [widok, papier]) { c.style.gridArea = '1 / 1'; zaslona.append(c); }
  let otwarta = null; // {od, dyplom: kiedy zaczal wypadac albo null, jajka, pyta, wybrany, odlozony, odrzucony}

  // Przyciski pod dyplomem: [x, napis, co robi]. Potwierdzenie lezy po drugiej stronie, zeby podwojne klikniecie nic nie skasowalo.
  const PRZYCISK = { y: 245, w: 128, h: 17 };
  const PRZYCISKI = [[36, 'I DESERVE IT', () => { otwarta.odlozony = true; }], [172, 'REJECT IT', () => Object.assign(otwarta, { pyta: true, wybrany: 1 })]];
  const PYTANIE = [[36, 'YES, SCRAMBLE THEM', odrzuc], [172, 'NO, KEEP MY EGGS', () => Object.assign(otwarta, { pyta: false, wybrany: 0 })]];
  const przyciski = () => (otwarta.pyta ? PYTANIE : PRZYCISKI);
  const nacisnij = (nr) => { dzwiek.graj('wybor'); przyciski()[nr][2](); };
  const widacDyplom = () => Boolean(otwarta?.dyplom && !otwarta.odlozony);

  // Gniecie dyplom, a potem pisanki rozbijaja sie po kolei, jak do jajecznicy. Zbiera sie je od nowa. Czasy w ms.
  const ZGNIATA_MS = 650, PEKA_OD = 850, PEKA_CO = 260, PEKA_MS = 1200, KARTKA_OD = PEKA_OD + SEKRETY.length * PEKA_CO + PEKA_MS, KONIEC_MS = KARTKA_OD + 3200;
  function odrzuc() {
    Object.assign(otwarta, { odrzucony: performance.now(), odglosy: 0, wskazana: null });
    dzwiek.graj('karton');
  }
  function kartka(ctx, t) { // t: ms od rozbicia ostatniej pisanki
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)'; ctx.fillRect(43, 107, 152, 46); ctx.fillStyle = '#ece6d0'; ctx.fillRect(41, 105, 152, 46);
    pisanki.drukSrodek(ctx, 'SMACZNEGO!', 117, 113, '#b0202c', 2);
    if (t > 700) pisanki.drukSrodek(ctx, 'THE CHICKEN SAW THAT.', 117, 136, '#6a6250');
  }
  function odNowa() {
    Object.assign(stan, { znalezione: [], wlozone: [], loga: [], data: null, otwarta: false });
    zapisz();
    schowaj();
    odrysuj();
  }

  function otworz() {
    if (otwarta || trwa || !stan.wlozone.length) return;
    petla.scena?.wTle?.(); // w trakcie poziomu wlacza pauze
    document.body.append(zaslona);
    zaslona.style.display = 'grid';
    otwarta = { od: performance.now(), dyplom: null, wybrany: 0, wskazana: null, wskazanaOd: 0 };
    dzwiek.graj('karton');
    requestAnimationFrame(rysujOtwarta);
  }
  function schowaj() {
    otwarta = null;
    zaslona.style.display = 'none';
  }
  // Klikniecie pisanki albo strzalka pokazuje jej opis. Puste gniazdo nic nie robi, a kazde inne miejsce zamyka wieko.
  function wskaz(nazwa) {
    Object.assign(otwarta, { wskazana: nazwa, wskazanaOd: performance.now() });
    dzwiek.graj('wybor');
  }
  function ogladaj(klawisz, x, y) {
    if (klawisz?.startsWith('Arrow')) {
      const sa = SEKRETY.filter((n) => stan.wlozone.includes(n)), teraz = sa.indexOf(otwarta.wskazana), wstecz = ['ArrowLeft', 'ArrowUp'].includes(klawisz);
      wskaz(sa[wstecz ? (teraz <= 0 ? sa.length : teraz) - 1 : (teraz + 1) % sa.length]);
      return;
    }
    if (!klawisz) {
      const r = widok.getBoundingClientRect(), s = r.width / widok.width, px = (x - r.left) / s, py = (y - r.top) / s;
      const nazwa = SEKRETY.find((_, i) => { const [gx, gy] = pisanki.gniazdo(i); return px >= gx && px < gx + 30 && py >= gy - 2 && py < gy + 42; });
      if (nazwa) { if (stan.wlozone.includes(nazwa)) wskaz(nazwa); return; }
    }
    schowaj();
    dzwiek.graj('karton');
  }
  // Klawisz albo klikniecie w punkcie [x, y] strony. Najpierw odklada sie dyplom, a potem zamyka wieko.
  function obsluz(klawisz, x, y) {
    if (otwarta.odrzucony && performance.now() - otwarta.odrzucony > KARTKA_OD + 900) { odNowa(); return; } // nie trzeba czekac do konca
    if (otwarta.odrzucony || performance.now() - (otwarta.odlozony ? 0 : otwarta.dyplom || otwarta.od) < 500) return;
    if (!widacDyplom()) { ogladaj(klawisz, x, y); return; }
    if (performance.now() - otwarta.dyplom < 1300) return;
    if (klawisz) {
      if (['ArrowLeft', 'ArrowRight', 'Tab'].includes(klawisz)) { otwarta.wybrany = 1 - otwarta.wybrany; dzwiek.graj('wybor'); }
      else if (['Enter', ' '].includes(klawisz)) nacisnij(otwarta.wybrany);
      else if (klawisz === 'Escape') nacisnij(otwarta.pyta ? 1 : 0); // Esc nigdy niczego nie kasuje
      return;
    }
    const r = papier.getBoundingClientRect(), s = r.width / papier.width, px = (x - r.left) / s, py = (y - r.top) / s;
    const nr = przyciski().findIndex(([lewo]) => px >= lewo && px < lewo + PRZYCISK.w && py >= PRZYCISK.y - 4 && py < PRZYCISK.y + PRZYCISK.h + 4);
    if (nr >= 0) nacisnij(nr);
    else if (!otwarta.pyta) nacisnij(0); // klikniecie obok przyciskow to zgoda
  }

  function rysujOtwarta() {
    if (!otwarta) return;
    wygaszacz.aktywnosc();
    const t = performance.now() - otwarta.od;
    const dopasuj = (c, zapas) => { const s = Math.min(innerWidth / (c.width + zapas), innerHeight / (c.height + zapas)); Object.assign(c.style, { width: c.width * s + 'px', height: c.height * s + 'px' }); };
    dopasuj(widok, 14); dopasuj(papier, 12);
    const ctx = widok.getContext('2d');
    ctx.clearRect(0, 0, 236, 186);
    const minelo = otwarta.odrzucony ? performance.now() - otwarta.odrzucony : -1; // ms od odrzucenia dyplomu
    pisanki.wytlaczankaOtwarta(ctx, krzywe.wyhamuj(zakres(t / 350)), stan.wlozone, {
      pekaja: (i) => zakres((minelo - PEKA_OD - i * PEKA_CO) / PEKA_MS),
      wskazana: otwarta.wskazana, uniesienie: Math.round(4 * Math.sin(zakres((performance.now() - otwarta.wskazanaOd) / 260) * Math.PI * 0.7)),
    });
    if (minelo > PEKA_OD + PEKA_MS * pisanki.TRZASK + otwarta.odglosy * PEKA_CO && otwarta.odglosy < SEKRETY.length) { otwarta.odglosy++; dzwiek.graj('pekniecie'); }
    if (minelo > KARTKA_OD) kartka(ctx, minelo - KARTKA_OD);
    if (minelo > KARTKA_OD + 700 && otwarta.odglosy === SEKRETY.length) { otwarta.odglosy++; dzwiek.graj('kura'); }
    if (minelo > KONIEC_MS) { odNowa(); return; }
    if (pelna() && !otwarta.dyplom && t > 1100) {
      otwarta.dyplom = performance.now();
      stan.otwarta = true;
      zapisz();
      otwarta.jajka = Array.from({ length: 36 }, (_, i) => ({ x: Math.random() * 326, y: -20 - Math.random() * 280, v: 90 + Math.random() * 70, nazwa: SEKRETY[i % SEKRETY.length] }));
      dzwiek.graj('fanfara');
    }
    papier.style.display = widacDyplom() ? '' : 'none';
    if (widacDyplom()) rysujDyplom((performance.now() - otwarta.dyplom) / 1000);
    requestAnimationFrame(rysujOtwarta);
  }
  function rysujDyplom(s) { // kartka wypada z wieka, kolysze sie i rosnie, a potem raz spada deszcz pisanek
    const ctx = papier.getContext('2d'), q = krzywe.wyhamuj(zakres(s / 0.9));
    papier.style.transform = q < 1 ? `translateY(${miedzy(-28, 0, q)}%) rotate(${Math.sin(s * 9) * 14 * (1 - q)}deg) scale(${miedzy(0.12, 1, q)})` : '';
    ctx.clearRect(0, 0, papier.width, papier.height);
    pisanki.dyplom(ctx, stan.data);
    const p = (x, y, w, h, kolor) => { ctx.fillStyle = kolor; ctx.fillRect(x, y, w, h); };
    for (const j of otwarta.jajka) { const y = Math.round(j.y + j.v * s); if (y > -14 && y < 240) pisanki.pisankaNaBiurku(p, j.nazwa, Math.round(j.x), y, 9, 12); }
    if (otwarta.odrzucony) { // zgnieciona kulka spada
      const z = zakres((performance.now() - otwarta.odrzucony) / ZGNIATA_MS);
      papier.style.transform = `translateY(${z * z * 70}%) rotate(${z * 200}deg) scale(${miedzy(1, 0.06, krzywe.wyhamuj(z))}, ${miedzy(1, 0.08, z)})`;
      if (z === 1) otwarta.odlozony = true;
      return;
    }
    if (otwarta.pyta) {
      p(0, 0, 336, 240, 'rgba(20, 8, 12, 0.55)'); p(34, 72, 268, 92, '#7a2a3c'); p(36, 74, 264, 88, '#f4ecd0');
      [['SCRAMBLED EGGS?', 84, '#b0202c', 2], ['ALL 12 EGGS WILL BE GONE FOREVER.', 110, '#4a2812'], ['YOU WILL HAVE TO FIND THEM ALL AGAIN.', 124, '#4a2812'], ['THE CHICKEN WILL NOT BE HAPPY.', 144, '#8a7c5c']].forEach(([napis, y, kolor, skala]) => pisanki.drukSrodek(ctx, napis, 168, y, kolor, skala));
    }
    if (s > 1.2) przyciski().forEach(([x, napis], nr) => {
      const tu = nr === otwarta.wybrany, grozny = otwarta.pyta && nr === 0;
      p(x, PRZYCISK.y, PRZYCISK.w, PRZYCISK.h, tu ? '#ffe14d' : '#8a8fa3'); p(x + 1, PRZYCISK.y + 1, PRZYCISK.w - 2, PRZYCISK.h - 2, grozny ? '#7a1420' : '#20263f');
      pisanki.drukSrodek(ctx, napis, x + PRZYCISK.w / 2, PRZYCISK.y + 5, tu ? '#ffe14d' : '#e8ebf5');
    });
  }

  // Gdy wytlaczanka jest otwarta, klawisze i stukniecia sa dla niej, a nie dla gry.
  const przejmij = (e) => { if (!otwarta) return false; e.stopImmediatePropagation(); e.preventDefault(); return true; };
  addEventListener('keydown', (e) => { if (przejmij(e) && !e.repeat) obsluz(e.key); }, true);
  addEventListener('pointerdown', przejmij, true);
  addEventListener('click', (e) => { if (przejmij(e)) obsluz(null, e.clientX, e.clientY); }, true);

  Robbo.jajka = {
    zbuduj, znajdz, otworz,
    logo(ktore) { // oba loga studia to jeden sekret
      if (!stan.loga.includes(ktore)) { stan.loga.push(ktore); zapisz(); }
      if (stan.loga.length > 1) znajdz('loga');
    },
    // Do prob: ile sekretow jest juz znalezionych, z czego ostatni przed chwila.
    proba(ile) {
      probne = true;
      const nazwy = SEKRETY.slice(0, ile);
      Object.assign(stan, { znalezione: nazwy, wlozone: nazwy.slice(0, -1), data: null, otwarta: false });
      if (karton) odrysuj();
    },
    stan: () => ({ ...stan, trwa: trwa?.nazwa ?? null, otwarta: Boolean(otwarta), dyplom: widacDyplom(), pyta: Boolean(otwarta?.pyta), wskazana: otwarta?.wskazana ?? null }),
  };
})();