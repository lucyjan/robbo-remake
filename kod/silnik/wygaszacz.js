// Wygaszacz ekranu: logo ROBBO odbija sie od krawedzi i zmienia kolor, jak w dawnych odtwarzaczach DVD.
// Wlacza sie, gdy dlugo nikt niczego nie rusza, a scena na to pozwala (scena.spoczynek, domyslnie tak).
// Po 30 sekundach logo naprawde trafia w rog. Ogladaja to dwa roboty przed ekranem, a szyba monitora peka.
(function () {
  'use strict';
  const Robbo = (window.Robbo = window.Robbo || {});
  const { ekran, efekty, dzwiek, napis, plotno, PALETA, ustawienia, pamiec, zakres } = Robbo;
  const W = 92, H = 43, PREDKOSC = 40; // logo w pikselach gry i ruch w pikselach na sekunde
  const DROGA_X = ekran.W - W, DROGA_Y = ekran.H - H;
  const KOLORY = [PALETA.c, PALETA.m, PALETA.y, PALETA.e, PALETA.r, '#5c80e0', PALETA.Y];

  function znaczek(kolor) {
    const c = plotno(W, H), ctx = c.getContext('2d');
    ctx.drawImage(napis('ROBBO', 3, [kolor]), 0, 0);
    const elipsa = (rx, ry, wypelnienie) => {
      ctx.fillStyle = wypelnienie;
      for (let y = -ry; y <= ry; y++) {
        const s = Math.round(rx * Math.sqrt(1 - (y / (ry + 0.5)) ** 2));
        ctx.fillRect(W / 2 - s, 34 + y, s * 2, 1);
      }
    };
    elipsa(45, 8, kolor); // plyta z dziurka
    elipsa(12, 2, '#000000');
    return c;
  }

  let znaczki = null, bezczynnosc = 0;
  let x = 0, y = 0, vx = 1, vy = 1, kolor = 0;

  // --- Droga do rogu, liczona od konca: gdzie jest logo na u sekund przed trafieniem ---
  // Ostatni odcinek prowadzi z przeciwleglego rogu, w ktory logo nie trafia o wlos.
  const ROG_MS = 30000, OSTATNI = DROGA_X / PREDKOSC, O_WLOS = 6, UTKNELO_MS = 1300, PO_ROGU_MS = 6000;
  const odbijane = (d, droga) => { const m = d % (2 * droga); return m <= droga ? m : 2 * droga - m; };
  let t = 0, rog = { prawo: true, dol: true }, odbic = '', trafil = false;
  function przedRogiem(u) {
    const dx = u * PREDKOSC, dy = u <= OSTATNI ? (u * (DROGA_Y - O_WLOS)) / OSTATNI : DROGA_Y - O_WLOS + (u - OSTATNI) * PREDKOSC;
    const a = odbijane(dx, DROGA_X), b = odbijane(dy, DROGA_Y), nowe = `${Math.floor(dx / DROGA_X)} ${Math.floor(dy / DROGA_Y)}`;
    x = rog.prawo ? DROGA_X - a : a;
    y = rog.dol ? DROGA_Y - b : b;
    if (nowe !== odbic) kolor = (kolor + 1) % KOLORY.length;
    odbic = nowe;
  }
  function trafienie() {
    const cx = rog.prawo ? ekran.W - 6 : 6, cy = rog.dol ? ekran.H - 6 : 6;
    trafil = true;
    szyba.pekla = true;
    narysujPekniecie();
    efekty.wstrzas(550, 5);
    efekty.iskry(cx, cy, [PALETA.w, PALETA.y, PALETA.Y, PALETA.r], 110, 190);
    dzwiek.przyciszNaChwile();
    dzwiek.graj('wybuch');
    for (const [ms, nazwa] of [[130, 'szyba'], [900, 'fanfara']]) setTimeout(() => { if (wygaszacz.aktywny) dzwiek.graj(nazwa); }, ms);
    vx = rog.prawo ? -1 : 1; vy = rog.dol ? -1 : 1;
    Robbo.jajka.znajdz('wygaszacz'); // dopiero teraz zart jest caly
  }

  // --- Widownia: dwa roboty siadaja na biurku przed ekranem, tylem do nas, na osobnym plotnie nad monitorem ---
  // r: ms wzgledem trafienia. PUDLO_R: chwila, gdy logo mija przeciwlegly rog o wlos.
  const PUDLO_R = -OSTATNI * 1000, PRZYCHODZA_MS = 2500, IDA_MS = 1900;
  const LW = 460, LH = 104, OBRAZ_X = (LW - ekran.W) / 2, BOK = 48; // plotno jest szersze od ekranu, zeby bylo skad przyjsc
  const widownia = plotno(LW, LH), miejsca = [{ x: 124, kat: 0 }, { x: 212, kat: 0 }]; // x: srodek robota na obrazie gry
  widownia.id = 'widownia';
  widownia.hidden = true;
  document.getElementById('rama').append(widownia);
  let ciszaDo = 0; // ktos naciska klawisze, a tego razu nie da sie przerwac
  let ostatnio = 0;

  // Gdzie siedza: na biurku, na telefonie w pionie na komputerze pod monitorem, a bez biurka na dole ekranu.
  function ustawWidownie() {
    const pion = document.body.classList.contains('dotyk') && matchMedia('(orientation: portrait)').matches;
    const podloga = !ustawienia.monitor ? 0 : pion ? 37 : 45, u = (n) => `calc(var(--piksel) * ${n})`;
    Object.assign(widownia.style, { left: u(-OBRAZ_X), top: u(ekran.H + podloga - LH), width: u(LW), height: u(LH) });
  }
  function dymek(ctx, tekst, sx, dol) {
    const w = tekst.length * 6 + 6, p = (a, b, sz, wy, k) => { ctx.fillStyle = k; ctx.fillRect(a, b, sz, wy); }, lewo = Math.round(sx - w / 2), gora = Math.round(dol) - 15;
    p(lewo + 1, gora - 1, w - 2, 13, '#0a1030'); p(lewo - 1, gora + 1, w + 2, 9, '#0a1030'); p(lewo, gora, w, 11, '#0a1030');
    p(lewo + 1, gora, w - 2, 11, '#ffffff'); p(lewo, gora + 1, w, 9, '#ffffff'); p(Math.round(sx) - 1, gora + 11, 3, 2, '#ffffff');
    Robbo.pisanki.druk(ctx, tekst, lewo + 4, gora + 2, '#20263f');
  }
  // Kafel na osobnym plotnie, bo przy obrocie z arkusza zagladalyby brzegi sasiednich.
  const kafelki = new Map();
  function kafelek(nazwa) {
    if (!kafelki.has(nazwa)) { const c = plotno(16, 16); ekran.kafelNa(c.getContext('2d'), nazwa); kafelki.set(nazwa, c); }
    return kafelki.get(nazwa);
  }
  function rysujWidownie() {
    const ctx = widownia.getContext('2d'), r = t - ROG_MS, teraz = performance.now(), dt = Math.min(60, teraz - ostatnio), cisza = teraz < ciszaDo;
    ostatnio = teraz;
    ustawWidownie();
    ctx.clearRect(0, 0, LW, LH);
    const radosc = r > 250 && r < PO_ROGU_MS - 600, napiecie = (r > PUDLO_R - 1900 && r < PUDLO_R + 200) || (r > -2000 && r <= 250);
    const smutek = zakres((r - PUDLO_R - 300) / 500) * (1 - zakres((r - PUDLO_R - 2500) / 500)); // westchnienie: oklapli
    const doRogu = r > PUDLO_R + 2000 ? (rog.prawo ? 1 : -1) : rog.prawo ? -1 : 1; // w ktora strone teraz leci
    miejsca.forEach((m, i) => {
      // Przychodza podskokami z dwoch stron, a gdy ktos nacisnie klawisz za wczesnie, juz siedza.
      const p = cisza ? 1 : zakres((t - PRZYCHODZA_MS - i * 350) / IDA_MS), strona = i ? 1 : -1, idzie = p < 1;
      if (p <= 0) return;
      const sx = miedzyX(OBRAZ_X + m.x, i, p);
      const cel = idzie || radosc ? 0 : napiecie ? doRogu * 17 : smutek > 0.1 ? 0 : Math.max(-8, Math.min(8, (x + W / 2 - m.x) / 16));
      m.kat += (cel - m.kat) * Math.min(1, dt / 160);
      const skok = radosc ? Math.abs(Math.sin(r / 175 + i * 1.2)) * 30 : idzie ? Math.abs(Math.sin(p * Math.PI * 5)) * 9 : 0;
      const kier = cisza && !radosc && !idzie ? (i ? 'gora' : 'dol') : idzie ? (i ? 'lewo' : 'prawo') : radosc ? ['gora', 'dol', 'gora', strona > 0 ? 'lewo' : 'prawo'][Math.floor(r / 420 + i) % 4] : smutek > 0.4 ? (i ? 'lewo' : 'prawo') : 'gora';
      const klatka = idzie || radosc ? Math.floor(teraz / 110) % 2 : 0, wstaje = napiecie ? 4 : 0, oklapl = Math.round(smutek * 5);
      ctx.save();
      ctx.fillStyle = 'rgba(0, 0, 0, 0.3)'; ctx.fillRect(Math.round(sx) - 17, LH - 4, 34, 3);
      ctx.translate(Math.round(sx), LH - 2 - Math.round(skok) - wstaje);
      ctx.rotate((m.kat * Math.PI) / 180);
      ctx.beginPath(); ctx.rect(-40, -80, 80, 80 + (skok || wstaje ? 6 : 0)); ctx.clip(); // oklaply robot zapada sie za krawedz siedzenia
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(kafelek(`robot-${kier}${klatka}`), -BOK / 2, -BOK + oklapl, BOK, BOK);
      ctx.restore();
      const mowi = cisza && !radosc ? (i ? '' : 'SHH!') : r < PUDLO_R - 1500 ? '' : r < PUDLO_R ? '!' : r < PUDLO_R + 350 ? '' : r < PUDLO_R + 2400 ? ['AWW...', 'SO CLOSE'][i] : r < -1600 ? '' : r < 0 ? '!' : radosc ? ['YES!', 'WOW!'][i] : '';
      if (mowi) dymek(ctx, mowi, sx + Math.sin((m.kat * Math.PI) / 180) * BOK, LH - BOK - 3 - skok - wstaje + oklapl);
    });
  }
  // x robota na plotnie: od brzegu do jego miejsca
  const miedzyX = (cel, i, p) => { const od = i ? LW + 26 : -26; return od + (cel - od) * p; };

  // --- Peknieta szyba: osobne plotno nad obrazem, zostaje po obudzeniu, dopoki ktos nie wylaczy monitora ---
  const szyba = { plotno: plotno(ekran.W, ekran.H), pekla: false };
  szyba.plotno.id = 'pekniecie';
  szyba.plotno.hidden = true;
  document.getElementById('rama').append(szyba.plotno);
  // Pekniecie jak pajeczyna: promienie z rogu polaczone nierownymi, miejscami urwanymi lukami. Za kazdym razem troche inne.
  // Punkty [od brzegu, od dolu] licza sie od rogu.
  const LUKI = [9, 19, 31, 45, 62];
  function narysujPekniecie() {
    const ctx = szyba.plotno.getContext('2d'), swiatlo = new Map(), los = Math.random; // 'a,b' -> krycie; bierze sie najjasniejsze, wiec linie sie nie sumuja
    const linia = (punkty, od, dokad) => punkty.slice(1).forEach(([x1, y1], i, { length }) => {
      const [x0, y0] = punkty[i], n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
      for (let j = 0; j <= n; j++) {
        const p = j / n, k = Math.round(x0 + (x1 - x0) * p) + ',' + Math.round(y0 + (y1 - y0) * p), krycie = od + ((dokad - od) * (i + p)) / length;
        swiatlo.set(k, Math.max(swiatlo.get(k) || 0, krycie));
      }
    });
    const punkt = (kat, d) => [Math.cos(kat) * d, Math.sin(kat) * d];
    // Promienie w nierownych odstepach. Trzy biegna dalej jako dlugie, ledwie widoczne rysy.
    const PROMIENI = 9, dlugie = [1 + Math.floor(los() * 2), 4, 6 + Math.floor(los() * 2)];
    const promienie = Array.from({ length: PROMIENI }, (_, i) => {
      const kat = ((2 + (86 * i) / (PROMIENI - 1) + (i % (PROMIENI - 1) ? (los() - 0.5) * 6 : 0)) * Math.PI) / 180, skret = (los() - 0.5) * 0.004;
      const daleko = dlugie.includes(i) ? 110 + los() * 55 : 52 + los() * 34;
      return { daleko, w: (d) => punkt(kat + skret * d, d) };
    });
    for (const { daleko, w } of promienie) linia(Array.from({ length: 9 }, (_, i) => w((daleko * i) / 8)), 0.62, daleko > 90 ? 0.1 : 0.18);
    // Luki: miedzy promieniami lekko wklesle, jak nitki pajeczyny. Im dalej od rogu, tym czesciej urwane.
    LUKI.forEach((d, nr) => {
      const naPromieniu = promienie.map(() => d * (0.88 + los() * 0.24));
      for (let i = 1; i < PROMIENI; i++) {
        const [a, b] = [promienie[i - 1], promienie[i]], [da, db] = [naPromieniu[i - 1], naPromieniu[i]];
        if (da > a.daleko || db > b.daleko || los() < nr * 0.075) continue;
        const [p, q] = [a.w(da), b.w(db)], srodek = [((p[0] + q[0]) / 2) * 0.9, ((p[1] + q[1]) / 2) * 0.9], urwana = los() < 0.06 + nr * 0.05;
        linia(urwana ? [p, srodek] : [p, srodek, q], 0.52 - nr * 0.055, 0.48 - nr * 0.055);
      }
    });
    for (let i = 0; i < 14; i++) linia([[0, 0], punkt(((3 + i * 6.4 + los() * 4) * Math.PI) / 180, 4 + los() * 9)], 0.75, 0.25); // drobne odpryski w samym rogu
    ctx.clearRect(0, 0, ekran.W, ekran.H);
    const kropka = (a, b, kolor) => { ctx.fillStyle = kolor; ctx.fillRect(rog.prawo ? ekran.W - 1 - a : a, rog.dol ? ekran.H - 1 - b : b, 1, 1); };
    for (const [k, krycie] of swiatlo) {
      const [a, b] = k.split(',').map(Number);
      kropka(a, b, `rgba(232, 242, 255, ${krycie.toFixed(2)})`);
      if (!swiatlo.has(`${a + 1},${b + 1}`)) kropka(a + 1, b + 1, `rgba(0, 0, 0, ${(krycie * 0.5).toFixed(2)})`); // cien, zeby bylo widac grubosc szkla
    }
  }
  // Bez biurka nie ma wylacznika monitora, wiec szyba naprawia sie sama po obudzeniu.
  function pokazSzybe() {
    if (szyba.pekla && !wygaszacz.aktywny && !ustawienia.monitor) szyba.pekla = false;
    if (szyba.plotno.hidden === szyba.pekla) szyba.plotno.hidden = !szyba.pekla;
    if (widownia.hidden === wygaszacz.aktywny) widownia.hidden = !wygaszacz.aktywny;
  }

  // Pierwszego wygaszacza nie da sie wylaczyc, dopoki logo nie trafi w rog. Kazdy nastepny znika od razu.
  const uparty = () => wygaszacz.aktywny && !ustawienia.widzialRog;

  const wygaszacz = {
    poMs: 60000,
    aktywny: false,
    aktywnosc() { bezczynnosc = 0; },
    naprawSzybe() { szyba.pekla = false; },
    get czas() { return t; }, set czas(ms) { t = ms; }, // do prob

    krok(dt, scena) {
      pokazSzybe();
      if (!scena || !(scena.spoczynek ?? true)) { bezczynnosc = 0; return; }
      bezczynnosc += dt;
      if (!wygaszacz.aktywny) {
        if (bezczynnosc < wygaszacz.poMs) return;
        znaczki = znaczki || KOLORY.map(znaczek);
        const inne = [[false, false], [true, false], [false, true], [true, true]].filter(([p, d]) => p !== rog.prawo || d !== rog.dol), [prawo, dol] = inne[Math.floor(Math.random() * inne.length)];
        rog = { prawo, dol };
        t = 0; trafil = false; odbic = '';
        wygaszacz.aktywny = true;
        scena.wTle?.(); // gra w toku dostaje pauze
      }
      const bylo = t;
      t += dt;
      if (bylo < WESTCHNIENIE_MS && t >= WESTCHNIENIE_MS) dzwiek.graj('westchnienie');
      if (t < ROG_MS) { przedRogiem((ROG_MS - t) / 1000); return; }
      if (!trafil) { przedRogiem(0); trafienie(); }
      if (t > ROG_MS + PO_ROGU_MS && !ustawienia.widzialRog) { ustawienia.widzialRog = true; pamiec.zapiszUstawienia(); }
      if (t < ROG_MS + UTKNELO_MS) return; // z wrazenia chwile stoi w rogu
      x += (vx * PREDKOSC * dt) / 1000;
      y += (vy * PREDKOSC * dt) / 1000;
      const [bokX, bokY] = [x <= 0 || x >= DROGA_X, y <= 0 || y >= DROGA_Y];
      if (!bokX && !bokY) return;
      // Kolejne trafienia sa juz czystym przypadkiem, ale tez trzeba je uczcic.
      const wRogu = Math.min(x, DROGA_X - x) < 2 && Math.min(y, DROGA_Y - y) < 2;
      if (bokX) vx = x <= 0 ? 1 : -1;
      if (bokY) vy = y <= 0 ? 1 : -1;
      kolor = (kolor + 1) % KOLORY.length;
      if (wRogu) {
        efekty.iskry(x < ekran.W / 2 - W / 2 ? 4 : ekran.W - 4, y < ekran.H / 2 - H / 2 ? 4 : ekran.H - 4, KOLORY, 70, 150);
        dzwiek.graj('statekGotowy');
      }
    },

    rysuj() {
      ekran.prostokat(0, 0, ekran.W, ekran.H, '#000000');
      ekran.ctx.drawImage(znaczki[kolor], Math.round(x), Math.round(y));
      rysujWidownie();
    },
  };
  const WESTCHNIENIE_MS = ROG_MS + PUDLO_R + 450;

  // Odliczanie zeruje klawisz albo dzialanie, ktore cos zmienilo (aktywnosc). Puste stukniecie i ruch myszy nic nie znacza.
  // Spiacy ekran budzi klawisz, przycisk albo dotkniecie obrazu gry. To pierwsze nacisniecie nie trafia do gry.
  function polknij(e) {
    e.stopImmediatePropagation();
    if (!(e.ctrlKey || e.metaKey || /^F\d/.test(e.key))) e.preventDefault(); // odswiezanie strony itp. zawsze dziala
  }
  function obudz() {
    if (uparty()) { ciszaDo = performance.now() + 1100; return; }
    wygaszacz.aktywny = false;
    wygaszacz.aktywnosc();
    efekty.czysc();
  }
  addEventListener('keydown', (e) => {
    if (wygaszacz.aktywny) { obudz(); polknij(e); } else wygaszacz.aktywnosc();
  }, true);
  let bezKlikniecia = 0; // po takim nacisnieciu przychodzi jeszcze 'click', ktory tez trzeba pominac
  addEventListener('pointerdown', (e) => {
    if (!wygaszacz.aktywny) return;
    if (e.target.closest?.('button, #krzyzak, #ekran, #ekran97')) obudz();
    bezKlikniecia = performance.now() + 600;
    polknij(e);
  }, true);
  addEventListener('click', (e) => { if (performance.now() < bezKlikniecia) polknij(e); }, true);
  Robbo.wygaszacz = wygaszacz;
})();
