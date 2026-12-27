// Wygaszacz ekranu: logo ROBBO odbija sie od krawedzi i zmienia kolor, jak w dawnych odtwarzaczach DVD.
// Wlacza sie, gdy dlugo nikt niczego nie rusza, a scena na to pozwala (scena.spoczynek, domyslnie tak).
(function () {
  'use strict';
  const Robbo = (window.Robbo = window.Robbo || {});
  const { ekran, efekty, dzwiek, napis, plotno, PALETA } = Robbo;
  const W = 92, H = 43, PREDKOSC = 40; // logo w pikselach gry i ruch w pikselach na sekunde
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

  const wygaszacz = {
    poMs: 120000,
    aktywny: false,

    krok(dt, scena) {
      if (!scena || !(scena.spoczynek ?? true)) { bezczynnosc = 0; return; }
      bezczynnosc += dt;
      if (!wygaszacz.aktywny) {
        if (bezczynnosc < wygaszacz.poMs) return;
        znaczki = znaczki || KOLORY.map(znaczek);
        x = Math.random() * (ekran.W - W);
        y = Math.random() * (ekran.H - H);
        wygaszacz.aktywny = true;
      }
      x += (vx * PREDKOSC * dt) / 1000;
      y += (vy * PREDKOSC * dt) / 1000;
      const [bokX, bokY] = [x <= 0 || x >= ekran.W - W, y <= 0 || y >= ekran.H - H];
      if (!bokX && !bokY) return;
      // Idealne trafienie w rog trzeba uczcic.
      const wRogu = Math.min(x, ekran.W - W - x) < 2 && Math.min(y, ekran.H - H - y) < 2;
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
    },
  };

  // Pierwszy klawisz albo dotkniecie tylko budzi ekran i nie trafia do gry.
  // Sam ruch myszy nic nie znaczy, bo latwo ja potracic i wygaszacz prawie nigdy by sie nie wlaczyl.
  function obudz(e) {
    bezczynnosc = 0;
    if (!wygaszacz.aktywny) return;
    wygaszacz.aktywny = false;
    efekty.czysc();
    e.stopImmediatePropagation();
    e.preventDefault();
  }
  addEventListener('keydown', obudz, true);
  addEventListener('pointerdown', obudz, true);

  Robbo.wygaszacz = wygaszacz;
})();
