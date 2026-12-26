// Plotno gry i rysowanie: kafle, tekst, obrazy, prostokaty.
(function () {
  'use strict';
  const Robbo = (window.Robbo = window.Robbo || {});
  const { PALETA, plotno } = Robbo;
  const W = 336, H = 240;

  const canvas = document.getElementById('ekran');
  const rama = document.getElementById('rama');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  // Od 2x w gore jeden piksel gry to calkowita liczba pikseli ekranu, zeby wszystkie byly rowne.
  function dopasuj() {
    const { clientWidth, clientHeight } = rama.parentElement, gestosc = devicePixelRatio || 1;
    const z = Math.min(clientWidth / W, clientHeight / H) * gestosc;
    const calkowita = z >= 2 && !document.body.classList.contains('dotyk'); // telefon jest maly, wiec tam wazniejsza jest cala szerokosc
    const skala = (calkowita ? Math.floor(z) : z) / gestosc;
    rama.style.width = W * skala + 'px';
    rama.style.height = H * skala + 'px';
    rama.style.setProperty('--piksel', skala + 'px');
  }
  new ResizeObserver(dopasuj).observe(rama.parentElement);
  addEventListener('resize', dopasuj); // zmiana powiekszenia strony
  dopasuj();

  // Punkt ze strony na wspolrzedne gry.
  function punkt(cx, cy) {
    const r = canvas.getBoundingClientRect();
    return { x: ((cx - r.left) / r.width) * W, y: ((cy - r.top) / r.height) * H };
  }

  const arkusz = Robbo.arkusz();
  const czcionka = Robbo.czcionka();
  const barwione = new Map();

  function kafel(nazwa, x, y, skala = 1) {
    const i = arkusz.klatki[nazwa], K = arkusz.rozmiar, w = K * skala, o = (K - w) / 2;
    if (i === undefined) throw new Error('Nie ma kafla: ' + nazwa);
    if (w < 1) return;
    ctx.drawImage(arkusz.canvas, (i % arkusz.kolumn) * K, Math.floor(i / arkusz.kolumn) * K, K, K,
      Math.round(x + o), Math.round(y + o), Math.round(w), Math.round(w));
  }

  // Kafel na innym plotnie niz ekran gry, w lewym gornym rogu.
  function kafelNa(cel, nazwa) {
    const i = arkusz.klatki[nazwa], K = arkusz.rozmiar;
    cel.drawImage(arkusz.canvas, (i % arkusz.kolumn) * K, Math.floor(i / arkusz.kolumn) * K, K, K, 0, 0, K, K);
  }

  // Canvas nie umie barwic bitmap, wiec kazdy kolor czcionki dostaje wlasna kopie.
  function czcionkaWKolorze(kolor) {
    if (!barwione.has(kolor)) {
      const c = plotno(czcionka.canvas.width, czcionka.canvas.height), k = c.getContext('2d');
      k.drawImage(czcionka.canvas, 0, 0);
      k.globalCompositeOperation = 'source-in';
      k.fillStyle = kolor;
      k.fillRect(0, 0, c.width, c.height);
      barwione.set(kolor, c);
    }
    return barwione.get(kolor);
  }

  const szerokosc = (napis, skala = 1) => (String(napis).length * czcionka.w - 1) * skala;

  function litery(napis, x, y, kolor, skala) {
    const obrazek = czcionkaWKolorze(kolor), { w, h, naWiersz, znaki } = czcionka;
    [...String(napis)].forEach((znak, n) => {
      const i = znaki.indexOf(znak);
      if (i >= 0) ctx.drawImage(obrazek, (i % naWiersz) * w, Math.floor(i / naWiersz) * h, w, h, Math.round(x) + n * w * skala, Math.round(y), w * skala, h * skala);
    });
  }

  function tekst(napis, x, y, kolor = PALETA.w, skala = 1) {
    litery(napis, x + skala, y + skala, PALETA.k, skala);
    litery(napis, x, y, kolor, skala);
  }

  const tekstSrodek = (napis, y, kolor, skala = 1, x = W / 2) => tekst(napis, x - szerokosc(napis, skala) / 2, y, kolor, skala);

  // Obraz zaczepiony w srodku.
  function obraz(img, x, y, skala = 1) {
    const w = img.width * skala, h = img.height * skala;
    if (w >= 1) ctx.drawImage(img, Math.round(x - w / 2), Math.round(y - h / 2), Math.round(w), Math.round(h));
  }

  function prostokat(x, y, w, h, kolor) {
    ctx.fillStyle = kolor;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  function okno(x, y, w, h) {
    prostokat(x, y, w, h, PALETA.k);
    prostokat(x + 1, y + 1, w - 2, h - 2, PALETA.C);
    prostokat(x + 2, y + 2, w - 4, h - 4, '#0a1030');
  }

  Robbo.ekran = {
    W, H, ctx, dopasuj, punkt, kafel, kafelNa, tekst, tekstSrodek, szerokosc, obraz, prostokat, okno,
    crt(wlacz) { rama.classList.toggle('crt', wlacz); },
    klatki: Object.keys(arkusz.klatki),
  };
})();
