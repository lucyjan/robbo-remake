// Ozdoba wlaczana w opcjach: bezowy monitor wokol gry, a dookola komputer, biurko i szklanka kawy.
// Zawsze widac cale biurko, wiec gra dopasowuje do niego swoj rozmiar. Wyjatek: telefon i tablet w pionie,
// gdzie zamiast wiezy i szklanki jest komputer pod monitorem.
// Wymiary sa w pikselach gry (zmienna CSS --piksel), a o tym, co gdzie widac, decyduje CSS w index.html.
(function () {
  'use strict';
  const Robbo = (window.Robbo = window.Robbo || {});
  const { ekran, dzwiek, impreza, jajka, petla, wygaszacz, klawiatura, plotno, napis, ustawienia, PALETA } = Robbo;
  const [JASNY, BEZ, CIEMNY, CIEN] = ['#e8dcc0', '#c4b592', '#8a7c5c', '#544a34'];
  const ZIELONY = PALETA.e, ZOLTY = PALETA.y;
  const rama = document.getElementById('rama');
  const u = (n) => `calc(var(--piksel) * ${n})`;

  // --- Stan biurka. Dzialaja: wylacznik, TURBO, RESET, zamek na kluczyk, tacka CD, stacja dyskietek, wylacznik monitora i szklanka z kawa ---
  const PELNA_SZKLANKA = 4, LYK_MS = 4000, PRZESADA_MS = 3 * LYK_MS, NALEWANIE_MS = 170, RESETY_MS = 5000;
  const pc = { wlaczony: true, ekran: true, turbo: true, zablokowany: false, cd: false, kawa: PELNA_SZKLANKA, nalewa: false, kofeina: 0, stacja: 'pusta', ruch: false, czyta: false, resety: [], wcisniety: null };
  const ruchome = []; // funkcje rysujace to, co zalezy od stanu
  function ruchomy(rysuj) { ruchome.push(rysuj); rysuj(); }
  const odrysuj = () => ruchome.forEach((rysuj) => rysuj());
  const ZGASZONA = '#4a4a30';
  const dioda = (p, x, y, w, h, kolor, swieci = () => true) => ruchomy(() => p(x, y, w, h, pc.wlaczony && swieci() ? kolor : ZGASZONA));

  // --- Czesci ---
  function dodaj(klasa, styl, element = document.createElement('div')) {
    element.classList.add('stanowisko', ...klasa.split(' '));
    Object.assign(element.style, styl);
    rama.append(element);
    return element;
  }
  // Zwraca [ctx, p], gdzie p(x, y, szerokosc, wysokosc, kolor) rysuje prostokat.
  function rysunek(klasa, w, h, styl) {
    const ctx = dodaj(klasa, { width: u(w), height: u(h), ...styl }, plotno(w, h)).getContext('2d');
    return [ctx, (x, y, sz, wy, kolor) => { ctx.fillStyle = kolor; ctx.fillRect(x, y, sz, wy); }];
  }
  function kafel(ctx, nazwa, x, y) {
    const k = plotno(16, 16);
    ekran.kafelNa(k.getContext('2d'), nazwa);
    ctx.drawImage(k, x, y);
  }
  const podpis = (p, tekst, x, y, kolor = CIEN) => Robbo.napis3x5(p, tekst, x, y, kolor);
  function kolo(p, sx, sy, r, kolor) {
    for (let y = -r; y <= r; y++) {
      const s = Math.floor(Math.sqrt((r + 0.4) ** 2 - y * y));
      p(sx - s, sy + y, s * 2 + 1, 1, kolor);
    }
  }

  // --- Napedy: 5,25 cala na cala szerokosc obudowy, a 3,5 cala wezszy, w proporcji jak naprawde (15 do 10 cm) ---
  const CD_W = 84, STACJA_W = 58;
  function kieszen(p, x, y, w, h) {
    p(x, y, w, h, CIEMNY); p(x + 1, y + 1, w - 2, h - 2, BEZ); p(x + 1, y + 1, w - 2, 1, JASNY);
  }
  function cdrom(p, x, y) {
    ruchomy(() => (pc.cd ? otwartyCdrom(p, x, y) : zamknietyCdrom(p, x, y)));
  }
  function otwartyCdrom(p, x, y) { // tacka wysuwa sie w strone gracza, a plyte rysuje impreza.js, bo zaraz z niej wylatuje
    kieszen(p, x, y, CD_W, 18);
    p(x + 4, y + 2, CD_W - 8, 5, '#14161f');
    p(x + 5, y + 5, CD_W - 10, 7, '#9a8d6c');
    p(x + CD_W / 2 - 26, y + 7, 52, 3, CIEMNY); p(x + CD_W / 2 - 4, y + 8, 8, 1, CIEN); // wglebienie na plyte
    p(x + 3, y + 12, CD_W - 6, 5, JASNY); p(x + 3, y + 12, CD_W - 6, 1, '#f6f0e0'); p(x + 3, y + 16, CD_W - 6, 1, CIEMNY);
    p(x + 7, y + 14, 5, 2, pc.wlaczony ? ZIELONY : ZGASZONA);
  }
  function zamknietyCdrom(p, x, y) {
    kieszen(p, x, y, CD_W, 18);
    p(x + 5, y + 4, CD_W - 10, 5, CIEMNY); p(x + 6, y + 5, CD_W - 12, 3, JASNY); // tacka
    p(x + 6, y + 12, 5, 2, pc.wlaczony ? ZIELONY : ZGASZONA); p(x + 16, y + 11, 3, 3, CIEN); p(x + CD_W - 17, y + 11, 11, 4, CIEMNY); p(x + CD_W - 17, y + 11, 11, 1, JASNY);
  }
  // --- Dyskietka z gra z 1997 roku. Nasza wersja jest na dysku twardym, wiec stacja jest zwykle pusta ---
  const DYSK_W = 46, DYSK_H = 48;
  const [NIEBIESKI, NIEBIESKI_BLASK, PAPIER, DLUGOPIS] = ['#2a3f92', '#5c80e0', '#f4f0e0', '#1c2350'];
  // Odreczne pismo na etykiecie: [znak, x, y dolnego rzedu]
  const PISANE = {
    r: ['#.##', '##..', '#...', '#...', '#...'], o: ['.###.', '#...#', '#...#', '#...#', '.###.'],
    b: ['#....', '#....', '#....', '#....', '####.', '#...#', '#...#', '#...#', '####.'], "'": ['#', '#', '#', '.', '.', '.', '.', '.', '.'],
    9: ['.###.', '#...#', '#...#', '#...#', '.####', '....#', '....#', '...#.', '.##..'], 7: ['#####', '....#', '....#', '...#.', '.####', '..#..', '..#..', '..#..', '..#..'],
    T: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..'], P: ['###.', '#..#', '#..#', '###.', '#...', '#...', '#...'],
  };
  const PISMO = [['r', 8, 30], ['o', 13, 30], ['b', 19, 30], ['b', 25, 30], ['o', 31, 30], ["'", 8, 42], ['9', 10, 42], ['7', 16, 42], ['T', 28, 42], ['P', 34, 42]];
  function dyskietka() { // widziana z gory: blaszka wchodzi do stacji pierwsza, etykieta jest od strony gracza
    const c = plotno(DYSK_W, DYSK_H), ctx = c.getContext('2d');
    const p = (x, y, w, h, kolor) => { ctx.fillStyle = kolor; ctx.fillRect(x, y, w, h); };
    p(0, 0, 46, 48, NIEBIESKI); p(0, 0, 1, 48, NIEBIESKI_BLASK); p(0, 47, 46, 1, '#16225a'); p(45, 2, 1, 46, '#16225a'); ctx.clearRect(44, 0, 2, 2);
    p(10, 0, 25, 14, '#aab0c4'); p(10, 0, 25, 1, '#f4f6fc'); p(10, 13, 25, 1, '#6c7288'); p(26, 2, 5, 9, NIEBIESKI);
    p(5, 17, 36, 29, PAPIER); p(5, 17, 36, 3, PALETA.r); p(5, 45, 36, 1, '#b8b4a0');
    for (const y of [31, 43]) p(7, y, 32, 1, '#c4cfe4'); // linie do pisania
    for (const [znak, x, y] of PISMO) {
      PISANE[znak].forEach((w, b, { length }) => {
        const nadLinia = length - 1 - b;
        [...w].forEach((z, a) => { if (z === '#') p(x + a, y - nadLinia, 1, 1, DLUGOPIS); });
      });
    }
    return c;
  }

  // Wkladanie: dyskietka pojawia sie przed stacja, chwile stoi i wsuwa sie. Wyjmowanie: wysuwa sie, stoi i znika. Czasy w ms.
  const MIGNIECIE_MS = 280, POSTOJ_MS = 900, PRZESUW_MS = 700, CZYTA_MS = 1000, PRZED_STACJA = 8;
  // Porusza sie na wlasnej, przezroczystej warstwie nad komputerem.
  const warstwy = []; // [ctx, x, y] warstwa i miejsce stacji
  function warstwaDyskietki(klasa, w, h, styl, x, y) {
    warstwy.push([rysunek(klasa, w, h, { ...styl, pointerEvents: 'none' })[0], x, y]);
  }
  function rysujDyskietke(obraz, dy, widac) { // dy: 0 to dyskietka tuz przed szczelina, a -DYSK_H cala w srodku
    for (const [ctx, x, y] of warstwy) {
      ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
      if (!widac) continue;
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, y + 6, STACJA_W, DYSK_H + 20);
      ctx.clip();
      ctx.globalAlpha = widac;
      ctx.drawImage(obraz, x + 6, y + 6 + Math.round(dy));
      ctx.restore();
    }
  }
  function stanStacji(stan) {
    if (pc.stacja === stan) return;
    pc.stacja = stan; // 'pusta' (zaslepka), 'otwarta' (dyskietka w polowie drogi) albo 'pelna'
    odrysuj();
  }
  let czytanie = 0; // zegar startu z dyskietki. Wylacznik i RESET go kasuja, bo gra zaczynalaby sie dwa razy
  function przerwijCzytanie() {
    clearTimeout(czytanie);
    if (!pc.czyta) return;
    pc.czyta = false;
    odrysuj();
  }
  function przesunDyskietke() {
    const wklada = pc.stacja === 'pusta', obraz = dyskietka(), poczatek = performance.now();
    const [przed, calosc] = [MIGNIECIE_MS + POSTOJ_MS, MIGNIECIE_MS + POSTOJ_MS + PRZESUW_MS];
    pc.ruch = true;
    const klatka = () => {
      const t = performance.now() - poczatek;
      if (t >= calosc) {
        rysujDyskietke(obraz, 0, 0);
        pc.ruch = false;
        pc.czyta = wklada && pc.wlaczony;
        stanStacji(wklada ? 'pelna' : 'pusta');
        if (!wklada && pc.wlaczony) petla.natychmiast(() => new Robbo.ZmianaTrybu()); // od razu do menu, bez C:\>
        if (!pc.czyta) return;
        dzwiek.graj('czytajDysk');
        czytanie = setTimeout(() => {
          przerwijCzytanie();
          if (pc.wlaczony) odPoczatku();
        }, CZYTA_MS);
        return;
      }
      // Wyjmowanie to wkladanie puszczone od konca.
      const chwila = wklada ? t : calosc - t, wsuniecie = Math.max(0, (chwila - przed) / PRZESUW_MS);
      if (wsuniecie > 0 && pc.stacja !== 'otwarta') { stanStacji('otwarta'); dzwiek.graj(wklada ? 'wsunDysk' : 'wysunDysk'); }
      if (!wsuniecie) stanStacji('pusta');
      rysujDyskietke(obraz, PRZED_STACJA - (DYSK_H + PRZED_STACJA) * wsuniecie ** 2, Math.min(1, chwila / MIGNIECIE_MS));
      requestAnimationFrame(klatka);
    };
    requestAnimationFrame(klatka);
  }

  function stacja(p, x, y) {
    kieszen(p, x, y, STACJA_W, 16);
    ruchomy(() => { // zaslepka w kolorze obudowy, ciemna szczelina albo niebieski rant wlozonej dyskietki
      p(x + 5, y + 2, 48, 5, pc.stacja === 'pusta' ? CIEMNY : CIEN);
      p(x + 6, y + 3, 46, 3, { pusta: BEZ, otwarta: PALETA.k, pelna: NIEBIESKI }[pc.stacja]);
      if (pc.stacja === 'pelna') p(x + 6, y + 3, 46, 1, NIEBIESKI_BLASK);
    });
    p(x + 18, y + 8, 22, 6, CIEMNY); p(x + 19, y + 9, 20, 5, JASNY); // wglebienie na palec
    dioda(p, x + 7, y + 10, 5, 2, ZIELONY, () => pc.czyta && performance.now() % 320 < 200); p(x + 45, y + 10, 8, 4, CIEMNY); p(x + 45, y + 10, 8, 1, JASNY);
  }

  // --- Panel z przyciskami, w bezowym wglebieniu: MHz, Turbo, Reset, zamek i wlacznik. Rozmiar 96x38 ---
  function guzikOkragly(p, sx, sy, nazwa) {
    ruchomy(() => {
      kolo(p, sx, sy, 7, CIEN);
      if (pc.wcisniety === nazwa) { kolo(p, sx, sy, 6, '#a89a78'); kolo(p, sx, sy, 5, '#d8ccb0'); return; }
      kolo(p, sx, sy, 6, '#d8ccb0'); kolo(p, sx, sy, 5, '#f6f0e0');
      p(sx - 3, sy - 3, 3, 1, '#ffffff'); p(sx - 3, sy - 2, 1, 2, '#ffffff'); p(sx - 1, sy + 4, 4, 1, BEZ);
    });
  }
  function zamek(p, sx, sy) { // na kluczyk, szczelina jest pionowa, a po zamknieciu pozioma
    kolo(p, sx, sy, 5, '#e8ebf5'); kolo(p, sx, sy, 4, '#9aa0b4'); kolo(p, sx, sy, 2, '#6c7288');
    if (pc.zablokowany) { p(sx - 3, sy, 7, 1, PALETA.k); p(sx - 3, sy - 1, 2, 3, PALETA.k); } else { p(sx, sy - 3, 1, 7, PALETA.k); p(sx - 1, sy - 3, 3, 2, PALETA.k); }
  }
  function wlacznik(p, x, y) { // I/O
    ruchomy(() => {
      const [i, o] = pc.wlaczony ? ['#f6f0e0', CIEMNY] : [CIEMNY, '#f6f0e0'];
      p(x, y, 13, 20, CIEN); p(x + 1, y + 1, 11, 18, JASNY); p(x + 2, y + 2, 9, 8, i); p(x + 2, y + 10, 9, 8, o); p(x + 2, y + 10, 9, 1, CIEN);
      p(x + 6, y + 4, 1, 4, pc.wlaczony ? CIEN : JASNY); podpis(p, 'O', x + 5, y + 12, pc.wlaczony ? JASNY : CIEN);
    });
  }
  function wyswietlacz(p, x, y) { // zielone 66, a bez TURBO 33
    p(x, y, 27, 16, CIEN);
    ruchomy(() => {
      p(x + 1, y + 1, 25, 14, '#0b140b');
      if (!pc.wlaczony) return;
      for (const o of [x + 4, x + 15]) {
        p(o, y + 3, 7, 1, ZIELONY); p(o, y + 7, 7, 1, ZIELONY); p(o, y + 12, 7, 1, ZIELONY); p(o + 6, y + 7, 1, 6, ZIELONY);
        p(pc.turbo ? o : o + 6, y + 3, 1, pc.turbo ? 10 : 5, ZIELONY); // 6: cala lewa kreska, 3: prawa gorna
      }
    });
  }
  function panel(p, x, y) {
    p(x, y, 96, 38, CIEMNY); p(x, y, 96, 2, CIEN); p(x, y, 2, 38, CIEN); p(x, y + 36, 96, 2, JASNY); p(x + 94, y + 2, 2, 36, JASNY);
    p(x + 2, y + 2, 92, 34, '#b3a47f');
    wyswietlacz(p, x + 3, y + 9); podpis(p, 'MHZ', x + 11, y + 28);
    guzikOkragly(p, x + 39, y + 18, 'turbo'); podpis(p, 'TURBO', x + 30, y + 28);
    guzikOkragly(p, x + 60, y + 18, 'reset'); podpis(p, 'RESET', x + 51, y + 28);
    ruchomy(() => zamek(p, x + 74, y + 18));
    wlacznik(p, x + 81, y + 9);
    // Lampki z ikonami: dysk, turbo, zasilanie
    const ikona = (wzor, a) => wzor.forEach((w, b) => [...w].forEach((z, i) => { if (z === '#') p(a + i, y + 4 + b, 1, 1, CIEN); }));
    ikona(['.###.', '#...#', '#####', '#...#', '.###.'], x + 33); p(x + 40, y + 6, 4, 2, PALETA.r); dyski.push([p, x + 40, y + 6]);
    ikona(['...#.', '..#..', '.###.', '..#..', '.#...'], x + 53); dioda(p, x + 60, y + 6, 4, 2, ZOLTY, () => pc.turbo);
    ikona(['.###.', '#...#', '.#.#.', '.###.', '..#..'], x + 69); dioda(p, x + 76, y + 6, 4, 2, ZIELONY);
  }

  // pola: [[nazwa, lewo, gora, prawo, dol]] na rysunku, z zapasem na palec.
  const polaPanelu = (x, y) => [['turbo', 29, 50], ['reset', 50, 69], ['zamek', 69, 80], ['zasilanie', 80, 97]].map(([nazwa, a, b]) => [nazwa, x + a, y, x + b, y + 38]);
  const poleStacji = (x, y) => ['stacja', x, y, x + STACJA_W, y + 16];
  const poleCd = (x, y) => ['cd', x, y, x + CD_W, y + 18];
  // Mysz klika od razu, a stukniecia palcem przekazuje dotyk.js (stuknij).
  const klikalne = new Map(); // canvas -> pola
  function poleW(canvas, cx, cy) {
    const r = canvas.getBoundingClientRect(), x = ((cx - r.left) / r.width) * canvas.width, y = ((cy - r.top) / r.height) * canvas.height;
    return klikalne.get(canvas)?.find(([, lewo, gora, prawo, dol]) => x >= lewo && x < prawo && y >= gora && y < dol)?.[0];
  }
  function wcisnij(nazwa) {
    pc.wcisniety = nazwa;
    odrysuj();
    setTimeout(() => { pc.wcisniety = null; odrysuj(); }, 160);
  }
  function zadzialaj(nazwa) {
    dzwiek.odblokuj();
    wygaszacz.aktywnosc();
    AKCJE[nazwa]();
  }
  // Element pod palcem, a gdy stukniecie minelo go o wlos i nie trafilo w obraz gry, to najblizszy. Zwraca, czy cos zadzialalo.
  const ZAPAS_PALCA = 14; // px ekranu
  function stuknij(cx, cy) {
    if (!ustawienia.monitor) return false;
    let nazwa = null, najblizej = document.elementFromPoint(cx, cy)?.closest('#ekran, #ekran97') ? 0 : ZAPAS_PALCA;
    for (const [canvas, pola] of klikalne) {
      if (!canvas.offsetParent || canvas.style.visibility === 'hidden') continue; // niewidoczny w tym ukladzie albo jeszcze schowany
      const r = canvas.getBoundingClientRect(), skala = r.width / canvas.width;
      for (const [kto, lewo, gora, prawo, dol] of pola) {
        const dx = Math.max(r.left + lewo * skala - cx, cx - r.left - prawo * skala, 0), dy = Math.max(r.top + gora * skala - cy, cy - r.top - dol * skala, 0);
        const daleko = Math.hypot(dx, dy);
        if (daleko < najblizej) [nazwa, najblizej] = [kto, daleko];
      }
    }
    if (!nazwa) return false;
    wcisnij(nazwa);
    zadzialaj(nazwa);
    return true;
  }
  function klikalny(canvas, pola) {
    klikalne.set(canvas, pola);
    let nacisniety;
    canvas.addEventListener('pointermove', (e) => { canvas.style.cursor = poleW(canvas, e.clientX, e.clientY) ? 'pointer' : ''; });
    canvas.addEventListener('pointerdown', (e) => {
      nacisniety = Robbo.dotyk.toPalec(e) ? null : poleW(canvas, e.clientX, e.clientY);
      if (!nacisniety) return;
      e.stopPropagation(); // to klikniecie nie jest dla gry
      wcisnij(nacisniety);
    });
    canvas.addEventListener('click', (e) => {
      const nazwa = nacisniety;
      nacisniety = null;
      if (!nazwa || poleW(canvas, e.clientX, e.clientY) !== nazwa) return;
      e.stopPropagation();
      zadzialaj(nazwa);
    });
  }
  // Komputer startuje z dyskietki (gra z 1997 roku), a gdy jej nie ma, z dysku twardego.
  const wersja1997 = () => pc.stacja === 'pelna';
  const odPoczatku = () => petla.natychmiast(() => (wersja1997() ? new Robbo.Rozruch97() : new Robbo.EkranStartowy()));
  function wlacz() {
    pc.wlaczony = true;
    odrysuj();
    odPoczatku();
    dzwiek.graj('rozruch');
  }
  function wlaczPonownie() { // przez gracza, a nie samo po schowaniu biurka
    wlacz();
    jajka.znajdz('zasilanie');
  }
  // Klikniecie pustej szklanki nalewa nowa kawe. Jej poziom podnosi sie stopniowo.
  function nalej() {
    pc.nalewa = true;
    dzwiek.graj('nalewanie');
    const dolewka = setInterval(() => {
      pc.kawa++;
      odrysuj();
      if (pc.kawa < PELNA_SZKLANKA) return;
      clearInterval(dolewka);
      pc.nalewa = false;
    }, NALEWANIE_MS);
  }
  // Skad wylatuje plyta i gdzie zawisa: nad wieza, a na telefonie w pionie nad monitorem.
  function miejscaPlyty(piksel) {
    const naWiezy = rama.querySelector('.wieza')?.offsetParent ? '.wieza' : '.desktop';
    const c = rama.querySelector(naWiezy), r = c.getBoundingClientRect(), skala = r.width / c.width;
    const [x, y] = naWiezy === '.wieza' ? [8, 9] : [114, 13];
    const tacka = [(r.left + (x + CD_W / 2) * skala) / piksel, (r.top + (y + 8) * skala) / piksel];
    const gora = rama.getBoundingClientRect(), nad = naWiezy === '.wieza' ? r.top / piksel : gora.top / piksel - 14;
    // Na telefonie kula wisi ponizej przyciskow w rogach.
    return { tacka, kula: [naWiezy === '.wieza' ? Math.max(28, tacka[0]) : (gora.left + gora.width / 2) / piksel, Math.max(naTelefonie() ? 64 / piksel + 22 : 26, nad - 34)] };
  }
  function przerwijImpreze() {
    if (!pc.cd) return;
    pc.cd = false;
    impreza.przerwij();
    odrysuj();
  }
  // Bez TURBO (33 MHz) zegar poziomu i muzyka ida dwa razy wolniej.
  const tempo = () => (ustawienia.monitor && !pc.turbo ? 0.5 : 1);
  const AKCJE = {
    turbo() {
      pc.turbo = !pc.turbo;
      odrysuj();
      dzwiek.szybkoscMuzyki(tempo());
      dzwiek.graj('pstryk');
    },
    reset() {
      if (!pc.wlaczony) { dzwiek.graj('pstryk'); return; }
      przerwijCzytanie();
      const teraz = performance.now();
      pc.resety = [...pc.resety.filter((t) => teraz - t < RESETY_MS), teraz];
      if (pc.resety.length < 3) { dzwiek.graj('bip'); odPoczatku(); return; }
      pc.resety = [];
      petla.natychmiast(() => new Robbo.BladKrytyczny(odPoczatku));
      jajka.znajdz('reset');
      dzwiek.graj('blad');
    },
    ekran() { // gasnie tylko obraz, a gra toczy sie dalej
      pc.ekran = !pc.ekran;
      if (!pc.ekran) wygaszacz.naprawSzybe(); // pekniecie znika razem z obrazem
      odrysuj();
      pokazEkran();
      dzwiek.graj(pc.ekran ? 'pstryk' : 'gasnie');
    },
    zamek() {
      pc.zablokowany = !pc.zablokowany;
      klawiatura.zwolnij();
      odrysuj();
      dzwiek.graj('pstryk');
    },
    stacja() { if (!pc.ruch && !pc.czyta) przesunDyskietke(); },
    cd() { // na plycie sa urodziny: robot dostaje czapke i tanczy, dopoki tacka jest otwarta
      if (!pc.wlaczony) { dzwiek.graj('pstryk'); return; }
      if (pc.cd) { // plyta wraca na tacke i dopiero wtedy tacka sie chowa
        impreza.koniec(() => { pc.cd = false; odrysuj(); dzwiek.graj('tacka'); });
        return;
      }
      pc.cd = true;
      odrysuj();
      impreza.start(miejscaPlyty);
    },
    szklanka() { // pic mozna zawsze i do dna, a kofeina czeka, az robot stanie na planszy (uplyw)
      if (pc.nalewa) return;
      if (!pc.kawa) { nalej(); return; }
      pc.kawa--;
      odrysuj();
      dzwiek.graj('lyk');
      const cala = PELNA_SZKLANKA * LYK_MS;
      pc.kofeina = pc.kawa ? Math.min(cala, pc.kofeina + LYK_MS) : cala; // szklanka wypita do dna to juz przesada
    },
    wytlaczanka() { jajka.otworz(); },
    zasilanie() {
      if (!pc.wlaczony) { wlaczPonownie(); return; }
      pc.wlaczony = false;
      przerwijCzytanie();
      przerwijImpreze();
      odrysuj();
      petla.natychmiast(() => new Robbo.Wylaczony());
      dzwiek.graj('gasnie');
    },
  };

  function naklejka(ctx, p, x, y) { // srebrna, z robotem i 486
    p(x, y, 20, 28, CIEMNY); p(x + 1, y + 1, 18, 26, '#9aa0b4'); p(x + 1, y + 1, 18, 1, '#e8ebf5'); p(x + 1, y + 1, 1, 26, '#e8ebf5');
    kafel(ctx, 'robot-dol0', x + 2, y + 2);
    podpis(p, '486', x + 5, y + 20, PALETA.k);
  }
  const dyski = []; // miejsca czerwonych lampek, ktore mrugaja: [p, x, y]
  let para = null;  // rysuje pare nad kubkiem w danej chwili

  function monitor() {
    dodaj('obudowa', { inset: `${u(-14)} ${u(-14)} ${u(-28)}` });
    const [ctx, p] = rysunek('pasek', 336, 22, { left: 0, top: `calc(100% + ${u(4)})` });
    ctx.drawImage(napis('G.I.L.', 1, [PALETA.m, PALETA.M, '#8a2a8c']), 4, 5);
    for (const x of [293, 302]) { p(x, 8, 7, 6, CIEN); p(x, 8, 6, 5, JASNY); p(x + 1, 9, 5, 4, CIEMNY); }
    ruchomy(() => { // wylacznik monitora, obok diody
      const w = pc.wcisniety === 'ekran';
      p(311, 8, 7, 6, CIEN); p(311, 8, 6, 5, w ? CIEMNY : JASNY); p(312, 9, 5, 4, w ? CIEN : CIEMNY);
    });
    p(322, 9, 8, 4, '#1d3a16'); ruchomy(() => p(323, 10, 6, 2, !pc.ekran ? '#2c3a24' : pc.wlaczony ? ZIELONY : PALETA.Y)); // bez sygnalu swieci na pomaranczowo
    klikalny(ctx.canvas, [['ekran', 306, 0, 336, 22]]);

    const [, s] = rysunek('stopa', 188, 15, { left: u(74), top: `calc(100% + ${u(28)})` });
    s(37, 0, 114, 8, CIEMNY); s(37, 0, 114, 2, CIEN);
    s(0, 8, 188, 7, BEZ); s(0, 8, 188, 2, JASNY); s(0, 13, 188, 2, CIEMNY);
    dodaj('biurko', { top: `calc(100% + ${u(38)})` });
  }

  function wieza() { // przod ma 100 pikseli, bok w cieniu 10
    const [ctx, p] = rysunek('wieza', 114, 196, {});
    p(0, 190, 114, 6, 'rgba(0, 0, 0, 0.35)');
    p(98, 6, 10, 186, CIEMNY); p(98, 4, 8, 2, CIEMNY); p(108, 8, 2, 184, CIEN);
    p(0, 2, 100, 190, BEZ); p(0, 2, 100, 2, JASNY); p(0, 2, 2, 190, JASNY); p(98, 4, 2, 188, CIEMNY); p(0, 190, 100, 2, CIEN);
    p(6, 192, 12, 3, CIEN); p(82, 192, 12, 3, CIEN);
    cdrom(p, 8, 9);
    kieszen(p, 8, 28, CD_W, 18);
    stacja(p, 8, 48); kieszen(p, 8, 65, STACJA_W, 12);
    naklejka(ctx, p, 71, 49);
    panel(p, 2, 82); klikalny(ctx.canvas, [...polaPanelu(2, 82), poleCd(8, 9), poleStacji(8, 48)]);
    // Dolna oslona z poziomymi zebrami
    p(10, 126, 80, 60, CIEMNY); p(8, 128, 84, 56, CIEMNY); p(10, 128, 80, 57, BEZ);
    for (let y = 0; y < 5; y++) { p(13, 130 + y * 11, 74, 9, JASNY); p(13, 131 + y * 11, 74, 8, '#cfc19e'); p(13, 138 + y * 11, 74, 1, CIEMNY); }
    warstwaDyskietki('wieza', 114, 196, {}, 8, 48);
  }

  // Szklanka w metalowym koszyczku. Przez szklo i otwory w koszyczku widac, ile kawy zostalo.
  function szklanka() {
    const [ctx, p] = rysunek('szklanka', 46, 70, { left: `calc(100% + ${u(36)})`, top: `calc(100% - ${u(24)})` });
    const [BLYSK, SREBRO, CIEN_SREBRA] = ['#f4f6fc', '#aab0c4', '#6c7288'];
    const POZIOM_KAWY = [65, 52, 38, 29, 20]; // y powierzchni: pusta, 1, 2, 3, 4 lyki
    ruchomy(() => {
      ctx.clearRect(0, 14, 46, 56);
      p(2, 66, 40, 4, 'rgba(0, 0, 0, 0.35)');
      // Szklo, kawa i fusy na dnie
      p(7, 15, 22, 51, 'rgba(170, 210, 230, 0.2)');
      if (pc.kawa) {
        const y = POZIOM_KAWY[pc.kawa];
        p(7, y, 22, 65 - y, '#4a2812'); p(7, y, 22, 2, '#8a5a2c'); p(7, y + 2, 22, 1, '#6a3e1c'); p(24, y + 3, 5, 62 - y, '#381c0c');
      }
      p(7, 62, 22, 3, '#1c0d06'); p(10, 61, 5, 1, '#1c0d06'); p(20, 61, 6, 1, '#1c0d06');
      p(6, 14, 24, 1, '#ffffff'); p(6, 15, 1, 51, '#d4e8f0'); p(29, 15, 1, 51, '#8fb4c4'); p(9, 17, 1, 21, 'rgba(255, 255, 255, 0.6)'); p(11, 17, 1, 15, 'rgba(255, 255, 255, 0.35)');
      // Koszyczek: dwie obrecze, prety z krzyzykami i ucho. Ma 27 pikseli, czyli polowe calej szklanki (54).
      for (const x of [6, 14, 22]) {
        for (let k = 0; k <= 7; k++) { p(x + k, 45 + k * 2, 1, 2, SREBRO); p(x + 7 - k, 45 + k * 2, 1, 2, SREBRO); }
      }
      for (const x of [4, 13, 21, 30]) { p(x, 43, 2, 21, SREBRO); p(x, 43, 1, 21, BLYSK); }
      p(4, 41, 28, 3, SREBRO); p(4, 41, 28, 1, BLYSK); p(4, 63, 28, 5, SREBRO); p(4, 63, 28, 1, BLYSK); p(4, 67, 28, 1, CIEN_SREBRA); p(27, 42, 5, 2, CIEN_SREBRA); p(27, 64, 5, 3, CIEN_SREBRA);
      p(32, 44, 7, 2, SREBRO); p(32, 44, 7, 1, BLYSK); p(38, 45, 2, 14, SREBRO); p(39, 46, 1, 13, CIEN_SREBRA); p(32, 58, 7, 2, SREBRO); p(32, 59, 7, 1, CIEN_SREBRA);
      ctx.canvas.style.transform = pc.wcisniety === 'szklanka' ? 'translateY(-10%) rotate(-14deg)' : '';
    });
    klikalny(ctx.canvas, [['szklanka', 4, 10, 41, 70]]);
    para = (t) => {
      ctx.clearRect(0, 0, 46, 14);
      const ile = pc.kawa ? 1 + pc.kawa * 2 : 0; // pusta szklanka nie paruje
      for (let i = 0; i < ile; i++) {
        const w = (t / 3200 + i / ile) % 1; // 0 przy kawie, 1 na gorze
        p(9 + (i % 3) * 7 + Math.round(Math.sin(w * 7 + i) * 1.5), 12 - Math.round(w * 12), 2, 2, `rgba(201, 205, 220, ${(0.6 * (1 - w)).toFixed(2)})`);
      }
    };
    para(0);
  }

  function komputerPodMonitorem() { // na telefonie w pionie
    const miejsce = { left: u(2), top: `calc(100% + ${u(28)})` };
    const [ctx, p] = rysunek('desktop', 332, 62, miejsce);
    p(96, 0, 140, 5, CIEN); p(76, 3, 180, 5, BEZ); p(76, 3, 180, 1, JASNY); p(76, 7, 180, 1, CIEMNY);
    p(0, 8, 332, 48, BEZ); p(0, 8, 332, 2, JASNY); p(0, 8, 2, 48, JASNY); p(330, 10, 2, 46, CIEMNY); p(0, 54, 332, 2, CIEN);
    p(14, 56, 26, 3, CIEN); p(292, 56, 26, 3, CIEN);
    panel(p, 9, 13); klikalny(ctx.canvas, [...polaPanelu(9, 13), poleCd(114, 13), poleStacji(114, 34)]);
    cdrom(p, 114, 13); stacja(p, 114, 34); kieszen(p, 174, 34, 24, 16);
    naklejka(ctx, p, 207, 18);
    for (let y = 0; y < 9; y++) { p(237, 14 + y * 4, 85, 2, CIEN); p(237, 16 + y * 4, 85, 1, JASNY); }
    const [, b] = rysunek('blat', 400, 10, { left: u(-32), top: `calc(100% + ${u(87)})` });
    b(0, 0, 400, 2, '#a06a3c'); b(0, 2, 400, 8, '#5c3a20');
    warstwaDyskietki('desktop', 332, 110, miejsce, 114, 34);
  }

  // --- Wlaczanie i dopasowanie do okna ---
  // Wylaczony monitor jest czarny.
  function pokazEkran() {
    const ciemny = ustawienia.monitor && !pc.ekran;
    const bylCiemny = document.body.classList.contains('ciemny');
    document.body.classList.toggle('ciemny', ciemny);
    if (!bylCiemny || ciemny) return;
    document.body.classList.add('zapala-sie');
    setTimeout(() => document.body.classList.remove('zapala-sie'), 350);
  }

  const naTelefonie = () => document.body.classList.contains('dotyk');
  // Wieza po lewej, szklanka po prawej, obudowa u gory, a na dole podstawka i kawalek biurka.
  const BIURKO = { lewo: 142, prawo: 82, gora: 16, dol: 46 };
  // Telefon i tablet w pionie: komputer lezy pod monitorem, nad krzyzakiem.
  const POD_MONITOREM = { lewo: 0, prawo: 0, gora: 14, dol: 92 };
  const pionowo = matchMedia('(orientation: portrait)');
  // W pionie u gory sa przyciski i rada, a gra zaczyna sie dopiero pod nimi, takze w niskim oknie z paskiem adresu.
  function podRada() {
    const r = document.getElementById('rada').getBoundingClientRect();
    return r.height ? Math.ceil(r.bottom - rama.parentElement.getBoundingClientRect().top) + 4 : 0;
  }
  ekran.ustawOtoczenie(() => {
    if (!naTelefonie() || !pionowo.matches) return ustawienia.monitor ? BIURKO : null;
    return { ...(ustawienia.monitor && POD_MONITOREM), przyciski: podRada() };
  });
  function animuj() {
    if (document.hidden || !ustawienia.monitor) return;
    const t = performance.now();
    para(t);
    const pracuje = pc.wlaczony && Math.sin(t / 900) + Math.sin(t / 2300) > 0.4 && Math.random() < 0.6;
    if (pc.czyta) odrysuj(); // dioda stacji miga
    for (const [p, x, y] of dyski) p(x, y, 4, 2, pracuje ? PALETA.r : '#6a2a24');
  }

  let gotowe = false;
  Robbo.stanowisko = {
    wlacz: wlaczPonownie, wersja1997,
    wlozDyskietke() { stanStacji('pelna'); }, // od razu, bez animacji
    wysunDyskietke() { if (pc.stacja === 'pelna' && !pc.ruch) przesunDyskietke(); },
    tempoZegara: tempo,
    stuknij,
    zablokowana: () => ustawienia.monitor && pc.zablokowany, // klawiatura zamknieta na kluczyk
    urodziny: () => ustawienia.monitor && pc.cd,
    ciemno: () => ustawienia.monitor && !pc.ekran, // wylaczony monitor
    poKawie: () => ustawienia.monitor && pc.kofeina > 0, // robot biega szybciej
    przesada: () => ustawienia.monitor && pc.kofeina > PRZESADA_MS, // trzesie sie i czasem robi o krok za duzo
    uplyw(dt) { pc.kofeina = Math.max(0, pc.kofeina - dt); }, // kofeina dziala tylko w czasie gry
    odswiez() {
      if (!ustawienia.monitor) { // bez biurka nie byloby jak otworzyc zamka ani wlaczyc komputera
        przerwijImpreze();
        pc.zablokowany = false;
        pc.ekran = true;
        if (!pc.wlaczony) wlacz();
        odrysuj();
      }
      if (ustawienia.monitor && !gotowe) {
        monitor(); wieza(); szklanka(); komputerPodMonitorem();
        jajka.zbuduj({ rysunek, klikalny, u });
        setInterval(animuj, 160);
        gotowe = true;
      }
      if (ustawienia.monitor) ustawienia.znaBiurko = true; // menu juz do niego nie zacheca
      document.body.classList.toggle('z-monitorem', ustawienia.monitor);
      Robbo.dotyk.odswiez();
      dzwiek.szybkoscMuzyki(tempo());
      pokazEkran();
    },
  };
})();
