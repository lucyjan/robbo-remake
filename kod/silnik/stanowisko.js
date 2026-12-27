// Ozdoba wlaczana w opcjach: bezowy monitor wokol gry, a dookola komputer, biurko i szklanka kawy.
// Na komputerze zawsze widac cale biurko, wiec gra dopasowuje do niego swoj rozmiar.
// Na telefonie gra ma pelny rozmiar, a ozdoby zajmuja tylko puste miejsce i moga wychodzic poza ekran.
// Wymiary sa w pikselach gry (zmienna CSS --piksel), a o tym, co gdzie widac, decyduje CSS w index.html.
(function () {
  'use strict';
  const Robbo = (window.Robbo = window.Robbo || {});
  const { ekran, efekty, dzwiek, petla, klawiatura, plotno, napis, ustawienia, PALETA } = Robbo;
  const [JASNY, BEZ, CIEMNY, CIEN] = ['#e8dcc0', '#c4b592', '#8a7c5c', '#544a34'];
  const ZIELONY = PALETA.e, ZOLTY = PALETA.y;
  const rama = document.getElementById('rama'), pole = document.getElementById('pole');
  const u = (n) => `calc(var(--piksel) * ${n})`;

  // --- Stan biurka. Dzialaja: wylacznik, TURBO, RESET, zamek na kluczyk, tacka CD, wylacznik monitora i szklanka z kawa ---
  const PELNA_SZKLANKA = 4, KOFEINA_MS = 10000, NALEWANIE_MS = 170, RESETY_MS = 5000;
  const pc = { wlaczony: true, ekran: true, turbo: true, zablokowany: false, cd: false, kawa: PELNA_SZKLANKA, nalewa: false, kofeina: 0, resety: [], wcisniety: null };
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
  const MALE_LITERY = { // 3x5
    T: '111010010010010', U: '101101101101111', R: '110101110101101', B: '110101110101110', O: '111101101101111', E: '111100110100111', S: '111100111001111',
    M: '101111111101101', H: '101101111101101', Z: '111001010100111', 4: '101101111001001', 8: '111101111101111', 6: '111100111101111',
  };
  const podpis = (p, tekst, x, y, kolor = CIEN) => [...tekst].forEach((z, n) => [...MALE_LITERY[z]].forEach((bit, i) => {
    if (bit === '1') p(x + n * 4 + (i % 3), y + Math.floor(i / 3), 1, 1, kolor);
  }));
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
  function otwartyCdrom(p, x, y) { // tacka wysuwa sie w strone gracza, a na niej lezy plyta
    kieszen(p, x, y, CD_W, 18);
    p(x + 4, y + 2, CD_W - 8, 5, '#14161f');
    p(x + 5, y + 5, CD_W - 10, 7, '#9a8d6c');
    for (let i = -3; i <= 3; i++) {
      const s = Math.round(26 * Math.sqrt(1 - (i / 3.6) ** 2));
      p(x + CD_W / 2 - s, y + 8 + i, s * 2, 1, ['#e8ebf5', '#ff9cf4', '#c9cddc', '#7ff4ff', '#c9cddc', '#ffe14d', '#9aa0b4'][i + 3]);
    }
    p(x + CD_W / 2 - 4, y + 8, 8, 1, CIEN);
    p(x + 3, y + 12, CD_W - 6, 5, JASNY); p(x + 3, y + 12, CD_W - 6, 1, '#f6f0e0'); p(x + 3, y + 16, CD_W - 6, 1, CIEMNY);
    p(x + 7, y + 14, 5, 2, pc.wlaczony ? ZIELONY : ZGASZONA);
  }
  function zamknietyCdrom(p, x, y) {
    kieszen(p, x, y, CD_W, 18);
    p(x + 5, y + 4, CD_W - 10, 5, CIEMNY); p(x + 6, y + 5, CD_W - 12, 3, JASNY); // tacka
    p(x + 6, y + 12, 5, 2, pc.wlaczony ? ZIELONY : ZGASZONA); p(x + 16, y + 11, 3, 3, CIEN); p(x + CD_W - 17, y + 11, 11, 4, CIEMNY); p(x + CD_W - 17, y + 11, 11, 1, JASNY);
  }
  function stacja(p, x, y) {
    kieszen(p, x, y, STACJA_W, 16);
    p(x + 5, y + 4, 48, 3, CIEN); p(x + 6, y + 2, 46, 4, '#2a3f92'); p(x + 6, y + 2, 46, 1, '#5c80e0'); p(x + 19, y + 3, 20, 2, PALETA.g); // dyskietka
    p(x + 18, y + 8, 22, 6, CIEMNY); p(x + 19, y + 9, 20, 5, JASNY); // wglebienie na palec
    dioda(p, x + 7, y + 10, 5, 2, ZIELONY); p(x + 45, y + 10, 8, 4, CIEMNY); p(x + 45, y + 10, 8, 1, JASNY);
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
  const poleCd = (x, y) => ['cd', x, y, x + CD_W, y + 18];
  function klikalny(canvas, pola) {
    const pod = (e) => {
      const r = canvas.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width) * canvas.width, y = ((e.clientY - r.top) / r.height) * canvas.height;
      return pola.find(([, lewo, gora, prawo, dol]) => x >= lewo && x < prawo && y >= gora && y < dol)?.[0];
    };
    let nacisniety;
    canvas.addEventListener('pointermove', (e) => { canvas.style.cursor = pod(e) ? 'pointer' : ''; });
    canvas.addEventListener('pointerdown', (e) => {
      nacisniety = pod(e);
      if (!nacisniety) return;
      e.stopPropagation(); // to klikniecie nie jest dla gry
      pc.wcisniety = nacisniety;
      odrysuj();
      setTimeout(() => { pc.wcisniety = null; odrysuj(); }, 160);
    });
    canvas.addEventListener('click', (e) => {
      const nazwa = nacisniety;
      nacisniety = null;
      if (!nazwa || pod(e) !== nazwa) return;
      e.stopPropagation();
      dzwiek.odblokuj();
      AKCJE[nazwa]();
    });
  }
  const odPoczatku = () => petla.natychmiast(() => new Robbo.EkranStartowy());
  function wlacz() {
    pc.wlaczony = true;
    odrysuj();
    odPoczatku();
    dzwiek.graj('rozruch');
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
  const AKCJE = {
    turbo() {
      pc.turbo = !pc.turbo;
      odrysuj();
      dzwiek.graj('pstryk');
    },
    reset() {
      if (!pc.wlaczony) { dzwiek.graj('pstryk'); return; }
      const teraz = performance.now();
      pc.resety = [...pc.resety.filter((t) => teraz - t < RESETY_MS), teraz];
      if (pc.resety.length < 3) { dzwiek.graj('bip'); odPoczatku(); return; }
      pc.resety = [];
      petla.natychmiast(() => new Robbo.BladKrytyczny(odPoczatku));
      dzwiek.graj('blad');
    },
    ekran() { // gasnie tylko obraz, a gra toczy sie dalej
      pc.ekran = !pc.ekran;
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
    cd() { // na plycie sa urodziny: robot dostaje czapke, dopoki tacka jest otwarta
      if (!pc.wlaczony) { dzwiek.graj('pstryk'); return; }
      pc.cd = !pc.cd;
      odrysuj();
      dzwiek.graj(pc.cd ? 'urodziny' : 'tacka');
      if (pc.cd) efekty.iskry(ekran.W / 2, 50, [PALETA.y, PALETA.m, PALETA.c, PALETA.e, PALETA.r], 60, 130);
    },
    szklanka() {
      if (pc.nalewa) return;
      if (!pc.kawa) { nalej(); return; }
      pc.kawa--;
      odrysuj();
      dzwiek.graj('lyk');
      if (!pc.kawa) pc.kofeina = KOFEINA_MS;
    },
    zasilanie() {
      if (!pc.wlaczony) { wlacz(); return; }
      pc.wlaczony = false;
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
    panel(p, 2, 82); klikalny(ctx.canvas, [...polaPanelu(2, 82), poleCd(8, 9)]);
    // Dolna oslona z poziomymi zebrami
    p(10, 126, 80, 60, CIEMNY); p(8, 128, 84, 56, CIEMNY); p(10, 128, 80, 57, BEZ);
    for (let y = 0; y < 5; y++) { p(13, 130 + y * 11, 74, 9, JASNY); p(13, 131 + y * 11, 74, 8, '#cfc19e'); p(13, 138 + y * 11, 74, 1, CIEMNY); }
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
    const [ctx, p] = rysunek('desktop', 332, 62, { left: u(2), top: `calc(100% + ${u(28)})` });
    p(96, 0, 140, 5, CIEN); p(76, 3, 180, 5, BEZ); p(76, 3, 180, 1, JASNY); p(76, 7, 180, 1, CIEMNY);
    p(0, 8, 332, 48, BEZ); p(0, 8, 332, 2, JASNY); p(0, 8, 2, 48, JASNY); p(330, 10, 2, 46, CIEMNY); p(0, 54, 332, 2, CIEN);
    p(14, 56, 26, 3, CIEN); p(292, 56, 26, 3, CIEN);
    panel(p, 9, 13); klikalny(ctx.canvas, [...polaPanelu(9, 13), poleCd(114, 13)]);
    cdrom(p, 114, 13); stacja(p, 114, 34); kieszen(p, 174, 34, 24, 16);
    naklejka(ctx, p, 207, 18);
    for (let y = 0; y < 9; y++) { p(237, 14 + y * 4, 85, 2, CIEN); p(237, 16 + y * 4, 85, 1, JASNY); }
    const [, b] = rysunek('blat', 400, 10, { left: u(-32), top: `calc(100% + ${u(87)})` });
    b(0, 0, 400, 2, '#a06a3c'); b(0, 2, 400, 8, '#5c3a20');
  }

  // --- Wlaczanie i dopasowanie do okna ---
  // Wylaczony monitor jest czarny. Gdy wylacznik nie miesci sie na ekranie (telefon w poziomie), obraz wraca, zeby nikt nie utknal.
  function pokazEkran() {
    const pasek = rama.querySelector('.pasek')?.getBoundingClientRect();
    const ciemny = ustawienia.monitor && !pc.ekran && Boolean(pasek) && pasek.bottom <= innerHeight + 2;
    const bylCiemny = document.body.classList.contains('ciemny');
    document.body.classList.toggle('ciemny', ciemny);
    if (!bylCiemny || ciemny) return;
    document.body.classList.add('zapala-sie');
    setTimeout(() => document.body.classList.remove('zapala-sie'), 350);
  }

  const naTelefonie = () => document.body.classList.contains('dotyk');
  // Komputer: wieza po lewej, szklanka po prawej, obudowa u gory, a na dole podstawka i kawalek biurka.
  const BIURKO = { lewo: 142, prawo: 82, gora: 16, dol: 46 };
  ekran.ustawOtoczenie(() => (ustawienia.monitor && !naTelefonie() ? BIURKO : null));

  // Telefon: ile jest wolnego miejsca nad i pod gra (korzysta z tego CSS) i czy wieza zmiesci sie z boku.
  function zmierz() {
    const r = rama.getBoundingClientRect(), p = pole.getBoundingClientRect(), piksel = r.width / ekran.W;
    if (!piksel) return;
    rama.style.setProperty('--wolne', Math.max(0, (p.height - r.height) / 2 / piksel).toFixed(2));
    document.body.classList.toggle('bez-wiezy', naTelefonie() && r.left / piksel < 112);
    pokazEkran();
  }

  function animuj() {
    if (document.hidden || !ustawienia.monitor) return;
    const t = performance.now();
    para(t);
    const pracuje = pc.wlaczony && Math.sin(t / 900) + Math.sin(t / 2300) > 0.4 && Math.random() < 0.6;
    for (const [p, x, y] of dyski) p(x, y, 4, 2, pracuje ? PALETA.r : '#6a2a24');
  }

  let gotowe = false;
  Robbo.stanowisko = {
    wlacz,
    // Jak szybko plynie czas poziomu: bez TURBO (33 MHz) dwa razy wolniej.
    tempoZegara: () => (ustawienia.monitor && !pc.turbo ? 0.5 : 1),
    // Klawiatura zamknieta na kluczyk. Na telefonie w poziomie zamek jest zasloniety, wiec tam nie dziala.
    zablokowana: () => ustawienia.monitor && pc.zablokowany && !(naTelefonie() && matchMedia('(orientation: landscape)').matches),
    urodziny: () => ustawienia.monitor && pc.cd,
    poKawie: () => ustawienia.monitor && pc.kofeina > 0,
    uplyw(dt) { pc.kofeina = Math.max(0, pc.kofeina - dt); }, // kofeina dziala tylko w czasie gry
    odswiez() {
      if (!ustawienia.monitor) { // bez biurka nie byloby jak otworzyc zamka ani wlaczyc komputera
        pc.zablokowany = false;
        pc.ekran = true;
        if (!pc.wlaczony) wlacz();
        odrysuj();
      }
      if (ustawienia.monitor && !gotowe) {
        monitor(); wieza(); szklanka(); komputerPodMonitorem();
        const obserwator = new ResizeObserver(zmierz);
        obserwator.observe(rama);
        obserwator.observe(pole);
        setInterval(animuj, 160);
        gotowe = true;
      }
      document.body.classList.toggle('z-monitorem', ustawienia.monitor);
      Robbo.dotyk.odswiez();
      if (gotowe) zmierz();
      else pokazEkran();
    },
  };
})();
