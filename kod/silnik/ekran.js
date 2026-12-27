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

  // Ile miejsca wokol gry trzeba zostawic na ozdoby, w pikselach gry (zob. stanowisko.js).
  // przyciski: ile jeszcze zajmuja nad ozdobami przyciski na telefonie, w pikselach strony.
  const BEZ_OTOCZENIA = { lewo: 0, prawo: 0, gora: 0, dol: 0, przyciski: 0 };
  let otoczenie = () => BEZ_OTOCZENIA;

  // Od 2x w gore jeden piksel gry to calkowita liczba pikseli ekranu, zeby wszystkie byly rowne.
  function dopasuj() {
    const { clientWidth, clientHeight } = rama.parentElement, gestosc = devicePixelRatio || 1;
    const o = otoczenie();
    const z = Math.min(clientWidth / (W + o.lewo + o.prawo), (clientHeight - o.przyciski) / (H + o.gora + o.dol)) * gestosc;
    let calkowita = z >= 2 && !document.body.classList.contains('dotyk'); // telefon jest maly, wiec tam wazniejsza jest cala szerokosc
    if (o.gora && z / Math.floor(z) > 1.15) calkowita = false; // z ozdobami gra i tak jest mniejsza, wiec nie tracimy wiecej
    const skala = (calkowita ? Math.floor(z) : z) / gestosc;
    rama.style.width = W * skala + 'px';
    rama.style.height = H * skala + 'px';
    rama.style.setProperty('--piksel', skala + 'px');
    // Gra stoi na srodku, a odsuwa sie tylko o tyle, ile brakuje ozdobom po danej stronie.
    const przesun = (okno, gra, przed, za) => {
      const wolne = (okno / skala - gra) / 2;
      return Math.round((Math.max(0, przed - wolne) - Math.max(0, za - wolne)) * skala * gestosc) / gestosc + 'px';
    };
    rama.style.left = przesun(clientWidth, W, o.lewo, o.prawo);
    rama.style.top = przesun(clientHeight, H, o.gora + o.przyciski / skala, o.dol);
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

  function tekst(napis, x, y, kolor = PALETA.w, skala = 1, cien = true) {
    if (cien) litery(napis, x + skala, y + skala, PALETA.k, skala);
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

  // Drugie plotno, 640x480, na wersje gry z 1997 roku. Zaslania zwykle (zob. rok1997.js).
  const canvas97 = document.getElementById('ekran97');
  const warstwa97 = { ctx: canvas97.getContext('2d'), pokaz(tak) { if (canvas97.hidden === tak) canvas97.hidden = !tak; } };

  Robbo.ekran = {
    W, H, ctx, warstwa97, dopasuj, punkt, szerokoscNaStronie: () => rama.offsetWidth, kafel, kafelNa, tekst, tekstSrodek, szerokosc, obraz, prostokat, okno,
    ustawOtoczenie(funkcja) { otoczenie = () => ({ ...BEZ_OTOCZENIA, ...funkcja() }); },
    crt(wlacz) { rama.classList.toggle('crt', wlacz); },
    klatki: Object.keys(arkusz.klatki),
  };
})();
