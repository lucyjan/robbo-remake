// Wszystkie kafle 16x16. Kazdy znak w rysunku to kolor z palety, kropka to przezroczystosc.
(function () {
  'use strict';
  const Robbo = (window.Robbo = window.Robbo || {});
  const { PALETA, los, plotno } = Robbo;
  const K = 16;

  const GLOWA = ['................', '.....kkkkkk.....', '...kkmmmmmmkk...', '..kmmwmmmmmmMk..'];
  const ROBOT_DOL = [...GLOWA,
    '..kmkkkkkkkkMk..', '..kmkcwkkcwkMk..', '..kmkCckkCckMk..', '..kMkkkkkkkkMk..',
    '...kMMMMMMMMk...', '.kk.kkkkkkkk.kk.', 'kmMkmmwmmmmMkmMk', 'kmMkmyymmrmMkmMk',
    'kMpkmmmmmmmMkMpk', '.kk.kMMMMMMk.kk.', '..kkGdGdGdGdkk..', '..kkkkkkkkkkkk..'];
  const ROBOT_GORA = [...GLOWA,
    '..kmmmmmmmmmMk..', '..kmmMMMMMMmMk..', '..kmmmmmmmmmMk..', '..kMmmmmmmmMMk..',
    '...kMMMMMMMMk...', '.kk.kkkkkkkk.kk.', 'kmMkmmmmmmmMkmMk', 'kmMkmkkkkkkMkmMk',
    'kMpkmmmmmmmMkMpk', '.kk.kMMMMMMk.kk.', '..kkGdGdGdGdkk..', '..kkkkkkkkkkkk..'];
  const ROBOT_PRAWO = [...GLOWA,
    '..kmmmmkkkkkkk..', '..kmmmmkkcwkkk..', '..kMmmmkkCckkk..', '..kMMmmkkkkkkk..',
    '...kMMMMMMMMk...', '....kkkkkkkk....', '....kmkkkkmMk...', '....kkmmwMkMk...',
    '....kkmMMMkMk...', '....kMkkkkMMk...', '...kkGdGdGdkk...', '...kkkkkkkkkk...'];

  // Czapka urodzinowa. Rysuje sie 13 pikseli nad robotem, wiec jej dol zachodzi na glowe.
  const CZAPKA = [...Array(8).fill('................'),
    '......kyyk......', '......kyyk......', '......krrk......', '.....kwwrrk.....',
    '.....krrwwk.....', '....kwwrrwwk....', '....krrwwrrk....', '...kkkkkkkkkk...'];

  const SRUBA = [
    '................', '...kkkkkkkkkk...', '..kwwwggggGGdk..', '..kggggkkGGGdk..',
    '..kgGGGkkGGddk..', '...kkkkkkkkkk...', '.....kwgGdk.....', '.....kkgGkk.....',
    '.....kwgGdk.....', '.....kkgGkk.....', '.....kwgGdk.....', '.....kkgGkk.....',
    '.....kwgGdk.....', '......kgdk......', '.......kk.......', '................'];

  const BOMBA = [
    '..........yw....', '.........n.y....', '........n.......', '......kkkk......',
    '....kkdddDkk....', '...krrrrrRRRk...', '..krrwwrrrRRRk..', '..krwwrrrrRRRk..',
    '..krwrrrrrRRqk..', '..krrrrrrRRRqk..', '..kRrrrrRRRqqk..', '..kRRRRRRRqqqk..',
    '...kRRRRqqqqk...', '....kkqqqqkk....', '......kkkk......', '................'];

  const STATEK = [
    '................', '......kkkk......', '....kkcccCkk....', '...kcwcccCCbk...',
    '...kccccCCCbk...', '..kkccccCCCbkk..', '.kyyyyyyyyyYYYk.', 'kyywyyyyyyyYYYnk',
    'kYrrYYeeYYccYYnk', '.kYYYYYYYYYYnnk.', '..kknnnnnnnnkk..', '....kkkkkkkk....',
    '.....kG..Gk.....', '....kGk..kGk....', '...kkkk..kkkk...', '................'];

  const KLUCZ = [
    '................', '....kkkkkk......', '...k111122k.....', '..k11kkkk22k....',
    '..k1k....k2k....', '..k1k....k2k....', '..k12kkkk23k....', '...k122223k.....',
    '....kk12kk......', '.....k12k.......', '.....k12kkkk....', '.....k12112k....',
    '.....k12kkkk....', '.....k1211k.....', '.....k23kkk.....', '.....kkkk.......'];

  const PRETY = 'k12k12k12k12k23k', RAMA = 'k12kkkkkkkkkk23k', BELKA = 'k12222222222223k';
  const DRZWI = [
    '...kkkkkkkkkk...', '..k1111111122k..', '.k112222222233k.', RAMA, PRETY, PRETY, BELKA, PRETY,
    PRETY, 'k12k12kyyk12k23k', 'k12k12kkkk12k23k', PRETY, BELKA, PRETY, RAMA, 'kkkkkkkkkkkkkkkk'];

  const KOLORY_KLUCZY = {
    6: { 1: PALETA.m, 2: PALETA.M, 3: PALETA.p },
    7: { 1: PALETA.y, 2: PALETA.Y, 3: PALETA.n },
    8: { 1: PALETA.r, 2: PALETA.R, 3: PALETA.q },
    9: { 1: PALETA.w, 2: PALETA.g, 3: PALETA.G },
  };

  // Kazdy poziom ma swoj motyw murow, a w motywie cztery odcienie: [jasny, sredni, ciemny, cien, srodek].
  const MURY = [
    [
      ['#9db8ff', '#5c80e0', '#2a3f92', '#1b2a68', '#3c5cbc'],
      ['#8fd0f0', '#4a94c4', '#205478', '#163a56', '#3376a0'],
      ['#b3a4ff', '#7a68d8', '#3d2f8c', '#291f62', '#5a49b4'],
      ['#a8bcd8', '#6c84a8', '#34465f', '#243245', '#4f6687'],
    ], [
      ['#ffbe9c', '#d07848', '#7c3a1c', '#542410', '#a85a30'],
      ['#f0a890', '#b85c48', '#6c2a20', '#4a1a14', '#944438'],
      ['#f0d090', '#b88c40', '#6c4c18', '#48320e', '#94702c'],
      ['#d8b8a8', '#987060', '#543a30', '#3a2720', '#785648'],
    ], [
      ['#a0f0c8', '#48b080', '#1c6044', '#12422e', '#348c64'],
      ['#c0e890', '#78a840', '#3c5c18', '#283e10', '#5c842c'],
      ['#90e8e0', '#40a0a0', '#185858', '#103c3c', '#2c7e7e'],
      ['#b0d0b8', '#688c74', '#344c3c', '#24362a', '#4e6c58'],
    ], [
      ['#ffb0d8', '#c85c98', '#742c54', '#4e1c38', '#a0447a'],
      ['#e0b0ff', '#9c60c8', '#542c74', '#381c50', '#7c48a4'],
      ['#ffb0b0', '#c85c68', '#742c38', '#4e1c26', '#a04450'],
      ['#d0c0d8', '#8c7898', '#4c3e56', '#342a3c', '#6c5a78'],
    ],
  ];

  function zTekstu(wiersze, podmiana = {}) {
    if (wiersze.length !== K || wiersze.some((w) => w.length !== K)) {
      throw new Error('Kafel nie ma 16x16: ' + wiersze.findIndex((w) => w.length !== K));
    }
    return (x, y) => podmiana[wiersze[y][x]] || PALETA[wiersze[y][x]] || null;
  }
  const zamien = (wiersze, zmiany) => wiersze.map((w, i) => zmiany[i] || w);
  const odbij = (wiersze) => wiersze.map((w) => [...w].reverse().join(''));

  function mur([jasny, sredni, ciemny, cien, srodek], ziarno) {
    const r = los(ziarno);
    const szum = Array.from({ length: K * K }, r);
    return (x, y) => {
      const d = Math.min(x, y, 15 - x, 15 - y);
      if (d >= 3) {
        if (d === 3 && (x === 3 || y === 3)) return cien;
        const s = szum[y * K + x];
        return s > 0.93 ? sredni : s < 0.08 ? ciemny : srodek;
      }
      if (y === d && x >= d && x <= 15 - d) return d === 0 ? jasny : sredni;
      if (x === d) return d === 0 ? jasny : sredni;
      return d === 0 ? cien : ciemny;
    };
  }

  function blok(x, y) {
    if (x === 0 || y === 0 || x === 15 || y === 15) return PALETA.k;
    if (x === 1 || y === 1) return PALETA.e;
    if (x === 14 || y === 14) return PALETA.f;
    const px = (x - 2) % 6, py = (y - 2) % 6;
    if (px === 5 || py === 5) return PALETA.f;
    if (px === 0 || py === 0) return PALETA.e;
    return (px + py) % 7 === 6 ? PALETA.f : PALETA.E;
  }

  function krata(x, y) {
    const wPrecie = (v) => { const m = (v - 1) % 5; return v >= 1 && v <= 13 && m < 3 ? m : -1; };
    const px = wPrecie(x), py = wPrecie(y);
    if (px < 0 && py < 0) return null;
    const poziomo = py >= 0 && (px < 0 || (Math.floor((x - 1) / 5) + Math.floor((y - 1) / 5)) % 2 === 0);
    return [PALETA.c, PALETA.C, PALETA.B][poziomo ? py : px];
  }

  function podloga(ziarno) {
    const r = los(ziarno);
    const szum = Array.from({ length: K * K }, r);
    return (x, y) => {
      return szum[y * K + x] > 0.96 ? '#1c2242' : '#0e1124';
    };
  }

  function wybuch(klatka) {
    const promien = [3, 6, 8.5, 9.5, 9.5, 9, 8, 7][klatka];
    const dziura = [0, 0, 0, 1.5, 3.5, 5, 5.5, 5.5][klatka];
    const skala = ['w', 'w', 'y', 'y', 'Y', 'r', 'R', 'q', 'd', 'D'].map((z) => PALETA[z]);
    const r = los(77 + klatka * 13);
    const szum = Array.from({ length: K * K }, r);
    return (x, y) => {
      const s = szum[y * K + x];
      const d = Math.hypot(x - 7.5, y - 7.5) + (s - 0.5) * 3;
      if (d > promien || d < dziura || (klatka > 4 && s < (klatka - 4) * 0.2)) return null;
      return skala[Math.min(9, Math.floor(klatka * 0.8 + (d / promien) * 3.2))];
    };
  }

  // Male cyfry 3x5 na tabliczkach z punktami.
  const CYFRY = { 0: ['111', '101', '101', '101', '111'], 1: ['1', '1', '1', '1', '1'], 5: ['111', '100', '111', '001', '111'] };
  function tabliczka(liczba) {
    const swieci = new Set();
    let ox = 0;
    for (const cyfra of liczba) {
      CYFRY[cyfra].forEach((w, y) => [...w].forEach((z, x) => { if (z === '1') swieci.add((ox + x) + ',' + y); }));
      ox += CYFRY[cyfra][0].length + 1;
    }
    const lewy = Math.max(2, Math.floor((K - ox) / 2)); // na srodku razem z cieniem, ktory zajmuje kolumne po prawej
    return (x, y) => {
      if (y < 2 || y > 13) return null;
      const bok = x === 0 || x === 15; // bez ramki po bokach, bo cztery cyfry zajmuja prawie cala szerokosc
      if (y === 2 || y === 13) return bok ? null : PALETA.k;
      if (swieci.has((x - lewy) + ',' + (y - 5))) return PALETA.w;
      if (y === 3) return PALETA.y;
      if (y === 12 || x === 15) return PALETA.n;
      if (swieci.has((x - lewy - 1) + ',' + (y - 6))) return PALETA.k;
      return y < 8 ? PALETA.Y : '#c87818';
    };
  }

  // Teleport: luki rozchodzace sie od srodka, jak w oryginale, ale w ruchu.
  function teleport([jasny, sredni, ciemny], klatka) {
    return (x, y) => {
      if (y >= 14) return y === 14 ? PALETA.g : PALETA.d;
      const e = Math.hypot((x - 7.5) / 7.9, (y - 13.5) / 13);
      if (e > 1) return null;
      if (e > 0.87) return jasny;
      return [jasny, sredni, ciemny, PALETA.k][(Math.floor(e * 9) + 4 - klatka) % 4];
    };
  }

  // Przejscie do innego pomieszczenia: zielona rama i strzalki plynace w gore.
  function przejscie(klatka) {
    return (x, y) => {
      if (x === 0 || y === 0 || x === 15 || y === 15) return PALETA.k;
      if (x === 1 || y === 1 || x === 14 || y === 14) return x === 1 || y === 1 ? PALETA.e : PALETA.f;
      const v = (y + 12 - Math.floor(Math.abs(x - 7.5)) + klatka * 2) % 6;
      if (v < 2 && x > 2 && x < 13) return v === 0 ? PALETA.e : PALETA.E;
      return '#04150a';
    };
  }

  function listaKafli() {
    const lista = {};
    [0, 1].forEach((i) => { lista['podloga' + i] = podloga(11 + i * 7); });
    MURY.forEach((motyw, m) => motyw.forEach((kolory, i) => { lista[`mur${m}-${i}`] = mur(kolory, 31 + i * 5 + m * 40); }));
    lista.blok = blok;
    lista.krata = krata;
    const krok = (r) => r.map((w, i) => (i === 14 ? w.replace(/[Gd]/g, (z) => (z === 'G' ? 'd' : 'G')) : w));
    const robot = { dol: ROBOT_DOL, gora: ROBOT_GORA, prawo: ROBOT_PRAWO, lewo: odbij(ROBOT_PRAWO) };
    for (const [kier, wzor] of Object.entries(robot)) {
      lista[`robot-${kier}0`] = zTekstu(wzor);
      lista[`robot-${kier}1`] = zTekstu(krok(wzor));
    }
    lista['robot-spi'] = zTekstu(zamien(ROBOT_DOL, { 5: '..kmkkkkkkkkMk..', 6: '..kmkCCkkCCkMk..' }));
    lista.czapka = zTekstu(CZAPKA);
    lista.sruba0 = zTekstu(SRUBA);
    lista.sruba1 = zTekstu(zamien(SRUBA, { 2: '..kggwwwggGGdk..' }));
    lista.sruba2 = zTekstu(zamien(SRUBA, { 2: '..kggggwwwGGdk..' }));
    lista.bomba0 = zTekstu(BOMBA);
    lista.bomba1 = zTekstu(zamien(BOMBA, { 0: '...........w....', 1: '.........nwyw...' }));
    lista.statek0 = zTekstu(STATEK);
    lista.statek1 = zTekstu(zamien(STATEK, { 8: 'kYccYYrrYYeeYYnk' }));
    lista.statek2 = zTekstu(zamien(STATEK, { 8: 'kYeeYYccYYrrYYnk' }));
    for (const nr of [6, 7, 8, 9]) {
      lista['klucz' + nr] = zTekstu(KLUCZ, KOLORY_KLUCZY[nr]);
      lista['drzwi' + (nr - 4)] = zTekstu(DRZWI, KOLORY_KLUCZY[nr]);
    }
    for (let i = 0; i < 8; i++) lista['wybuch' + i] = wybuch(i);
    lista.zycie = zTekstu(ROBOT_DOL, { m: PALETA.y, M: PALETA.Y, p: PALETA.n });
    lista.punkty500 = tabliczka('500');
    lista.punkty1000 = tabliczka('1000');
    const barwyTeleportow = { AB: 'yYn', CD: 'cCb', EF: 'mMp' };
    for (const [pary, barwy] of Object.entries(barwyTeleportow)) {
      for (let kl = 0; kl < 4; kl++) lista[`teleport${pary}${kl}`] = teleport([...barwy].map((z) => PALETA[z]), kl);
    }
    for (let kl = 0; kl < 3; kl++) lista['przejscie' + kl] = przejscie(kl);
    lista.iskra = (x, y) => (x >= 7 && x <= 8 && y >= 7 && y <= 8 ? '#ffffff' : null);
    return lista;
  }

  // Jeden arkusz ze wszystkimi kaflami + slownik nazwa -> numer klatki.
  function arkusz() {
    const lista = Object.entries(listaKafli());
    const kolumn = 16;
    const canvas = plotno(kolumn * K, Math.ceil(lista.length / kolumn) * K);
    const ctx = canvas.getContext('2d');
    const klatki = {};
    lista.forEach(([nazwa, kolor], i) => {
      klatki[nazwa] = i;
      const ox = (i % kolumn) * K, oy = Math.floor(i / kolumn) * K;
      for (let y = 0; y < K; y++) for (let x = 0; x < K; x++) {
        const c = kolor(x, y);
        if (c) { ctx.fillStyle = c; ctx.fillRect(ox + x, oy + y, 1, 1); }
      }
    });
    return { canvas, klatki, kolumn, rozmiar: K };
  }

  Robbo.arkusz = arkusz;
})();
