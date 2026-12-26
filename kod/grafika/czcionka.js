// Czcionka bitmapowa i duze napisy.
(function () {
  'use strict';
  const Robbo = (window.Robbo = window.Robbo || {});
  const { PALETA, plotno } = Robbo;

  // Czcionka 5x7: siedem 5-bitowych wierszy na znak.
  const ZNAKI = {
    A: '0E11111F111111', B: '1E11111E11111E', C: '0E11101010110E', D: '1E11111111111E',
    E: '1F10101E10101F', F: '1F10101E101010', G: '0E11101711110E', H: '1111111F111111',
    I: '0E04040404040E', J: '0702020202120C', K: '11121418141211', L: '1010101010101F',
    M: '111B1515111111', N: '11191513111111', O: '0E11111111110E', P: '1E11111E101010',
    Q: '0E11111115120D', R: '1E11111E141211', S: '0F10100E01011E', T: '1F040404040404',
    U: '1111111111110E', V: '11111111110A04', W: '11111115151B11', X: '11110A040A1111',
    Y: '11110A04040404', Z: '1F01020408101F',
    0: '0E11131519110E', 1: '040C040404040E', 2: '0E11010608101F', 3: '1F01020601110E',
    4: '02060A121F0202', 5: '1F101E0101110E', 6: '0608101E11110E', 7: '1F010204080808',
    8: '0E11110E11110E', 9: '0E11110F01020C',
    '!': '04040404040004', '.': '00000000000C0C', ':': '000C0C000C0C00', '-': '0000001F000000',
    '/': '01010204081010', '\\': '10100804020101', ',': '00000000060204', '?': '0E110102040004', '+': '0004041F040400', '>': '08040201020408',
    '<': '02040810080402', '_': '0000000000001F', "'": '04040800000000', '(': '02040808080402', ')': '08040202020408', ' ': '00000000000000',
  };
  const PORZADEK = Object.keys(ZNAKI).join('');
  const bit = (znak, x, y) => (parseInt((ZNAKI[znak] || ZNAKI[' ']).substr(y * 2, 2), 16) >> (4 - x)) & 1;

  // Biala czcionka w siatce 6x8, 16 znakow w wierszu.
  function czcionka() {
    const naWiersz = 16;
    const canvas = plotno(naWiersz * 6, Math.ceil(PORZADEK.length / naWiersz) * 8);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    [...PORZADEK].forEach((znak, i) => {
      for (let y = 0; y < 7; y++) for (let x = 0; x < 5; x++) {
        if (bit(znak, x, y)) ctx.fillRect((i % naWiersz) * 6 + x, Math.floor(i / naWiersz) * 8 + y, 1, 1);
      }
    });
    return { canvas, znaki: PORZADEK, naWiersz, w: 6, h: 8 };
  }

  // Duzy napis: pasy koloru z gory na dol, czarny obrys i opcjonalna bryla w glab.
  function napis(tekst, skala, kolory, { glebia = 0, kolorGlebi = PALETA.D } = {}) {
    const m = 2;
    const canvas = plotno((tekst.length * 6 - 1) * skala + m * 2 + 1 + glebia, 7 * skala + m * 2 + 1 + glebia);
    const ctx = canvas.getContext('2d');
    const rysuj = (dx, dy, kolorDla) => {
      [...tekst].forEach((znak, i) => {
        for (let y = 0; y < 7; y++) for (let x = 0; x < 5; x++) {
          if (!bit(znak, x, y)) continue;
          for (let s = 0; s < skala; s++) {
            ctx.fillStyle = kolorDla(y * skala + s);
            ctx.fillRect(m + (i * 6 + x) * skala + dx, m + y * skala + s + dy, skala, 1);
          }
        }
      });
    };
    const obrys = (d) => {
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1], [2, 2], [2, 1], [1, 2]]) rysuj(dx + d, dy + d, () => PALETA.k);
    };
    obrys(glebia);
    for (let d = glebia; d > 0; d--) rysuj(d, d, () => kolorGlebi);
    if (!glebia) obrys(0);
    rysuj(0, 0, (y) => kolory[Math.floor((y / (7 * skala)) * kolory.length)]);
    return canvas;
  }

  Object.assign(Robbo, { czcionka, napis });
})();
