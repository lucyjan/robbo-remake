// Lista efektow i utworow. Kazde nagranie to funkcja, bo liczymy je dopiero, gdy jest potrzebne.
(function () {
  'use strict';
  const Robbo = (window.Robbo = window.Robbo || {});
  const { efekt, utwor } = Robbo.synteza;
  const { szur, klik, pudlo, silnik, mechanizm } = Robbo.mechanizmy;

  // Punktem wyjscia sa czestotliwosci z oryginalu: 891 Hz sruba, 501 klucz, 191 blok, 91 drzwi i bomba.
  // Pojedynczy strzal z blastera. wysoko: od jakiej czestotliwosci spada.
  const piu = (wysoko, dlugosc = 0.3) => () => efekt([
    [0, dlugosc, { fala: 'trojkat', f0: wysoko, f1: wysoko / 14, glos: 0.36, wygas: 1.5, laser: true }],
    [0, dlugosc * 0.55, { fala: 'puls', f0: wysoko * 1.01, f1: wysoko / 9, glos: 0.07, wygas: 1.5, laser: true }],
  ]);
  const PSTRYK = [[0, 0.012, { fala: 'szum', f0: 5000, glos: 0.45 }], [0, 0.03, { fala: 'trojkat', f0: 420, f1: 180, glos: 0.35 }]];

  // Tacka CD: zatrzask, terkoczacy silniczek i miekkie zatrzymanie. Ton i tempo terkotania dobrane na ucho.
  const tacka = () => mechanizm(1.25, 0.6, (b) => {
    klik(b, 0, 20, 1600, 0.35);
    silnik(b, 0.05, 0.85, { obroty: 79, terkot: 20, pisk: 0.012, szczotki: 0.7, jasnosc: 1600, buczenie: 0.05 });
    klik(b, 0.9, 60, 450, 0.6, 2); klik(b, 0.905, 25, 1200, 0.35);
    pudlo(b, 315, 13, 0.3, 0.9);
  });
  // Krotka melodia z nut "nazwa:dlugosc" (bez dlugosci: 1). takt: ile sekund trwa jedynka.
  const NUTY = { G4: 392, A4: 440, H4: 494, C5: 523, D5: 587 };
  function melodia(start, takt, nuty) {
    let t = start;
    return nuty.split(' ').map((zapis) => {
      const [nazwa, ile = 1] = zapis.split(':'), s = takt * Number(ile);
      t += s;
      return [t - s, s * 0.9, { fala: 'puls', f0: NUTY[nazwa], glos: 0.22, wygas: 0.7 }];
    });
  }

  // tony: [czestotliwosc, ile ms], jeden po drugim
  function glosniczek(...tony) {
    let od = 0;
    return efekt(tony.map(([f0, ms]) => { const t = [od, ms / 1000, { f0, glos: 0.25, wygas: 0 }]; od += ms / 1000; return t; }));
  }

  Robbo.EFEKTY = {
    sruba: () => efekt([[0, 0.06, { f0: 891 }], [0.06, 0.14, { f0: 1336 }]]),
    klucz: () => efekt([[0, 0.07, { f0: 501 }], [0.07, 0.07, { f0: 668 }], [0.14, 0.16, { f0: 1002 }]]),
    bomba: () => efekt([[0, 0.05, { f0: 91 }], [0.06, 0.1, { f0: 182, f1: 364 }]]),
    punkty: () => efekt([[0, 0.05, { f0: 591 }], [0.05, 0.05, { f0: 788 }], [0.1, 0.05, { f0: 1182 }], [0.15, 0.18, { f0: 1576 }]]),
    zycie: () => efekt([[0, 0.1, { f0: 523 }], [0.1, 0.1, { f0: 784 }], [0.2, 0.1, { f0: 659 }], [0.3, 0.3, { f0: 1047 }]]),
    // Kroki sa ciche i na zmiane troche inne, bo slychac je bez przerwy.
    krokLewy: () => efekt([[0, 0.045, { fala: 'trojkat', f0: 210, f1: 120, glos: 0.42 }], [0, 0.015, { fala: 'szum', f0: 5000, glos: 0.1 }]]),
    krokPrawy: () => efekt([[0, 0.045, { fala: 'trojkat', f0: 170, f1: 100, glos: 0.42 }], [0, 0.015, { fala: 'szum', f0: 4000, glos: 0.1 }]]),
    pchniecie: () => efekt([[0, 0.09, { fala: 'trojkat', f0: 191, f1: 95, glos: 0.9 }], [0, 0.06, { fala: 'szum', f0: 2500, glos: 0.2 }]]),
    drzwi: () => efekt([[0, 0.13, { f0: 91, f1: 180 }], [0.13, 0.18, { f0: 270, f1: 540, glos: 0.35 }]]),
    teleport: () => efekt([[0, 0.16, { fala: 'puls', f0: 1200, f1: 200 }], [0.16, 0.18, { fala: 'puls', f0: 200, f1: 1400 }]]),
    przewin: () => efekt([[0, 0.17, { fala: 'trojkat', f0: 260, f1: 1300, glos: 0.3, wygas: 0.6 }], [0, 0.15, { fala: 'szum', f0: 2500, f1: 6500, glos: 0.12, wygas: 0.6 }]]), // tasma wideo do tylu
    przejscie: () => efekt([[0, 0.1, { fala: 'trojkat', f0: 220, glos: 0.8 }], [0.1, 0.1, { fala: 'trojkat', f0: 330, glos: 0.8 }], [0.2, 0.2, { fala: 'trojkat', f0: 440, glos: 0.8 }]]),
    wybuch: () => efekt([[0, 0.8, { fala: 'szum', f0: 5000, f1: 300, glos: 0.9, wygas: 1.6 }], [0, 0.4, { fala: 'trojkat', f0: 120, f1: 28, glos: 0.9 }]]),
    smierc: () => efekt([[0, 0.7, { fala: 'puls', f0: 600, f1: 60 }]]),
    odlot: () => efekt([
      [0, 0.7, { fala: 'szum', f0: 500, f1: 1200, glos: 0.35, wygas: 0.3 }], [0, 0.6, { fala: 'trojkat', f0: 55, f1: 75, glos: 0.5, wygas: 0.3 }],
      [0.5, 2.2, { fala: 'trojkat', f0: 90, f1: 1100, glos: 0.5, wygas: 0.7 }], [0.5, 2.2, { fala: 'szum', f0: 1000, f1: 7000, glos: 0.2, wygas: 0.8 }],
    ]),
    koniec: () => efekt([[0, 0.1, { f0: 523 }], [0.1, 0.1, { f0: 659 }], [0.2, 0.1, { f0: 784 }], [0.3, 0.4, { f0: 1047 }]]),
    statekGotowy: () => efekt([[0, 0.09, { f0: 659 }], [0.1, 0.09, { f0: 659 }], [0.2, 0.25, { f0: 988 }]]),
    malo: () => efekt([[0, 0.06, { f0: 1000, glos: 0.35 }]]),
    licz: () => efekt([[0, 0.025, { f0: 391, glos: 0.35 }]]),
    liczPremie: () => efekt([[0, 0.03, { f0: 210, glos: 0.4 }]]),
    wybor: () => efekt([[0, 0.04, { f0: 182, glos: 0.4 }]]),
    zatwierdz: () => efekt([[0, 0.05, { f0: 391, glos: 0.4 }], [0.05, 0.08, { f0: 587, glos: 0.4 }]]),
    litera: () => efekt([[0, 0.03, { f0: 700, glos: 0.25 }]]),

    // Tytul: jedno slowo to dokladnie jeden strzal, a podtytul ma jeden przelot
    slowoThe: piu(2300),
    slowoNew: piu(2900),
    slowoWorld: piu(2000),
    slowoOf: piu(3200),
    slowoRobbo: piu(1500, 0.55),
    podtytul: () => efekt([ // przelot: narasta i odplywa w dol
      [0, 0.75, { fala: 'trojkat', f0: 520, f1: 110, glos: 0.22, miekko: true }],
      [0, 0.75, { fala: 'puls', f0: 262, f1: 56, glos: 0.05, miekko: true }],
      [0, 0.75, { fala: 'wiatr', f0: 1800, f1: 250, glos: 0.1, miekko: true }],
    ]),
    // Czolowka: logo studia i autor
    rysik: () => efekt([[0, 0.27, { fala: 'trojkat', f0: 260, f1: 900, glos: 0.4 }], [0, 0.2, { fala: 'szum', f0: 6000, glos: 0.06 }]]),
    wiazka: () => efekt([[0, 1.15, { fala: 'puls', f0: 110, f1: 880, glos: 0.2, wygas: 0.3 }], [0, 1.15, { fala: 'szum', f0: 1500, f1: 9000, glos: 0.2, wygas: 0.5 }]]),
    blysk: () => efekt([[0, 0.7, { fala: 'szum', f0: 10000, f1: 700, glos: 0.6, wygas: 1.5 }], ...[1047, 1319, 1568, 2093].map((f0, i) => [0.35 + i * 0.12, 0.5, { fala: 'trojkat', f0, glos: 0.25, wygas: 2 }])]),
    obrot: () => efekt([[0, 1.7, { fala: 'trojkat', f0: 70, f1: 290, glos: 0.55, wygas: 0.4 }], [0, 1.7, { fala: 'szum', f0: 500, f1: 3500, glos: 0.13, wygas: 0.4 }]]),
    akord: () => efekt([147, 294, 370, 440, 587].map((f0, i) => [i * 0.03, 1.9, { fala: i ? 'puls' : 'trojkat', f0, glos: i ? 0.14 : 0.5, wygas: 1.6 }])),
    szyld: () => efekt([ // spadajace klocki graja coraz wyzsze nuty, a na koniec brzmi akord
      ...[294, 349, 392, 440, 523, 587, 698, 784, 880, 1047, 1175, 1397].map((f0, i) => [0.3 + i * 0.12, 0.4, { fala: 'trojkat', f0, glos: 0.26, wygas: 2 }]),
      ...[147, 294, 349, 440].map((f0) => [1.75, 0.9, { fala: 'trojkat', f0, glos: 0.2, wygas: 1.6 }]),
    ]),
    monitor: () => efekt([[0, 0.03, { fala: 'szum', f0: 4000, glos: 0.6 }], [0.04, 0.5, { fala: 'trojkat', f0: 90, f1: 1900, glos: 0.3 }]]),
    // Komputer na biurku: przyciski, glosniczek i wlaczanie
    pstryk: () => efekt(PSTRYK),
    bip: () => efekt([...PSTRYK, [0.12, 0.18, { f0: 988, glos: 0.2, wygas: 0.3 }]]),
    rozruch: () => efekt([...PSTRYK, ...Array.from({ length: 9 }, (_, i) => [0.2 + i * 0.05 + (i > 4 ? 0.12 : 0), 0.035, { fala: 'trojkat', f0: 150, f1: 90, glos: 0.4 }]), [0.95, 0.18, { f0: 988, glos: 0.2, wygas: 0.3 }]]),
    lyk: () => efekt([[0, 0.09, { fala: 'trojkat', f0: 320, f1: 150, glos: 0.45 }], [0.1, 0.08, { fala: 'trojkat', f0: 180, f1: 340, glos: 0.4 }]]),
    // Stacja 3,5 cala: narastajace szurniecie, ktore nagle zaskakuje. Wyjmowanie odwrotnie.
    wsunDysk: () => mechanizm(1.05, 0.75, (b) => {
      szur(b, 0.42, 0.24, 1100, 0.7, 0.22, (p) => p * p);
      klik(b, 0.66, 55, 1300, 1, 1.5); klik(b, 0.66, 80, 260, 0.9, 1.5); klik(b, 0.672, 20, 5000, 0.4);
      pudlo(b, 480, 14, 0.3, 0.7);
    }),
    wysunDysk: () => mechanizm(0.7, 0.7, (b) => {
      klik(b, 0, 55, 1300, 1, 1.5); klik(b, 0, 80, 300, 0.8, 1.5); klik(b, 0.012, 20, 5000, 0.4);
      szur(b, 0.02, 0.3, 1100, 0.7, 0.22, (p) => (1 - p) ** 2);
      pudlo(b, 480, 14, 0.3, 0.7);
    }),
    czytajDysk: () => efekt([
      [0, 0.95, { fala: 'wiatr', f0: 260, glos: 0.2, miekko: true }], [0, 0.95, { fala: 'trojkat', f0: 75, f1: 80, glos: 0.1, wygas: 0.3 }],
      ...[0, 1, 2, 3, 6, 7, 9, 10, 11, 12].flatMap((i) => [[0.12 + i * 0.06, 0.035, { fala: 'trojkat', f0: 170, f1: 95, glos: 0.35 }], [0.12 + i * 0.06, 0.008, { fala: 'wiatr', f0: 3500, glos: 0.25 }]]),
    ]),
    // Wersja z 1997 roku: glosniczek komputera. Wysokosci i dlugosci sa z ROBBO.PAS, tylko wybuch trwa trzy razy dluzej.
    sruba97: () => glosniczek([891, 60]), klucz97: () => glosniczek([501, 10]), bomba97: () => glosniczek([91, 50]), punkty97: () => glosniczek([591, 20]),
    pchniecie97: () => glosniczek([191, 30]), drzwi97: () => glosniczek([91, 130]), licz97: () => glosniczek([391, 5]), liczPremie97: () => glosniczek([21, 20]),
    wybor97: () => glosniczek([91, 15]), zatwierdz97: () => glosniczek([391, 5]),
    wybuch97: () => glosniczek([10, 24], [20, 33], [30, 42], [40, 51], [50, 60]),
    nalewanie: () => efekt([[0, 0.75, { fala: 'szum', f0: 1500, f1: 4200, glos: 0.16, wygas: 0.5 }], ...[0, 1, 2, 3, 4, 5, 6].map((i) => [i * 0.1, 0.09, { fala: 'trojkat', f0: 260 + i * 60, f1: 330 + i * 70, glos: 0.22 }])]),
    blokada: () => efekt([[0, 0.07, { f0: 880, glos: 0.16, wygas: 0.3 }]]),
    blad: () => efekt([[0, 0.5, { f0: 110, glos: 0.3, wygas: 0.3 }]]),
    tacka,
    urodziny: () => { // tacka, a po niej melodia
      const b = efekt(melodia(1.05, 0.27, 'G4:.75 G4:.25 A4 G4 C5 H4:2 G4:.75 G4:.25 A4 G4 D5 C5:2'));
      tacka().forEach((v, i) => { b[i] += v; });
      return b;
    },
    gasnie: () => efekt([...PSTRYK, [0.02, 0.38, { fala: 'trojkat', f0: 1500, f1: 60, glos: 0.3 }]]),
    // Porwanie w menu: gwizd z echem, pomruk promienia, ucieczka w blysku i wesola plansza
    ufoGwizd: () => efekt([[0.1, 0.55, 1175], [0.7, 0.55, 1109], [1.3, 0.55, 831], [1.9, 1.1, 880]].flatMap(([od, ile, f0]) => [0, 0.22, 0.44].map((echo, i) => [od + echo, ile, { fala: 'trojkat', f0, f1: f0 * 0.985, glos: 0.2 / (1 + 1.6 * i), miekko: true }]))),
    ufoPromien: () => efekt([
      [0, 3.7, { fala: 'trojkat', f0: 58, f1: 66, glos: 0.4, miekko: true }], [0, 3.7, { fala: 'puls', f0: 87, f1: 99, glos: 0.05, miekko: true }],
      [0.5, 3, { fala: 'trojkat', f0: 220, f1: 660, glos: 0.12, miekko: true }], [0, 3.7, { fala: 'wiatr', f0: 700, f1: 1800, glos: 0.05, miekko: true }],
    ]),
    ufoUcieka: () => efekt([[0, 0.5, { fala: 'trojkat', f0: 300, f1: 2600, glos: 0.3, wygas: 0.8 }], [0, 0.8, { fala: 'szum', f0: 9000, f1: 600, glos: 0.3, wygas: 1.6 }]]),
    poChwili: () => efekt([[0, 0.3, 392], [0.16, 0.3, 494], [0.32, 0.3, 587], [0.56, 0.25, 494], [0.76, 0.25, 659], [1, 0.9, 587]].flatMap(([od, ile, f0]) => [[od, ile, { fala: 'trojkat', f0, glos: 0.3, wygas: 2 }], [od + 0.02, ile, { fala: 'trojkat', f0: f0 * 1.5, glos: 0.1, wygas: 2.4 }]])),
    // Wygaszacz: westchnienie po pudle i pekajaca szyba
    westchnienie: () => efekt([[0, 0.9, { fala: 'wiatr', f0: 1300, f1: 380, glos: 0.2, wygas: 0.8 }], [0.05, 0.75, { fala: 'trojkat', f0: 330, f1: 196, glos: 0.16, wygas: 0.7 }], [0.1, 0.75, { fala: 'trojkat', f0: 262, f1: 147, glos: 0.12, wygas: 0.7 }]]),
    szyba: () => efekt([
      [0, 0.05, { fala: 'szum', f0: 10000, glos: 0.6, wygas: 1.5 }], [0.03, 0.45, { fala: 'szum', f0: 9000, f1: 3000, glos: 0.3, wygas: 2.2 }], [0, 0.12, { fala: 'trojkat', f0: 210, f1: 80, glos: 0.4 }],
      ...[2637, 3520, 2960, 4186, 3322, 2489, 3951].map((f0, i) => [0.05 + i * 0.055 + (i % 2) * 0.02, 0.22, { fala: 'trojkat', f0, glos: 0.13, wygas: 2.5 }]),
    ]),
    // Kura i wytlaczanka
    kura: () => efekt([[0, 0.07, { fala: 'puls', f0: 520, f1: 430, glos: 0.2 }], [0.12, 0.07, { fala: 'puls', f0: 540, f1: 440, glos: 0.2 }], [0.26, 0.07, { fala: 'puls', f0: 530, f1: 440, glos: 0.2 }], [0.36, 0.24, { fala: 'puls', f0: 600, f1: 980, glos: 0.24, wygas: 0.6 }]]),
    znosi: () => efekt([[0, 0.1, { fala: 'trojkat', f0: 280, f1: 950, glos: 0.6 }]]),
    jajkoLeci: () => efekt([[0, 0.9, { fala: 'trojkat', f0: 480, f1: 1500, glos: 0.28, miekko: true }]]),
    suniecie: () => efekt([[0, 1.1, { fala: 'wiatr', f0: 900, f1: 500, glos: 0.22, wygas: 0.8 }]]),
    karton: () => efekt([[0, 0.3, { fala: 'wiatr', f0: 600, f1: 1400, glos: 0.05, miekko: true }], [0.17, 0.2, { fala: 'wiatr', f0: 1700, f1: 900, glos: 0.03, miekko: true }]]), // ledwie slyszalny szelest tektury
    podskok: () => efekt([[0, 0.07, { fala: 'trojkat', f0: 150, f1: 75, glos: 0.13, wygas: 1.5 }], [0, 0.06, { fala: 'wiatr', f0: 1300, f1: 700, glos: 0.05, miekko: true }]]), // tektura lekko stuka o blat
    pekniecie: () => efekt([[0, 0.02, { fala: 'szum', f0: 7000, glos: 0.3, wygas: 2 }], [0.015, 0.03, { fala: 'szum', f0: 3500, glos: 0.2, wygas: 2 }]]),
    fanfara: () => efekt([[0, 0.12, [392, 523]], [0.15, 0.12, [392, 523]], [0.3, 0.12, [392, 523]], [0.45, 0.4, [523, 659]], [0.9, 0.18, [466, 587]], [1.1, 1.3, [523, 659, 784, 1047]]].flatMap(([od, ile, tony]) => tony.map((f0) => [od, ile, { fala: 'puls', f0, glos: 0.42 / tony.length, wygas: 0.5 }]))),
    stuk: () => efekt([[0, 0.02, { fala: 'szum', f0: 7000, glos: 0.3, wygas: 2 }], [0, 0.025, { fala: 'trojkat', f0: 320, f1: 160, glos: 0.3 }]]),
  };

  Robbo.UTWORY = {
    tytul: (szybkosc) => utwor({
      szybkosc, tempo: 100, perkusja: 0,
      akordy: [[50, 53, 57], [46, 50, 53], [48, 52, 55], [45, 48, 52], [50, 53, 57], [46, 50, 53], [43, 46, 50], [45, 49, 52]],
      melodia: [
        [74, 4], [77, 4], [81, 6], [79, 2],
        [77, 6], [74, 2], [70, 4], [74, 4],
        [76, 4], [79, 4], [84, 6], [82, 2],
        [81, 8], [76, 4], [72, 4],
        [74, 2], [76, 2], [77, 4], [81, 4], [86, 4],
        [84, 2], [82, 2], [81, 4], [77, 4], [74, 4],
        [79, 4], [82, 4], [81, 2], [79, 2], [77, 4],
        [76, 4], [73, 4], [76, 4], [69, 4],
      ],
    }),
    disko: (szybkosc) => utwor({
      szybkosc, tempo: 120, perkusja: 2,
      akordy: [[52, 55, 59], [48, 52, 55], [50, 54, 57], [47, 50, 54], [52, 55, 59], [48, 52, 55], [50, 54, 57], [47, 50, 54]],
      melodia: [
        [76, 2], [0, 1], [76, 1], [79, 2], [76, 2], [74, 2], [76, 4], [0, 2],
        [72, 2], [0, 1], [72, 1], [76, 2], [79, 2], [76, 2], [72, 4], [0, 2],
        [74, 2], [0, 1], [74, 1], [78, 2], [81, 2], [78, 2], [74, 4], [0, 2],
        [71, 2], [74, 2], [78, 2], [83, 4], [81, 2], [78, 2], [0, 2],
        [88, 3], [86, 1], [83, 2], [79, 2], [83, 4], [0, 4],
        [84, 3], [83, 1], [79, 2], [76, 2], [79, 4], [0, 4],
        [86, 3], [83, 1], [81, 2], [78, 2], [81, 4], [0, 4],
        [83, 2], [81, 2], [78, 2], [74, 2], [71, 4], [0, 4],
      ],
    }),
    gra: (szybkosc) => utwor({
      szybkosc, tempo: 128,
      akordy: [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62], [57, 60, 64], [53, 57, 60], [52, 56, 59], [52, 56, 59]],
      melodia: [
        [69, 3], [72, 3], [76, 4], [74, 2], [72, 2], [71, 2],
        [69, 6], [72, 2], [77, 4], [76, 2], [74, 2],
        [76, 4], [79, 4], [76, 3], [74, 3], [72, 2],
        [74, 6], [71, 4], [67, 2], [69, 2], [71, 2],
        [72, 3], [69, 3], [76, 4], [81, 4], [79, 2],
        [77, 3], [76, 3], [72, 4], [69, 4], [72, 2],
        [71, 4], [76, 4], [80, 4], [83, 4],
        [80, 3], [76, 3], [74, 2], [71, 4], [0, 4],
      ],
    }),
  };
})();
