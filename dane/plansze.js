// Kampania z 1997 roku jako czyste dane. Ten sam uklad maja pliki z edytora (edytor.html).
//
// Poziom ma jedno lub wiecej pomieszczen, kazde to 13 wierszy po 21 znakow:
//   spacja puste pole     1 mur                 z krata (niszczy ja bomba)
//   b blok do pchania     t srubka              o bomba
//   r robot               k statek kosmiczny    l dodatkowe zycie
//   q 500 punktow         p 1000 punktow
//   6 7 8 9 klucze do drzwi 2 3 4 5
//   A-B C-D E-F           pary teleportow w tym samym pomieszczeniu
//   G-H I-J K-L M-N       pary przejsc do innego pomieszczenia
(function () {
  'use strict';
  const Robbo = (window.Robbo = window.Robbo || {});

  Robbo.PLANSZE = {
    id: '', // szufladka w pamieci, zob. kampanie.js
    nazwa: 'CLASSIC',
    rok: '1997',
    okladka: '97', // obrazek w wyborze kampanii, zob. okladki.js
    autor: 'G.I.L. STUDIO',
    zycia: 2,
    finis: ['ROBBO IS FREE AGAIN', 'THANKS FOR PLAYING THE NEW WORLD OF ROBBO'], // napisy po ostatniej planszy
    poziomy: [
      {
        nazwa: 'FIRST STEPS', muzyka: 'gra', motyw: 0, czas: { latwy: 240, sredni: 180, trudny: 100 }, bomby: 0, premia: 100,
        pomieszczenia: [
          [
            '                     ',
            '111111111111111111111',
            '1r   b    b 1t1t 81t1',
            '1111b   1 b61     1 1',
            '1t   1     b1 11111 1',
            '1  b   b 1111 1t    1',
            '1112111  3b   1 11111',
            '17    14111 1 1 1   1',
            '1  bbb1bb 1 1 1 1 1 1',
            '1tb t 1 k 1       1t1',
            '111111111111111111111',
            '                     ',
            '                     ',
          ],
        ],
      },
      {
        nazwa: 'BIG BANG', muzyka: 'srubka', motyw: 1, czas: { latwy: 180, sredni: 180, trudny: 180 }, bomby: 1, premia: 150,
        pomieszczenia: [
          [
            '  1111111111111111   ',
            '  1tbb  1t1  t1 o1   ',
            '  1bbb  1b1  1  11   ',
            '  1 b       b  1t1   ',
            '  1z   1z1   b11 1   ',
            '  1  1 ztz       1   ',
            '  1    1z1  z   b1   ',
            '  1 b          bz1   ',
            '  1      z   111 1   ',
            '  1111z1    1 t1t1   ',
            '  1tb  1   zo  1 1   ',
            '  1oob 1t 1o  k1r1   ',
            '  1111111111111111   ',
          ],
        ],
      },
      {
        nazwa: 'OUT OF REACH', muzyka: 'obchod', motyw: 2, czas: { latwy: 220, sredni: 220, trudny: 220 }, bomby: 0, premia: 250,
        pomieszczenia: [
          [
            '1111111111111111     ',
            '1o 1t6 1  tDbtA1  q  ',
            '1 t111b  b b   1     ',
            '1     b   1t1111     ',
            '1b bz1 1    1    1111',
            '1 b1C1t111111    1 k1',
            '1b 11111     11111 t1',
            '1r 1    111111b tb b1',
            '1111    1t  z  b b b1',
            '     1111 E    b bbb1',
            '     1  t1   1b21bF 1',
            '  p  1Bb b   1 t1b t1',
            '     1111111111111111',
          ],
        ],
      },
      {
        nazwa: 'THE OTHER SIDE', muzyka: 'teleport', motyw: 3, czas: { latwy: 300, sredni: 300, trudny: 300 }, bomby: 0, premia: 500,
        pomieszczenia: [
          [
            '                     ',
            '111111111111 11111111',
            '1r1   1   G1 11  b  1',
            '1 1 1 1 1111 1  b11J1',
            '1   1   q1   1b   111',
            '1111111211 111 bb bt1',
            '1zztz zzt1 1 b b b  1',
            '1kzz z  z1 1o b   111',
            '1111111111111111111K1',
            '1o  b   b b   b b b 1',
            '1b   b b   b b   b b1',
            '111111111111111111111',
            '                     ',
          ],
          [
            '1111111111    1111   ',
            '1p b  1  111111  1111',
            '1obDbt1 A1H  b      1',
            '1 b   1 11111 t1 11I1',
            '1111111 1t  111  1111',
            '1 b  b b1     1  1   ',
            '1  Cb   11 1  1  1111',
            '1    b   1 1 1  b   1',
            '11111111 1 1 1t1 11L1',
            '1  b bl1 1 1 111  111',
            '1  Bb  1 1 1      1p1',
            '16tb  t1   1  111   1',
            '111111111111111 11111',
          ],
        ],
      },
      {
        nazwa: 'MY NAME IS ROBBO', muzyka: 'magazyn', motyw: 0, czas: { latwy: 240, sredni: 240, trudny: 240 }, bomby: 0, premia: 600,
        pomieszczenia: [
          [
            '111111111111111111111',
            'bbl            b    1',
            '11 b 11  11b211 b 11b',
            '1t1 18t1 1 1b1 1 3b 1',
            '14tb1 b1b11t 11t 1bt1',
            '1b1 1t 1 1 1 1 1 1 61',
            '1 1  15bb11t 11 b 11b',
            '1bt b     bb   b  b 1',
            '1t1  b11b1bb11t1  bt1',
            '1 1k1    1t 1111 b  1',
            '1 111 1b 1rb b  b11t1',
            '1        9b b  b  171',
            '111111111111111111111',
          ],
        ],
      },
      {
        nazwa: 'FOUR LOCKS', muzyka: 'neon', motyw: 1, czas: { latwy: 320, sredni: 320, trudny: 320 }, bomby: 0, premia: 650,
        pomieszczenia: [
          [
            '111111111111111111111',
            '1ro1l1t1p1t1b1z1   11',
            '11b1k5 4 3 2 z  b  11',
            '11 1l1t1q1t1b1b  1 11',
            '11 111111111111111b11',
            '11 o1pp111    b b  11',
            '111 1pp1K  b b b b  1',
            '1oz 11z11111111   1z1',
            '1 o11 zz1I    11111b1',
            '1b bzb  z1111 b     1',
            '1  b  1bb z11b111  11',
            '1b b o1  b z  18   G1',
            '111111111111111111111',
          ],
          [
            '111111111111111111111',
            '1  b      b  bo 1   1',
            '1  b  b 1  b b o1 b 1',
            '1b1111111bb 11111 Bb1',
            '1    1    1117 o1 b 1',
            '1 11o1 111111o  11111',
            '111111  L11 11b 11 11',
            '1  b 1b1111b 1  1o 61',
            '1  1 1 11Jb  1zb11b11',
            '1bb1 1  1111 1  1 bA1',
            '1  1 1 bb 1  1 z1   1',
            '1 91    oz1     1  H1',
            '111111111111111111111',
          ],
        ],
      },
      {
        nazwa: 'RUN ROBBO RUN', muzyka: 'sekundy', motyw: 2, czas: { latwy: 15, sredni: 15, trudny: 15 }, bomby: 0, premia: 650,
        pomieszczenia: [
          [
            '111111111111111111111',
            '1r1       1         1',
            '1 1 11111 111111111 1',
            '1   1     1         1',
            '111 1111111 11111 111',
            '1 1       1     1   1',
            '1 1 11111 1 111 111 1',
            '1 1     1     1 1   1',
            '1 11111 11111 1 11111',
            '1 1   1 1 1   1     1',
            '1 1 1 1 1 1 1111111 1',
            '1   1     1       1k1',
            '111111111111111111111',
          ],
        ],
      },
      {
        nazwa: 'THE LONG WAY HOME', muzyka: 'dom', motyw: 3, czas: { latwy: 320, sredni: 320, trudny: 320 }, bomby: 0, premia: 800,
        pomieszczenia: [
          [
            '11111111111111  11111',
            '1 t t1t711t  1111qpl1',
            '1  b 11 1 b  3tG1N p1',
            '1bb1b  b b 1111111111',
            '1zz b      2t   b 1I1',
            '1 111111111111bb t1 1',
            '1 1 qp z9    b   o1 1',
            '1 1 1111111 b  b111 1',
            '1 1 1 ooob11111 4   1',
            '1o1 1   b o t   1bb 1',
            '1 1L1t11111111111 tb1',
            '1r1 1k1tbbbzq8zt5  61',
            '111111111111111111111',
          ],
          [
            ' 1111111    111111111',
            ' 1bb  t11   1   1  F1',
            ' 1 B   C1   1t1H1M  1',
            ' 1 b b  1 111 1111111',
            ' 1b bbb11 1 4      J1',
            ' 1    o1  1 111111111',
            ' 1111111  1 1        ',
            '          1 1 111111 ',
            '      11111 1 1  b 1 ',
            '  111 1     1 1 Db 1 ',
            '  1K111A 1111 1   E1 ',
            '  1 t   11    111111 ',
            '  1111111            ',
          ],
        ],
      },
    ],
  };
})();
