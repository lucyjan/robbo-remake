// Przekazywanie kampanii innym: link, w ktorym sa wszystkie plansze, albo plik JSON.
// Plansze stoja w adresie za znakiem #, wiec przegladarka nie wysyla ich na zaden serwer.
(function () {
  'use strict';
  const Robbo = (window.Robbo = window.Robbo || {});
  const { KOLUMNY, WIERSZE } = Robbo;
  const ADRES_GRY = 'https://lucyjan.github.io/robbo-remake/';
  const ZNACZNIK = '#k=';
  const NAJDLUZSZY = 200000; // znakow po rozpakowaniu: wiecej nie moze miec zadna poprawna kampania

  // Krotki zapis, zeby link byl krotki. Pomieszczenie to jeden tekst bez spacji na koncu.
  const skroc = (k, wyzwanie) => ({
    n: k.nazwa, a: k.autor || undefined, z: k.zycia, w: wyzwanie || undefined,
    p: k.poziomy.map((p) => ({
      n: p.nazwa || undefined, m: p.muzyka, k: p.motyw || undefined, c: p.czas, b: p.bomby || undefined, r: p.premia || undefined,
      s: p.pomieszczenia.map((wiersze) => wiersze.join('').trimEnd()),
    })),
  });
  function rozwin(d) {
    const pokoj = (t) => { // zly rozmiar albo zly znak wychwyci sprawdzPlansze
      const pola = String(t).padEnd(KOLUMNY * WIERSZE);
      return Array.from({ length: Math.ceil(pola.length / KOLUMNY) }, (_, y) => pola.substr(y * KOLUMNY, KOLUMNY));
    };
    return {
      nazwa: d?.n, autor: d?.a, zycia: d?.z,
      poziomy: Array.isArray(d?.p) ? d.p.map((p) => ({ nazwa: p?.n, muzyka: p?.m, motyw: p?.k, czas: p?.c, bomby: p?.b, premia: p?.r, pomieszczenia: Array.isArray(p?.s) ? p.s.slice(0, 20).map(pokoj) : null })) : null,
    };
  }

  // --- Pakowanie do znakow, ktore wolno wstawic w adres. Pierwszy znak: 1 spakowane, 0 zwykle (stara przegladarka) ---
  async function przepusc(bajty, strumien, limit = Infinity) {
    const pisarz = strumien.writable.getWriter(), czytelnik = strumien.readable.getReader(), czesci = [];
    const zapis = pisarz.write(bajty).then(() => pisarz.close());
    zapis.catch(() => {}); // ten sam blad zglosi czytanie
    let razem = 0;
    for (;;) {
      const { done, value } = await czytelnik.read();
      if (done) break;
      razem += value.length;
      if (razem > limit) { czytelnik.cancel().catch(() => {}); throw new Error('za duze'); }
      czesci.push(value);
    }
    const wynik = new Uint8Array(razem);
    let i = 0;
    for (const c of czesci) { wynik.set(c, i); i += c.length; }
    return wynik;
  }
  const naZnaki = (bajty) => btoa(Array.from(bajty, (b) => String.fromCharCode(b)).join('')).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const zeZnakow = (t) => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), (z) => z.charCodeAt(0));

  async function spakuj(tekst) {
    const bajty = new TextEncoder().encode(tekst);
    let strumien;
    try { strumien = new CompressionStream('deflate-raw'); } catch { return '0' + naZnaki(bajty); }
    return '1' + naZnaki(await przepusc(bajty, strumien));
  }
  async function rozpakuj(t) {
    if (t.length > NAJDLUZSZY) throw new Error('za duze');
    const bajty = zeZnakow(t.slice(1));
    return new TextDecoder().decode(t[0] === '1' ? await przepusc(bajty, new DecompressionStream('deflate-raw'), NAJDLUZSZY) : bajty);
  }

  // Sprawdzona kampania albo wyjatek, gdy cos jest nie tak.
  function sprawdzona(dane) {
    const kampania = Robbo.oczysc(dane), bledy = Robbo.sprawdzPlansze(kampania);
    if (bledy.length) throw new Error('zle plansze: ' + JSON.stringify(bledy[0]));
    return kampania;
  }

  Robbo.wymiana = {
    kod: (kampania, wyzwanie) => spakuj(JSON.stringify(skroc(kampania, wyzwanie))),
    // Link do opublikowanej gry, zeby dzialal takze u kogos innego.
    async link(kampania, wyzwanie) { return ADRES_GRY + ZNACZNIK + await this.kod(kampania, wyzwanie); },
    jestLinkiem: (tekst) => tekst.includes(ZNACZNIK),
    // tekst: caly link albo sama koncowka adresu. Zwraca {kampania, wyzwanie}.
    async zLinku(tekst) {
      const kod = tekst.slice(tekst.indexOf(ZNACZNIK) + ZNACZNIK.length).replace(/[^\w-].*$/s, '');
      const dane = JSON.parse(await rozpakuj(kod)), w = Math.round(dane?.w);
      return { kampania: sprawdzona(rozwin(dane)), wyzwanie: w > 0 && w < 1e6 ? w : null };
    },
    plik: (kampania) => JSON.stringify({ wersja: 2, gra: 'The New World of Robbo', ...kampania }, null, 1),
    zPliku: (tekst) => sprawdzona(JSON.parse(tekst)),
    nazwaPliku: (kampania) => (kampania.nazwa.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'robbo') + '.robbo.json',
  };
})();
