// Wlasne litery z kresek do ekranow z 1997 roku. Zastepuja czcionki Borlanda, ktorych nie wolno rozpowszechniac.
// Uklad: u w prawo, v w gore od linii pisma. Duze litery maja 21 jednostek, male 14.
(function () {
  'use strict';
  const Robbo = (window.Robbo = window.Robbo || {});
  const { EGA, linia } = Robbo.oryginal;
  const DUZE = 21, NAD = 3; // wysokosc duzych liter i odstep nad nimi

  // Znak: 'szerokosc|polecenia'. V x,v0,v1: gruba pionowa kreska. K u0,v0,u1,v1: gruba ukosna. L: cienka.
  // S u,v,dlugosc: szeryf. A u,v,ru,rv,od,do: luk pogrubiony po bokach (stopnie, przeciwnie do zegara). D u,v: kropka.
  const SZERYFOWE = {
    A: '21|L3,0,10,21 K9,21,16,0 L5,7,14,7 S0,0,7 S13,0,8', C: '20|A10,10.5,9,10.5,42,318 L17,21,17,14 L17,7,17,4', D: '21|V3,0,21 S0,21,11 S0,0,11 A10,10.5,9,10.5,-90,90',
    E: '19|V3,0,21 S0,21,17 S0,0,17 L17,21,17,15 L17,0,17,6 L5,11,12,11 L12,8,12,14', G: '21|A10,10.5,9,10.5,42,330 L17,21,17,14 V16,1,8 S13,8,8',
    H: '24|V3,0,21 V17,0,21 S0,21,9 S0,0,9 S14,21,9 S14,0,9 L5,11,17,11', L: '18|V3,0,21 S0,21,9 S0,0,16 L16,0,16,7',
    M: '26|L4,0,4,21 K4,21,11,2 L13,2,20,21 V20,0,21 S0,21,6 S0,0,8 S20,21,5 S17,0,9', N: '23|L4,0,4,21 K4,21,17,0 L19,0,19,21 S0,21,6 S0,0,8 S15,21,8',
    O: '21|A10,10.5,9,10.5,0,360', P: '19|V3,0,21 S0,21,11 S0,0,9 A10,15.5,7,5.5,-90,90 L5,10,10,10', Q: '21|A10,10.5,9,10.5,0,360 A9,-1,4,5,0,180 K13,-1,15,-5 L15,-5,19,-3',
    R: '22|V3,0,21 S0,21,11 S0,0,9 A10,15.5,7,5.5,-90,90 L5,10,10,10 K10,10,15,1 L17,1,20,1 L20,1,21,4', T: '20|V8,0,21 S4,0,11 S0,21,19 L0,21,0,14 L18,21,18,14 L0,14,3,20 L18,14,15,20',
    V: '20|K2,21,8,0 L10,0,17,21 S-1,21,8 S13,21,7', Y: '20|K1,21,8,10 L17,21,10,10 V8,0,10 S-1,21,8 S13,21,7 S4,0,11',
    a: '16|A7,10,5,4,0,165 V10,3,10 A6,4,5,4,20,360 L6,8,11,8 L12,3,13,0 L13,0,15,1 D2,10', c: '14|A7,7,6,7,45,315 D10,10', d: '17|A7,7,6,7,35,325 V11,0,21 S9,21,3 S12,0,4',
    e: '15|A7,7,6,7,0,322 L1,7,13,7', g: '16|A6,9,5,5,0,360 L3,5,2,2 L2,2,11,1 A7,-3,6,4,0,360 L10,12,14,14 L10,11,14,13', h: '20|V3,0,21 S0,21,4 S0,0,9 A9,9,5,5,0,150 V12,0,9 S10,0,9',
    i: '10|V3,0,14 S0,14,4 S0,0,9 D3,19', l: '10|V3,0,21 S0,21,4 S0,0,9', m: '29|V3,0,14 S0,14,4 S0,0,8 A9,9,5,5,0,150 V12,0,9 S10,0,7 A18,9,5,5,0,150 V21,0,9 S19,0,9',
    n: '20|V3,0,14 S0,14,4 S0,0,9 A9,9,5,5,0,150 V12,0,9 S10,0,9', o: '15|A7,7,6,7,0,360', p: '17|V3,-7,14 S0,14,4 S0,-7,9 A9,7,6,7,-140,140', r: '14|V3,0,14 S0,14,4 S0,0,9 A9,9,5,5,50,150 D10,11',
    s: '13|A6,10.5,5,3.5,25,270 A6,3.5,5,3.5,-155,90 L11,14,11,11 L1,0,1,3', t: '11|V4,3,19 L0,14,4,17 S0,14,10 A8,3,4,3,180,320', u: '19|V3,4,14 S0,14,4 A8,4,5,4,180,300 V12,0,14 S9,14,4 S12,0,5',
    w: '23|K2,14,6,0 L8,0,11,11 K10,14,14,0 L16,0,20,14 S0,14,7 S9,14,5 S17,14,6',
    0: '15|A7,10.5,6,10.5,0,360', 1: '15|V6,0,21 L2,17,6,21 S2,0,11', 2: '15|A7,15,6,6,-15,170 L12,13,1,0 S1,0,13 L13,0,13,4 S1,1,11', 3: '15|A6,16,5,5,-90,150 A6,5.5,6,5.5,-150,90', 4: '16|L10,21,1,6 S1,6,14 V9,0,21 S6,0,9',
    5: '15|S2,21,10 S2,20,10 L2,21,2,11 A6,6.5,6,6.5,-150,130', 6: '15|A7,6.5,6,6.5,0,360 A13,7,12,14,90,180', 7: '15|S1,21,12 S1,20,12 L1,21,1,16 K11,20,5,0', 8: '15|A7,16,5,5,0,360 A7,5.5,6,5.5,0,360', 9: '15|A7,14.5,6,6.5,0,360 A1,14,12,14,-90,0',
    B: '19|V3,0,21 S0,21,10 S0,0,10 A9,16,6,5,-90,90 A9,5.5,8,5.5,-90,90 L5,11,9,11', S: '17|A8,16,7,5,20,270 A8,5.5,7,5.5,-160,90 L14,21,14,16 L1,0,1,5', U: '22|V3,7,21 A10.5,7,7.5,7,180,360 L18,7,18,21 S0,21,9 S15,21,7',
    b: '17|V3,0,21 S0,21,4 A9,7,6,7,-145,145', f: '12|V4,0,17 A9,17,5,4,30,180 S0,14,10 S1,0,9 D10,18', k: '19|V3,0,21 S0,21,4 S0,0,8 L5,5,14,14 S11,14,6 K8,8,13,0 S10,0,8',
    v: '17|K2,14,7,0 L9,0,14,14 S0,14,7 S11,14,6', x: '17|K2,14,11,0 L13,14,3,0 S0,14,6 S10,14,6 S0,0,6 S9,0,7', y: '17|K2,14,7,0 L14,14,6,-6 L6,-6,4,-7 S0,14,7 S11,14,6 D2,-7',
    ':': '9|D3,0 D3,10', '.': '9|D3,0', '[': '9|L3,-3,3,22 L4,-3,4,22 S3,22,5 S3,-3,5', ']': '10|L6,-3,6,22 L7,-3,7,22 S2,22,5 S2,-3,5',
    '!': '9|V3,7,21 D3,1', ' ': '16|',
  };
  const PROSTE = { n: '18|L3,0,3,14 L4,0,4,14 L3,11,7,14 L7,14,11,14 L11,14,14,11 L14,11,14,0 L13,11,13,0', e: '18|L3,7,15,7 L15,7,15,10 L15,10,12,14 L12,14,7,14 L7,14,3,10 L3,10,3,4 L3,4,7,0 L7,0,11,0 L11,0,15,3 L4,10,4,4', w: '21|L2,14,6,0 L3,14,6,2 L6,0,10,14 L10,14,14,0 L10,12,13,0 L14,0,18,14' };
  const GOTYCKIE = {
    o: '17|L1,2,1,10 L1,10,6,13 L6,13,9,11 L9,11,15,13 L15,13,13,10 L13,10,13,2 L13,2,7,-1 L7,-1,1,2 L3,2,3,11 L5,1,5,12 L10,11,10,1 L12,11,12,2 L1,2,0,0 L0,0,7,1 L6,13,4,9',
    f: '14|L4,1,4,14 L6,0,6,17 L8,0,8,16 L4,14,9,20 L6,17,10,19 L9,20,16,18 L16,18,12,16 L12,16,8,16 L1,13,13,13 L1,0,4,2 L1,0,7,-1 L7,-1,11,1 L11,1,8,2',
  };
  const rozbior = new Map(); // zestaw -> {znak: {w, kreski}}
  function luk([cu, cv, ru, rv, od, doKata]) {
    const linie = [];
    for (let n = 0; n < 3; n++) {
      let poprzedni = null;
      const krokow = Math.ceil(Math.abs(doKata - od) / 12);
      for (let i = 0; i <= krokow; i++) {
        const kat = ((od + ((doKata - od) * i) / krokow) * Math.PI) / 180, p = [cu + (ru - n) * Math.cos(kat), cv + rv * Math.sin(kat)];
        if (poprzedni) linie.push([...poprzedni, ...p]);
        poprzedni = p;
      }
    }
    return linie;
  }
  const POLECENIA = {
    V: ([x, a, b]) => [0, 1, 2].map((n) => [x + n, a, x + n, b]),
    K: ([a, b, c, d]) => [0, 1, 2].map((n) => [a + n, b, c + n, d]),
    L: (l) => [l],
    S: ([u, v, ile]) => [[u, v, u + ile, v]],
    A: luk,
    D: ([u, v]) => [0, 1, 2].map((n) => [u, v + n, u + 2, v + n]),
  };
  function znak(zestaw, z) {
    if (!rozbior.has(zestaw)) rozbior.set(zestaw, {});
    const gotowe = rozbior.get(zestaw);
    if (!gotowe[z]) {
      const [w, opis] = (zestaw[z] || zestaw[' ']).split('|');
      gotowe[z] = { w: Number(w), kreski: opis.split(' ').filter(Boolean).flatMap((p) => POLECENIA[p[0]](p.slice(1).split(',').map(Number))) };
    }
    return gotowe[z];
  }
  const szerokosc = (tekst, s = 1, zestaw = SZERYFOWE) => [...tekst].reduce((suma, z) => suma + znak(zestaw, z).w * s, 0);

  // (x, y) to lewy gorny rog. s: powiekszenie, skos: pochylenie w prawo, pion: napis biegnie z dolu do gory.
  function pisz(ctx, tekst, x, y, nr, { s = 1, skos = 0, pion = false, zestaw = SZERYFOWE } = {}) {
    ctx.fillStyle = EGA[nr];
    const w = szerokosc(tekst, s, zestaw);
    const naEkran = (u, v) => {
      const a = (u + v * skos) * s, b = (NAD + DUZE - v) * s;
      return pion ? [x + b, y + w - a] : [x + a, y + b];
    };
    let u = 0;
    for (const z of tekst) {
      const { w: dalej, kreski } = znak(zestaw, z);
      for (const [a, b, c, d] of kreski) linia(ctx, ...naEkran(u + a, b), ...naEkran(u + c, d));
      u += dalej;
    }
  }

  // --- Konturowy napis Robbo. Jednostki: litera ma 40 wysokosci, v w dol ---
  function elipsa(cx, cy, rx, ry, od = 0, doKata = 360) {
    return Array.from({ length: 25 }, (_, i) => { const k = ((od + ((doKata - od) * i) / 24) * Math.PI) / 180; return [cx + rx * Math.cos(k), cy - ry * Math.sin(k)]; });
  }
  const KONTURY = {
    R: { w: 30, obrysy: [
      [[0, 40], [0, 0], [16, 0], ...elipsa(16, 10.5, 8.5, 10.5, 90, -40), [21, 21], ...elipsa(18, 28, 6.5, 6, 50, 0), [24.5, 40], [18.5, 40], [18.5, 29], ...elipsa(15.5, 26, 3, 3, 0, 90), [6, 23], [6, 40], [0, 40]],
      [[6, 6], [15, 6], ...elipsa(15, 11.5, 3.5, 5.5, 90, -90), [6, 17], [6, 6]],
    ] },
    o: { w: 29, obrysy: [elipsa(11.8, 25, 11.5, 15), elipsa(11.8, 25, 5.5, 9)] },
    b: { w: 30, obrysy: [[[0, 40], [0, 0], [6, 0], ...elipsa(11.8, 25, 11.5, 15, 120, -120), [6, 40], [0, 40]], elipsa(11.8, 25, 5.5, 9)] },
  };
  function kontur(ctx, tekst, x, y, nr, s) {
    ctx.fillStyle = EGA[nr];
    for (const z of tekst) {
      const { w, obrysy } = KONTURY[z];
      for (const o of obrysy) for (let i = 1; i < o.length; i++) linia(ctx, x + o[i - 1][0] * s, y + o[i - 1][1] * s, x + o[i][0] * s, y + o[i][1] * s);
      x += w * s;
    }
  }

  Robbo.litery97 = {
    pisz, szerokosc, kontur, PROSTE, GOTYCKIE,
    srodek(ctx, tekst, y, nr) { pisz(ctx, tekst, Math.round(320 - szerokosc(tekst) / 2), y, nr); },
  };
})();
