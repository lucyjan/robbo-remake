// Rysowanie nieruchomej planszy: miniatury w wyborze kampanii i cala plansza w edytorze.
(function () {
  'use strict';
  const Robbo = (window.Robbo = window.Robbo || {});
  const { TELEPORTY, PRZEJSCIA, KOLUMNY, WIERSZE, plotno } = Robbo;
  const ZWYKLE = { b: 'blok', z: 'krata', t: 'sruba0', o: 'bomba0', l: 'zycie', q: 'punkty500', p: 'punkty1000', k: 'statek0', r: 'robot-dol0' };
  let arkusz = null;

  // Kafel na dowolnym plotnie, w podanym rozmiarze.
  function kafelNa(ctx, nazwa, x, y, bok) {
    arkusz = arkusz || Robbo.arkusz();
    const i = arkusz.klatki[nazwa], K = arkusz.rozmiar;
    if (i === undefined) throw new Error('Nie ma kafla: ' + nazwa);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(arkusz.canvas, (i % arkusz.kolumn) * K, Math.floor(i / arkusz.kolumn) * K, K, K, x, y, bok, bok);
  }

  // Ktory kafel pokazuje dany znak planszy. null: sama podloga.
  function kafelPola(znak, x, y, motyw) {
    if (znak === '1') return `mur${motyw}-${(x * 7 + y * 13) % 4}`;
    if (ZWYKLE[znak]) return ZWYKLE[znak];
    if ('6789'.includes(znak)) return 'klucz' + znak;
    if ('2345'.includes(znak)) return 'drzwi' + znak;
    if (PRZEJSCIA.includes(znak)) return 'przejscie0';
    const i = TELEPORTY.indexOf(znak);
    return i < 0 ? null : `teleport${TELEPORTY.substr(i & ~1, 2)}0`;
  }

  function polePlanszy(ctx, znak, x, y, motyw, px, py, bok) {
    if (znak !== '1') kafelNa(ctx, 'podloga' + ((x + y) % 2), px, py, bok);
    const nazwa = kafelPola(znak, x, y, motyw);
    if (nazwa) kafelNa(ctx, nazwa, px, py, bok);
  }

  // Miniatura pierwszego pomieszczenia.
  function podgladPoziomu(poziom, bok) {
    const c = plotno(KOLUMNY * bok, WIERSZE * bok), ctx = c.getContext('2d');
    poziom.pomieszczenia[0].forEach((wiersz, y) => [...wiersz].forEach((znak, x) => polePlanszy(ctx, znak, x, y, poziom.motyw || 0, x * bok, y * bok, bok)));
    return c;
  }

  Object.assign(Robbo, { kafelNa, polePlanszy, podgladPoziomu });
})();
