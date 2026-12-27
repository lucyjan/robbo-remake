// Testy zasad gry. Otworz testy/index.html w przegladarce.
(function () {
  'use strict';
  const { Gra, Rozgrywka, KOLUMNY, WIERSZE, KIERUNKI } = Robbo;
  const wyniki = [];
  function test(nazwa, funkcja) {
    try { funkcja(); wyniki.push([nazwa]); } catch (b) { wyniki.push([nazwa, b.message]); }
  }
  function rowne(jest, ma, co = 'wartość') {
    const [a, b] = [JSON.stringify(jest), JSON.stringify(ma)];
    if (a !== b) throw new Error(`${co}: jest ${a}, a powinno być ${b}`);
  }

  // Maly poziom z podanych wierszy, reszta planszy to mur.
  const pokoj = (...wiersze) => Array.from({ length: WIERSZE }, (_, y) => (wiersze[y] || '').padEnd(KOLUMNY, '1'));
  const poziom = (pokoje, reszta = {}) => ({ czas: { latwy: 50, sredni: 30, trudny: 10 }, bomby: 0, premia: 100, pomieszczenia: pokoje, ...reszta });
  const gra = (...wiersze) => new Gra(poziom([pokoj(...wiersze)]));
  const idz = (g, trasa) => [...trasa].flatMap((z) => g.ruch({ l: 'lewo', p: 'prawo', g: 'gora', d: 'dol' }[z]));
  const gdzie = (g) => [g.robot.x, g.robot.y];

  test('Oryginalne plansze są poprawne', () => {
    rowne(Robbo.sprawdzPlansze(Robbo.PLANSZE), []);
    rowne(Robbo.PLANSZE.poziomy.length, 8, 'liczba poziomów');
  });
  test('Sprawdzanie wykrywa brak robota i statku oraz teleport bez pary', () => {
    rowne(Robbo.sprawdzPoziom(poziom([pokoj('A ')])).length, 3);
  });
  test('Mur i krata zatrzymują robota', () => {
    const g = gra('1r1', '1z1'); idz(g, 'lpd'); rowne(gdzie(g), [1, 0]);
  });
  test('Blok przesuwa się na puste pole', () => {
    const g = gra('rb 1'); idz(g, 'p'); rowne(gdzie(g), [1, 0]); rowne(g.pole(2, 0), 'b');
  });
  test('Bloku nie da się wepchnąć w mur, drugi blok ani śrubkę', () => {
    for (const w of ['rb1', 'rbb ', 'rbt ']) { const g = gra(w); idz(g, 'p'); rowne(gdzie(g), [0, 0], w); }
  });
  test('Klucz otwiera drzwi swojego koloru, a nie innego', () => {
    const g = gra('r62 3'); idz(g, 'pppp'); rowne(gdzie(g), [3, 0]); rowne(g.punkty, 75 + 50, 'punkty');
  });
  test('Do statku wchodzi się dopiero po zebraniu wszystkich śrubek', () => {
    const g = gra('krt'); idz(g, 'l'); rowne(g.stan, 'gra'); idz(g, 'pll'); rowne(g.stan, 'koniec');
  });
  test('Punkty i dodatkowe życie', () => {
    const g = gra('rpqlto'); idz(g, 'ppppp'); rowne(g.punkty, 1000 + 500 + 150 + 65); rowne(g.zycia, 1, 'życia'); rowne(g.bomby, 1, 'bomby');
  });
  test('Teleport wyrzuca za drugim teleportem w kierunku ruchu', () => {
    const g = gra('rA1B  1'); idz(g, 'p'); rowne(gdzie(g), [4, 0]);
  });
  test('Teleport nie działa, gdy wyjście jest zablokowane', () => {
    const g = gra('rA1B1'); idz(g, 'p'); rowne(gdzie(g), [0, 0]);
  });
  test('Za teleportem można od razu popchnąć blok i zebrać śrubkę', () => {
    const g = gra('rA1Bb 1'); idz(g, 'p'); rowne(gdzie(g), [4, 0]); rowne(g.pole(5, 0), 'b');
    const h = gra('rA1Bt1'); idz(h, 'p'); rowne(h.sruby, 0, 'śrubki');
  });
  test('Przejście prowadzi do drugiego pomieszczenia i z powrotem', () => {
    const g = new Gra(poziom([pokoj('rG', 'k'), pokoj('1Ht')]));
    rowne(g.sruby, 1, 'śrubki z obu pomieszczeń');
    idz(g, 'p'); rowne(g.nr, 1, 'pomieszczenie');
    idz(g, 'p'); rowne(g.sruby, 0, 'śrubki');
    idz(g, 'l'); rowne([g.nr, ...gdzie(g)], [0, 1, 0]);
    idz(g, 'ld'); rowne(g.stan, 'koniec');
  });
  test('Bomba niszczy kraty, bloki i bomby w kwadracie 3x3, a śrubki i mury zostają', () => {
    const g = new Gra(poziom([pokoj('zbo  ', 't r  ', '11z  ')], { bomby: 1 }));
    g.podlozBombe('lewo'); rowne(g.pole(1, 1), '1', 'bomba jest przeszkodą'); idz(g, 'pp');
    rowne(g.uplyw(1999), [], 'przed czasem'); g.uplyw(1);
    rowne(g.pokoje[0].slice(0, 3).map((w) => w.slice(0, 3).join('')), ['   ', 't  ', '11 ']);
    rowne([g.stan, g.punkty], ['gra', 100]);
  });
  test('Wybuch obok robota zabija', () => {
    const g = new Gra(poziom([pokoj('r  ')], { bomby: 1 })); g.podlozBombe('prawo'); g.uplyw(2000); rowne(g.stan, 'smierc');
  });
  test('Z podłożoną bombą nie da się zmienić pomieszczenia', () => {
    const g = new Gra(poziom([pokoj('rG', ' '), pokoj('1H')], { bomby: 1 })); g.podlozBombe('dol'); idz(g, 'p'); rowne(g.nr, 0);
  });
  test('Koniec czasu zabija, a gra bez limitu trwa dalej', () => {
    const g = gra('r'); g.uplyw(30000); rowne(g.stan, 'smierc');
    const h = new Gra(poziom([pokoj('r')]), { zCzasem: false }); h.uplyw(1e7); rowne(h.stan, 'gra');
  });
  test('Zegar może iść wolniej, a bomba wybucha zawsze po 2 sekundach', () => {
    const g = new Gra(poziom([pokoj('r   ')], { bomby: 1 })); idz(g, 'p'); g.podlozBombe('prawo'); idz(g, 'l');
    g.uplyw(1999, 1000); rowne([g.czas, Boolean(g.bomba)], [29000, true]); g.uplyw(1, 0); rowne(g.bomba, null, 'bomba');
  });
  test('Premia za poziom i za czas', () => {
    const g = gra('rk'); g.uplyw(5000); idz(g, 'p'); while (g.naliczPremie()); rowne(g.punkty, 100 + 25 * 10);
  });
  test('Nieudana próba zabiera życie i nie daje punktów', () => {
    const zapisy = [];
    const r = new Rozgrywka({ plansze: { zycia: 2, poziomy: [poziom([pokoj('rk')]), poziom([pokoj('rk')])] }, trudnosc: 'sredni', zCzasem: true, zapisz: (s) => zapisy.push(s) });
    rowne(r.strataZycia(), true); rowne([r.zycia, r.punkty], [1, 0]);
    rowne(r.ukonczony({ punkty: 500, zycia: 1 }), true); rowne([r.nr, r.zycia, r.punkty], [1, 2, 500]);
    rowne(r.ukonczony({ punkty: 1, zycia: 0 }), false, 'ostatni poziom'); rowne(zapisy.at(-1), null, 'zapis po końcu');
  });
  test('Labirynt z poziomu 7 da się przejść w 15 sekund', () => {
    const p = Robbo.PLANSZE.poziomy[6], start = new Gra(p), cel = start.znajdz('k');
    const odleglosc = new Map([[gdzie(start).join(), 0]]), kolejka = [gdzie(start)];
    while (kolejka.length) {
      const [x, y] = kolejka.shift();
      for (const [dx, dy] of Object.values(KIERUNKI)) {
        const klucz = [x + dx, y + dy].join();
        if (start.pole(x + dx, y + dy) === '1' || odleglosc.has(klucz)) continue;
        odleglosc.set(klucz, odleglosc.get([x, y].join()) + 1);
        kolejka.push([x + dx, y + dy]);
      }
    }
    const kroki = odleglosc.get([cel.x, cel.y].join()), sekundy = (kroki * 110) / 1000;
    wyniki.push([`(droga w labiryncie: ${kroki} pól, ${sekundy.toFixed(1)} s ruchu)`]);
    if (!(sekundy < p.czas.trudny - 2)) throw new Error(`potrzeba ${sekundy} s z ${p.czas.trudny} s`);
  });

  // Trasy znalazl narzedzia/rozwiazywacz.js. Tu odgrywamy je na prawdziwych zasadach i w limicie czasu.
  Robbo.TRASY.forEach((trasa, i) => {
    if (!trasa) return;
    test(`Poziom ${i + 1} da się przejść`, () => {
      const RUCH = { l: 'lewo', p: 'prawo', g: 'gora', d: 'dol' };
      const g = new Gra(Robbo.PLANSZE.poziomy[i], { trudnosc: 'trudny' });
      for (let n = 0; n < trasa.length && g.stan === 'gra'; n++) {
        if (trasa[n] === 'B') g.podlozBombe(RUCH[trasa[++n]]);
        else if (trasa[n] === 'W') while (g.bomba) g.uplyw(10);
        else g.uplyw(g.ruch(RUCH[trasa[n]])[0].typ === 'teleport' ? 320 : 110);
      }
      rowne(g.stan, 'koniec', 'stan gry');
      wyniki.push([`(poziom ${i + 1}: ${trasa.length} ruchów, zostało ${Math.round(g.czas / 1000)} s z ${g.czasMax / 1000} s)`]);
    });
  });

  const zle = wyniki.filter((w) => w[1]);
  document.getElementById('wynik').textContent = zle.length ? `Nie przeszło: ${zle.length}` : 'Wszystkie testy przeszły';
  document.getElementById('lista').append(...wyniki.map(([nazwa, blad]) => {
    const li = document.createElement('li');
    li.className = blad ? 'zle' : 'ok';
    li.textContent = blad ? `${nazwa}\n${blad}` : nazwa;
    return li;
  }));
})();
