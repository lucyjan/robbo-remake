// Edytor plansz: sklada okno z czesci (deska, paleta, ustawienia, lista plansz) i obsluguje menu, zapis i probna gre.
(function () {
  'use strict';
  const Robbo = window.Robbo;
  const { pamiec, ustawienia, dzwiek, kampanie, wymiana, plotno, kafelNa, podgladPoziomu, doCzcionki, GRANICE, MUZYKA_PLANSZ } = Robbo;
  const { T, el, ikona, guzik, guzikZIkona, pasekTytulu, krzyzyk, maks, przelaczPelny, okno, komunikat, rozwin, KLOCKI, Projekt, nowaKampania, SZABLONY, naDotyk } = Robbo.edytor;
  const dwie = (n) => String(n).padStart(2, '0');
  const kopia = (x) => JSON.parse(JSON.stringify(x));
  const NARZEDZIA = [['pedzel', 'b'], ['gumka', 'e'], ['prostokat', 'r'], ['wypelnij', 'f'], ['zaznacz', 's'], ['lustro', 'm'], ['lupa', 'z'], ['kursor', 'k']]; // [nazwa, klawisz]
  const ZAPIS_MS = 400, SPRAWDZ_MS = 250, SZUKAJ_MS = 2500, ASYSTENT_MS = 6000;

  // --- Kampania, nad ktora pracujemy ---
  const nowyWpis = (kampania) => ({ id: kampanie.noweId(), moja: true, kampania, przejscia: [], wyzwanie: null, zmiana: Date.now() });
  function wpisNaStart() {
    const id = new URLSearchParams(location.search).get('kampania'), lista = pamiec.wlasne();
    const wpis = lista.find((w) => w.id === id) || lista.filter((w) => w.moja).sort((a, b) => b.zmiana - a.zmiana)[0];
    return wpis ? doEdycji(wpis) : nowyWpis(nowaKampania());
  }
  // Cudza kampania otwiera sie jako kopia. Trzy rozne czasy z 1997 roku zamienia na sredni.
  function doEdycji(wpis) {
    const w = kopia(wpis);
    for (const p of w.kampania.poziomy) if (p.czas && typeof p.czas === 'object') p.czas = p.czas.sredni;
    return w.moja ? w : nowyWpis({ ...w.kampania, nazwa: doCzcionki(w.kampania.nazwa + ' 2').slice(-GRANICE.nazwa) });
  }

  const stan = { projekt: null, narzedzie: 'pedzel', klocek: KLOCKI[0], lustro: false, kursor: false };
  let zapisane = '', zmianaWPamieci = 0; // ostatnio zapisany stan kampanii i kiedy to bylo
  let deska = null, gra = null;
  let problemy = [], uspokojone = new Set(); // rady, na ktore ktos odpowiedzial "dam rade"

  // nowa: jeszcze nie ma jej w pamieci, wiec zapisze sie od razu.
  function otworz(wpis, nowa = false) {
    stan.projekt = new Projekt(wpis, odswiez);
    zapisane = nowa ? '' : JSON.stringify(wpis.kampania);
    zmianaWPamieci = wpis.zmiana;
    uspokojone = new Set();
    podpisy = {};
    odswiez();
    if (nowa) zapisz();
  }
  // Po odswiezeniu strony ma wrocic ta sama kampania.
  function zapamietajAdres(id) {
    const adres = new URLSearchParams(location.search);
    adres.set('kampania', id);
    try { history.replaceState(null, '', '?' + String(adres).replace(/=(?=&|$)/g, '')); } catch { /* strona otwarta z dysku */ }
  }
  function zapisz() {
    clearTimeout(zapisz.zegar);
    const { wpis } = stan.projekt, teraz = JSON.stringify(wpis.kampania);
    if (teraz === zapisane) return true;
    const wPamieci = pamiec.wlasne(), obca = wPamieci.find((w) => w.id === wpis.id), innaKarta = obca && obca.zmiana !== zmianaWPamieci;
    if (innaKarta) wpis.id = kampanie.noweId(); // nie nadpisuje tego, co zrobiono w drugiej karcie
    wpis.zmiana = Date.now();
    const udane = pamiec.zapiszWlasne([wpis, ...wPamieci.filter((w) => w.id !== wpis.id)]);
    if (udane) { zapisane = teraz; zmianaWPamieci = wpis.zmiana; zapamietajAdres(wpis.id); }
    powiedzZapis(udane);
    if (innaKarta) komunikat(T('edytor'), T('inna-karta'));
    else if (!udane && !zapisz.ostrzezono) { zapisz.ostrzezono = true; komunikat(T('edytor'), T('nie-zapisano')); } // na telefonie w poziomie nie widac paska stanu
    return udane;
  }
  // Przed otwarciem czegos innego: gdy zapis sie nie udaje, pyta, czy na pewno.
  const mozeZostawic = async () => zapisz() || Boolean(await okno(T('edytor'), el('p', {}, T('zostawic')), [[T('nie'), null], [T('tak'), true]]));
  addEventListener('pagehide', zapisz);
  document.addEventListener('visibilitychange', () => { if (document.hidden) zapisz(); });

  // --- Uklad ---
  // Tablet w poziomie ma uklad komputera, o ile jest dosc wysoki. Duze ekrany w pionie maja uklad pionowy, bo plansza jest wtedy wieksza.
  function wybierzUklad() {
    if (document.activeElement?.matches('input')) return; // klawiatura na ekranie zmniejsza okno, ale telefon sie nie obrocil
    const { classList } = document.documentElement, w = innerWidth, h = innerHeight, pc = w >= 1000 && w > h && h >= (naDotyk() ? 700 : 560);
    for (const [klasa, tak] of Object.entries({ pc, maly: !pc, poziomo: !pc && w >= h, pionowo: !pc && h > w, szeroko: w >= 700, dotyk: naDotyk() })) classList.toggle(klasa, tak);
    if (pc) document.querySelectorAll('.boczne.pokaz').forEach((b) => b.classList.remove('pokaz'));
  }
  addEventListener('resize', wybierzUklad);
  addEventListener('focusout', () => setTimeout(wybierzUklad, 300));

  // --- Czesci okna ---
  const czesc = (id, ...dzieci) => el('div', { id }, ...dzieci);
  let e; // elementy, do ktorych trzeba wracac: {tytul, stan, zapis, ...}

  function zbuduj() {
    document.title = 'Robbo: ' + T('edytor');
    const guziki = {}, klocki = new Map();
    const narzedzie = (nazwa) => (guziki[nazwa] = guzikZIkona(nazwa, T(nazwa), () => wybierzNarzedzie(nazwa)));
    const miejsce = el('div', { id: 'miejsce', tabIndex: 0, 'aria-label': T('plansza') });
    const pasek = [
      guzikZIkona('nowa', T('nowa'), nowa), guzikZIkona('otworz', T('otworz'), otworzOkno), guzikZIkona('zapisz', T('do-pliku'), doPliku),
      (guziki.cofnij = guzikZIkona('cofnij', T('cofnij') + ' (Ctrl+Z)', () => stan.projekt.cofnij())), (guziki.powtorz = guzikZIkona('powtorz', T('powtorz') + ' (Ctrl+Y)', () => stan.projekt.powtorz())),
      guzikZIkona('wyslij', T('udostepnij'), udostepnij, T('udostepnij').replace('...', '')), guzikZIkona('graj', T('graj-plansze') + ' (Ctrl+Enter)', graj, T('graj')), guzik(T('menu'), (z) => rozwin(z.currentTarget, calyMenu())),
    ];
    ['nowa', 'otworz', 'zapisz', 'cofnij', 'powtorz', 'wyslij', 'graj', 'menu'].forEach((n, i) => pasek[i].classList.add('g-' + n));

    e = {
      guziki, klocki, miejsce,
      tytul: el('span'), tytulPlanszy: el('span'), zakladki: el('nav.zakl', { 'aria-label': T('pokoj') }), opis: el('span', { 'aria-live': 'polite' }), pole: el('span'), zapis: el('span'),
      ustawienia: el('div.tresc'), lista: el('div.miniatury.wkl'), sprawdzenie: el('div'), wybrany: plotno(32, 32), dymek: el('div', { id: 'asystent', hidden: true }),
      robot: el('button', { id: 'robot', type: 'button', title: T('as-zapytaj'), 'aria-label': T('as-zapytaj'), hidden: ustawienia.asystent === false, onclick: () => (e.dymek.hidden ? zapytaj() : schowajDymek()) }, obrazekRobota()),
    };
    const paleta = KLOCKI.map((k) => {
      const c = plotno(32, 32);
      const g = el('button.klocek', { type: 'button', title: T('k-' + k.id), 'aria-label': T('k-' + k.id), onclick: () => wybierzKlocek(k) }, c);
      klocki.set(k, g);
      return g;
    });
    document.body.replaceChildren(el('div', { id: 'okno', className: 'okno95' },
      el('header.tyt', { id: 'tytul' }, ikona('robot'), e.tytul, el('i', {}, maks(), krzyzyk(doGry))),
      el('nav.menu95', { id: 'menu' }, ...Object.entries(MENU).map(([nazwa, pozycje]) => el('button', { type: 'button', onclick: (z) => rozwin(z.currentTarget, pozycje()), onpointerenter: (z) => { if (document.querySelector('.menu95 .on') && !z.currentTarget.classList.contains('on')) rozwin(z.currentTarget, pozycje()); } }, T(nazwa)))),
      czesc('pasek', ...pasek),
      czesc('przybornik', ...NARZEDZIA.map(([n]) => (n === 'kursor' ? (guziki.kursor = guzikZIkona('robot', T('kursor'), () => wybierzNarzedzie('kursor'))) : narzedzie(n)))),
      el('section.okno95', { id: 'plansza' }, el('header.tyt', {}, e.tytulPlanszy, el('i', {}, maks())), miejsce, e.zakladki),
      el('section.okno95.boczne', { id: 'ustawienia' }, pasekTytulu(T('wlasciwosci'), krzyzyk(() => pokazBoczne(null))), e.ustawienia),
      el('section.okno95.boczne', { id: 'lista' }, pasekTytulu(T('lista-plansz'), krzyzyk(() => pokazBoczne(null))), e.lista,
        el('div.rzad', {}, guzik(T('dodaj-plansze'), nowaPlansza), guzik(T('powiel-plansze').split(' ')[0], () => stan.projekt.powielPoziom()), guzik(T('usun'), usunPlansze))),
      czesc('klocki', el('div.wybrany.wkl', {}, e.wybrany), el('div.paleta', {}, ...paleta), e.robot),
      el('footer.stan95', { id: 'stan' }, e.opis, e.pole, e.zapis)), e.dymek);

    deska = Robbo.edytor.zbudujDeske(miejsce, stan, {
      powiekszenie() { pokazNarzedzia(); powiedz(T(!deska.powiekszona ? 'lupa' : naDotyk() ? 'przesuwanie-d' : 'przesuwanie')); },
      ruch(p) { e.pole.textContent = p ? T('pole', p.x + 1, p.y + 1) : ''; },
      postawiono(klocek, udane) {
        if (!klocek.pary) return;
        if (!udane) { powiedz(T('koniec-par')); return; }
        const ile = [...klocek.pary].reduce((n, z) => n + stan.projekt.gdzie(z).filter((p) => klocek.id === 'przejscie' || p.pokoj === stan.projekt.pokoj).length, 0);
        powiedz(ile % 2 ? T('druga-para') : T('k-' + klocek.id));
      },
    });
    miejsce.append(krzyzak());
    wybierzNarzedzie('pedzel');
  }
  const powiedz = (tekst) => { e.opis.textContent = tekst; };
  const powiedzZapis = (udane) => { e.zapis.textContent = T(udane ? 'zapisano' : 'nie-zapisano'); };

  // Na telefonie ustawienia i lista plansz otwieraja sie na caly ekran.
  function pokazBoczne(id) {
    for (const b of document.querySelectorAll('.boczne')) b.classList.toggle('pokaz', b.id === id);
    if (!id) { zapisz(); e.miejsce.focus({ preventScroll: true }); }
  }

  // --- Narzedzia i klocki ---
  function wybierzNarzedzie(nazwa) {
    if (nazwa === 'lustro') stan.lustro = !stan.lustro;
    else if (nazwa === 'lupa') deska.przelaczPowiekszenie();
    else if (nazwa === 'kursor') stan.kursor = !stan.kursor;
    else { stan.narzedzie = nazwa; deska.odznacz(); }
    pokazNarzedzia();
    document.body.classList.toggle('z-kursorem', stan.kursor);
    if (nazwa !== 'lupa') powiedz(T(nazwa));
    e.miejsce.focus({ preventScroll: true }); // strzalki i spacja dzialaja od razu na planszy
    deska.odswiez();
  }
  function pokazNarzedzia() {
    for (const [n] of NARZEDZIA) {
      const on = n === 'lustro' ? stan.lustro : n === 'lupa' ? deska.powiekszona : n === 'kursor' ? stan.kursor : n === stan.narzedzie;
      e.guziki[n].classList.toggle('on', on);
      e.guziki[n].setAttribute('aria-pressed', on);
    }
  }
  function wybierzKlocek(k) {
    stan.klocek = k;
    if (['gumka', 'zaznacz'].includes(stan.narzedzie)) wybierzNarzedzie('pedzel');
    pokazKlocki();
    powiedz(T('k-' + k.id));
    e.miejsce.focus({ preventScroll: true });
  }
  function rysujKlocek(c, k) {
    const ctx = c.getContext('2d'), motyw = stan.projekt.poziom.motyw || 0;
    kafelNa(ctx, 'podloga0', 0, 0, 32);
    if (k.kafel) kafelNa(ctx, k.id === 'mur' ? `mur${motyw}-0` : k.kafel, 0, 0, 32);
  }
  function pokazKlocki() {
    for (const [k, g] of e.klocki) { rysujKlocek(g.firstChild, k); g.classList.toggle('on', k === stan.klocek); g.setAttribute('aria-pressed', k === stan.klocek); }
    rysujKlocek(e.wybrany, stan.klocek);
  }

  // Krzyzak na ekranie, do budowania robotem na telefonie.
  function krzyzak() {
    const strzalka = (znak, klasa, dx, dy) => el('button.g95.' + klasa, { type: 'button', 'aria-label': klasa, onclick: () => deska.przesunKursor(dx, dy) }, znak);
    return el('div.pad', {}, strzalka('▲', 'gora', 0, -1), strzalka('◀', 'lewo', -1, 0), strzalka('▶', 'prawo', 1, 0), strzalka('▼', 'dol', 0, 1), guzik(T('postaw'), () => deska.postawKursorem(), { className: 'g95 stawiaj' }));
  }

  // --- Odswiezanie po kazdej zmianie ---
  // Czesci, w ktorych nic sie nie zmienilo, zostaja nietkniete. Inaczej klikniecie zaczete w polu tekstowym trafialoby w usuniety przycisk.
  let podpisy = {};
  function zmienione(co, ...z) {
    const nowy = JSON.stringify(z), rozne = podpisy[co] !== nowy;
    podpisy[co] = nowy;
    return rozne;
  }
  function odswiez() {
    const { projekt } = stan, { poziom, kampania } = projekt;
    if (!e) return;
    const nazwaPlanszy = `${T('plansza')} ${dwie(projekt.nr + 1)}${poziom.nazwa ? ' - ' + poziom.nazwa : ''}`;
    e.tytul.textContent = `${T('edytor')} - [${kampania.nazwa}]`;
    e.tytulPlanszy.textContent = nazwaPlanszy;
    document.getElementById('okno').dataset.plansza = nazwaPlanszy;
    e.zakladki.replaceChildren(...poziom.pomieszczenia.map((_, i) => el('button' + (i === projekt.pokoj ? '.on' : ''), { type: 'button', 'aria-current': i === projekt.pokoj, onclick: () => { deska.odznacz(); projekt.idz(projekt.nr, i); } }, `${T('pokoj')} ${i + 1}`)),
      poziom.pomieszczenia.length < GRANICE.pomieszczen ? el('button', { type: 'button', title: T('dodaj-pokoj'), 'aria-label': T('dodaj-pokoj'), onclick: () => projekt.dodajPokoj() }, '+') : '');
    e.guziki.cofnij.disabled = !projekt.historia.length;
    e.guziki.powtorz.disabled = !projekt.dalsze.length;
    pokazKlocki();
    pokazUstawienia();
    pokazListe();
    deska.odswiez();
    clearTimeout(zapisz.zegar);
    zapisz.zegar = setTimeout(zapisz, ZAPIS_MS);
    clearTimeout(sprawdz.zegar);
    sprawdz.zegar = setTimeout(sprawdz, SPRAWDZ_MS);
  }

  // --- Lista plansz ---
  function pokazListe() {
    const { projekt } = stan, { poziomy } = projekt.kampania;
    if (!zmienione('lista', projekt.nr, poziomy.map((p) => [p.motyw, p.pomieszczenia[0]]))) return;
    e.lista.replaceChildren(...poziomy.map((p, i) => el('button.mini' + (i === projekt.nr ? '.on' : ''), {
      type: 'button', draggable: true, 'aria-current': i === projekt.nr, title: p.nazwa || `${T('plansza')} ${i + 1}`, onclick: () => { deska.odznacz(); projekt.idz(i); if (naDotyk()) pokazBoczne(null); },
      ondragstart: (z) => z.dataTransfer.setData('text/plain', i), ondragover: (z) => z.preventDefault(), ondrop: (z) => { z.preventDefault(); const skad = z.dataTransfer.getData('text/plain'); if (/^\d+$/.test(skad) && projekt.kampania.poziomy[skad]) projekt.przesunPoziom(Number(skad), i); },
    }, podgladPoziomu(p, 4), dwie(i + 1))));
    e.lista.querySelector('.on')?.scrollIntoView({ block: 'nearest' });
  }
  function nowaPlansza() { stan.projekt.dodajPoziom(); }
  function usunPlansze() { stan.projekt.usunPoziom(); }

  // --- Ustawienia planszy ---
  // Pole, ktorego zmiany skladaja sie na jeden krok cofania. ustaw(wartosc) zmienia kampanie.
  function wpis(pole, ustaw) {
    pole.onfocus = () => stan.projekt.zacznij();
    pole.oninput = () => ustaw(pole);
    pole.onblur = () => { ustaw(pole); zmienione('ustawienia', ...podpisUstawien()); stan.projekt.zakoncz(); };
    pole.onkeydown = (z) => { if (z.key === 'Enter') pole.blur(); };
    return pole;
  }
  const tekst = (skad, klucz, dlugosc) => wpis(el('input.wkl', { type: 'text', value: skad()[klucz] || '', maxLength: dlugosc, spellcheck: false, autocomplete: 'off' }), (p) => { skad()[klucz] = doCzcionki(p.value.toUpperCase()).slice(0, dlugosc); });
  const liczba = (skad, klucz, od, doIlu) => wpis(el('input.wkl', { type: 'number', inputMode: 'numeric', value: skad()[klucz], min: od, max: doIlu }), (p) => { skad()[klucz] = Math.max(od, Math.min(doIlu, Math.round(Number(p.value)) || od)); });
  const podpisUstawien = () => { const { nazwa, muzyka, motyw, czas, bomby, premia } = stan.projekt.poziom; return [stan.projekt.nr, nazwa, muzyka, motyw, czas, bomby, premia]; };
  const wiersz = (napis, ...co) => el('label.pole95', {}, el('span', {}, napis), el('div', {}, ...co));

  function pokazUstawienia() {
    const { projekt } = stan, skad = () => stan.projekt.poziom, { poziom } = projekt;
    if (e.ustawienia.contains(document.activeElement) && projekt.przed) return; // ktos wlasnie pisze
    if (!zmienione('ustawienia', ...podpisUstawien())) return;
    const wyborMuzyki = el('select.wkl', { onchange: (z) => { stan.projekt.zmien(() => { skad().muzyka = z.target.value; }); if (graMuzyka) sluchaj(true); } }, ...MUZYKA_PLANSZ.map((m) => el('option', { value: m, selected: m === poziom.muzyka }, T('u-' + m))));
    const zegar = el('input', { type: 'checkbox', checked: poziom.czas !== null, 'aria-label': T('limit'), onchange: () => stan.projekt.zmien(() => { skad().czas = zegar.checked ? 180 : null; }) });
    e.sluchaj = guzik(T(graMuzyka ? 'cisza' : 'posluchaj'), () => sluchaj(!graMuzyka));
    e.ustawienia.replaceChildren(
      wiersz(T('nazwa'), tekst(skad, 'nazwa', GRANICE.nazwa)),
      el('div.pole95', {}, el('span', {}, T('muzyka')), el('div', {}, wyborMuzyki, e.sluchaj)),
      el('div.pole95', {}, el('span', {}, T('limit')), el('div', {}, zegar, ...(poziom.czas === null ? [] : [liczba(skad, 'czas', 5, GRANICE.sekund), T('sekundy')]))),
      wiersz(T('bomby-start'), liczba(skad, 'bomby', 0, GRANICE.bomb)),
      wiersz(T('premia'), liczba(skad, 'premia', 0, GRANICE.premii)),
      el('div.pole95', {}, el('span', {}, T('mury')), el('div', {}, ...[0, 1, 2, 3].map((m) => {
        const c = plotno(32, 32);
        kafelNa(c.getContext('2d'), `mur${m}-1`, 0, 0, 32);
        return el('button.klocek' + (m === (poziom.motyw || 0) ? '.on' : ''), { type: 'button', 'aria-label': `${T('mury')} ${m + 1}`, 'aria-pressed': m === (poziom.motyw || 0), onclick: () => stan.projekt.zmien(() => { skad().motyw = m; }) }, c);
      }))),
      el('fieldset', {}, el('legend', {}, T('sprawdzanie')), e.sprawdzenie));
  }

  let graMuzyka = false;
  function sluchaj(tak) {
    graMuzyka = tak;
    if (tak) { dzwiek.odblokuj(); if (!ustawienia.muzyka) { ustawienia.muzyka = 7; dzwiek.ustawGlosnosc(); } }
    dzwiek.muzyka(tak ? stan.projekt.poziom.muzyka : null);
    if (e.sluchaj) e.sluchaj.textContent = T(tak ? 'cisza' : 'posluchaj');
  }

  function ustawieniaKampanii() {
    const { projekt } = stan, skad = () => stan.projekt.kampania;
    projekt.zacznij();
    const pola = el('div', {}, wiersz(T('nazwa'), tekst(skad, 'nazwa', GRANICE.nazwa)), wiersz(T('autor'), tekst(skad, 'autor', GRANICE.autor)), wiersz(T('zycia'), liczba(skad, 'zycia', 1, GRANICE.zyc)));
    for (const p of pola.querySelectorAll('input')) p.onfocus = p.onblur = null; // caly formularz to jeden krok cofania
    okno(T('ust-kampanii').replace('...', ''), pola, [[T('ok'), true], [T('anuluj'), null]]).then((tak) => {
      if (!tak) { projekt.anuluj(); return; }
      if (!skad().nazwa.trim()) skad().nazwa = 'NO NAME';
      projekt.zakoncz();
    });
  }

  // --- Sprawdzanie ---
  const opisProblemu = (p) => T('p-' + p.kod, p.pola.length);
  function sprawdz() {
    const { projekt } = stan, { poziom } = projekt;
    problemy = Robbo.edytor.problemy(poziom);
    if (!zmienione('sprawdzenie', projekt.nr, kampanie.odciskPoziomu(poziom), projekt.wpis.przejscia, ustawienia.jezyk)) return;
    const wiersze = problemy.map((p) => el('button.uwaga' + (p.blad ? '.blad' : ''), { type: 'button', onclick: () => pokazProblem(p) }, opisProblemu(p)));
    if (!problemy.length) wiersze.push(el('p.dobrze', {}, T('wszystko-gra')));
    if (projekt.wpis.przejscia.includes(kampanie.odciskPoziomu(poziom))) wiersze.push(el('p.dobrze', {}, T('sam-przeszedles')));
    e.szukanie = el('div');
    e.sprawdzenie.replaceChildren(...wiersze, e.szukanie);
    Robbo.edytor.przerwijSzukanie();
    clearTimeout(szukaj.zegar);
    const znane = Robbo.edytor.znanePrzejscie(poziom);
    if (!problemy.some((p) => p.blad)) {
      if (znane) pokazWynik(znane);
      else if (!naDotyk()) szukaj.zegar = setTimeout(() => szukaj(12), SZUKAJ_MS); // telefon szuka tylko na prosbe, zeby oszczedzac baterie
      else e.szukanie.append(guzik(T('sprawdz'), () => szukaj(25)));
    }
    schowajDymek();
    clearTimeout(poradz.zegar);
    poradz.zegar = setTimeout(poradz, ASYSTENT_MS);
  }
  function pokazProblem(p) {
    pokazBoczne(null);
    if (!p.pola.length) return;
    if (!p.pola.some((q) => q.pokoj === stan.projekt.pokoj)) stan.projekt.idz(stan.projekt.nr, p.pola[0].pokoj);
    deska.pokazPola(p.pola);
  }
  function szukaj(sekundy) {
    e.szukanie.replaceChildren(el('p.czeka', {}, T('szukam')));
    Robbo.edytor.szukajPrzejscia(stan.projekt.poziom, sekundy, pokazWynik);
  }
  function pokazWynik(wynik) {
    if (!wynik) { e.szukanie.replaceChildren(el('p', {}, T('szukanie-niemozliwe'))); return; }
    if (!wynik.trasa) { e.szukanie.replaceChildren(el(wynik.wyczerpane ? 'p.blad' : 'p', {}, T(wynik.wyczerpane ? 'nie-ma-przejscia' : 'nie-wiem')), wynik.zostaly?.length ? guzik(T('zostaly'), () => pokazProblem({ pola: wynik.zostaly })) : '', wynik.wyczerpane ? '' : guzik(T('sprawdz'), () => szukaj(40))); return; }
    const { projekt } = stan, czas = Robbo.edytor.proponowanyCzas(wynik.trasa);
    e.szukanie.replaceChildren(el('p.dobrze', {}, T('jest-przejscie', wynik.trasa.replace(/[BW]/g, '').length)),
      projekt.poziom.czas !== null && projekt.poziom.czas !== czas ? guzik(`${T('zaproponuj')}: ${czas} ${T('sekundy')}`, () => stan.projekt.zmien(() => { stan.projekt.poziom.czas = czas; })) : '');
  }

  // --- Asystent. Na komputerze stoi pod lista plansz, a w malym oknie w prawym dolnym rogu.
  // Sam odzywa sie dopiero, gdy ktos przestal rysowac, a cos jest naprawde nie tak ---
  const RADZI = ['statek-odciety', 'sruby-odciete', 'teleport-bez-pary', 'przejscie-bez-pary', 'brak-klucza', 'brak-bomb', 'rzeczy-odciete'];
  const RADY = ['as-r1', 'as-r2', 'as-r3', 'as-r4', 'as-r5', 'as-r6'], POWITANIE_MS = 1500;
  let rada = Math.floor(Math.random() * RADY.length);
  const kluczRady = (p) => `${stan.projekt.nr} ${p.kod}`;
  function obrazekRobota() { const c = plotno(64, 64); kafelNa(c.getContext('2d'), 'robot-dol0', 0, 0, 64); return c; }
  function schowajDymek() { e.dymek.hidden = true; }
  // guziki: [napis, co zrobic po schowaniu dymka]
  function pokazDymek(tytul, tekst, guziki) {
    e.dymek.replaceChildren(el('div.dymek', { role: 'status' }, el('b', {}, tytul), el('p', {}, tekst), el('div.rzad', {}, ...guziki.map(([napis, akcja]) => guzik(napis, () => { schowajDymek(); akcja?.(); })))), obrazekRobota());
    e.dymek.hidden = false;
    ustawDymek();
  }
  // Dymek wychodzi od robota, a gdy robot jest wylaczony, ma wlasnego (okna.css).
  function ustawDymek() {
    if (e.dymek.hidden) return;
    const r = e.robot.getBoundingClientRect(), { style, classList } = e.dymek;
    classList.toggle('od-robota', r.width > 0);
    if (!r.width) { e.dymek.removeAttribute('style'); return; }
    const w = Math.min(naDotyk() ? 340 : 270, innerWidth - 16), srodek = (r.left + r.right) / 2, lewo = Math.max(8, Math.min(innerWidth - w - 8, srodek - w * 0.66));
    Object.assign(style, { left: `${lewo}px`, right: 'auto', width: `${w}px`, bottom: `${innerHeight - r.top + 8}px` });
    style.setProperty('--ogon', `${srodek - lewo - 8}px`);
  }
  addEventListener('resize', ustawDymek); // po wybierzUklad()
  function omowProblem(p) {
    const calosc = stan.projekt.wiersze.join(''), ile = (z) => calosc.split(z).length - 1;
    const wstep = ile('b') > 24 ? 'as-wstep-magazyn' : ile('1') > 125 ? 'as-wstep-labirynt' : 'as-wstep', uspokoj = () => uspokojone.add(kluczRady(p));
    pokazDymek(T(wstep), opisProblemu(p) + '.', [...(p.pola.length ? [[T('as-pokaz'), () => { uspokoj(); pokazProblem(p); }]] : []), [T('as-dam-rade'), uspokoj]]);
  }
  const zajete = () => gra || document.querySelector('.zaslona, .boczne.pokaz, .rozwijane') || stan.projekt.przed;
  function poradz() {
    if (ustawienia.asystent === false || !e.dymek.hidden || zajete()) return;
    const p = RADZI.map((kod) => problemy.find((q) => q.kod === kod)).find((q) => q && !uspokojone.has(kluczRady(q)));
    if (p) omowProblem(p);
  }
  // Zapytany mowi o wszystkim, co jest nie tak, a gdy jest dobrze, daje rade.
  function zapytaj() {
    if (problemy.length) { omowProblem(problemy.find((p) => p.blad) || problemy[0]); return; }
    rada = (rada + 1) % RADY.length;
    pokazDymek(T('as-dobrze'), T(RADY[rada]), [[T('as-inna'), zapytaj], [T('as-dzieki')]]);
  }
  function przywitaj() {
    ustawienia.asystentZnany = true;
    pamiec.zapiszUstawienia();
    pokazDymek(T('as-czesc'), T('as-kliknij'), [[T('jak-budowac'), pomoc], [T('ok')]]);
  }
  function przelaczAsystenta() {
    ustawienia.asystent = ustawienia.asystent === false;
    pamiec.zapiszUstawienia();
    e.robot.hidden = !ustawienia.asystent;
    if (ustawienia.asystent) przywitaj(); else schowajDymek();
  }

  // --- Probna gra: ta sama gra w ramce, a plansza w jej adresie ---
  let startuje = false;
  async function graj() {
    if (startuje || gra) return;
    zapisz();
    problemy = Robbo.edytor.problemy(stan.projekt.poziom);
    const zle = problemy.filter((p) => p.blad && !p.kod.endsWith('odciete') && p.kod !== 'statek-odciety'); // bez dojscia tez mozna sprobowac
    if (zle.length) { okno(T('najpierw-popraw'), zle.map((p) => el('p.uwagaZnak', {}, opisProblemu(p)))); return; }
    sluchaj(false);
    schowajDymek();
    Robbo.edytor.przerwijSzukanie();
    const { projekt } = stan;
    startuje = true;
    const kod = await wymiana.kod({ ...projekt.kampania, poziomy: [projekt.poziom] }).finally(() => { startuje = false; });
    const parametry = `?proba&poziom=1&numer=${projekt.nr + 1}${new URLSearchParams(location.search).has('telefon') ? '&telefon' : ''}`;
    const ramka = el('iframe', { src: `index.html${parametry}#k=${kod}`, title: T('graj'), allow: 'autoplay; fullscreen; gamepad' });
    document.activeElement?.blur(); // Enter w trakcie wczytywania nie naciska juz przycisku Graj
    ramka.onload = () => ramka.contentWindow.focus();
    const pasek = pasekTytulu(document.getElementById('okno').dataset.plansza, maks(), krzyzyk(koniecGry));
    pasek.inert = true; // podwojne stukniecie w Graj trafialoby od razu w te przyciski
    setTimeout(() => { pasek.inert = false; }, 600);
    gra = { ramka, okno: el('section.okno95.gra', {}, pasek, ramka) };
    document.body.append(gra.okno);
  }
  function koniecGry() {
    gra?.okno.remove();
    gra = null;
    e.miejsce.focus({ preventScroll: true });
    podpisy.sprawdzenie = null; // szukanie przejscia zostalo przerwane
    sprawdz();
  }
  addEventListener('message', (z) => {
    if (!gra || z.source !== gra.ramka.contentWindow || z.data?.robbo !== 'proba') return;
    koniecGry();
    if (z.data.przejdzona === undefined) return;
    const { projekt } = stan, { wpis: w } = projekt, juz = kampanie.przeszedl(w);
    w.przejscia = [...new Set([...w.przejscia, kampanie.odciskPoziomu(projekt.poziom)])].slice(-200);
    zapisane = ''; // sam znaczek tez trzeba zapisac
    zapisz();
    sprawdz();
    okno(T('przejdzona'), [el('p', {}, T('przejdzona-opis', dwie(projekt.nr + 1), z.data.sekundy)), !juz && kampanie.przeszedl(w) ? el('p', {}, T('znaczek')) : '']);
  });

  // --- Pliki, link i lista kampanii ---
  const doGry = async () => { if (await mozeZostawic()) Robbo.pelnyEkran.idzDo('index.html?scena=menu'); };
  // Numery plansz, ktorych jeszcze nie mozna wyslac ani uruchomic.
  function niegotowe() {
    const numery = [...new Set(Robbo.sprawdzPlansze(stan.projekt.kampania).map((b) => b.nr + 1))];
    if (numery.length) komunikat(T('najpierw-popraw'), T('zle-plansze', numery.join(', ')));
    return numery.length > 0;
  }
  async function grajKampanie() {
    if (niegotowe()) return;
    if (!pamiec.wlasne().some((w) => w.id === stan.projekt.wpis.id)) zapisane = ''; // nietknieta nowa kampania tez ma byc na liscie
    if (await mozeZostawic()) Robbo.pelnyEkran.idzDo('index.html?scena=wlasne');
  }
  function doPliku() { const { kampania } = stan.projekt; Robbo.zapiszPlik(wymiana.nazwaPliku(kampania), wymiana.plik(kampania)); }
  function zPliku() { Robbo.wybierzPlik(wczytajTekst); }
  async function wczytajTekst(tresc) {
    let kampania;
    try { kampania = wymiana.zPliku(tresc); } catch { komunikat(T('z-pliku').replace('...', ''), T('zly-plik')); return; }
    if (await mozeZostawic()) otworz(doEdycji(nowyWpis(kampania)), true);
  }
  addEventListener('dragover', (z) => { if (z.dataTransfer?.types.includes('Files')) z.preventDefault(); });
  addEventListener('drop', async (z) => { const plik = z.dataTransfer?.files[0]; if (!plik) return; z.preventDefault(); wczytajTekst(plik.size < 1e6 ? await plik.text() : ''); });

  async function udostepnij() {
    zapisz();
    if (niegotowe()) return;
    const { kampania } = stan.projekt, rekord = pamiec.rekordy(kampanie.szufladka(kampania))[0]?.punkty;
    const pole = el('input.wkl.link', { type: 'text', readOnly: true, onfocus: () => pole.select() }), odpowiedz = el('p', { 'aria-live': 'polite' }, '\u00a0');
    const zWynikiem = el('input', { type: 'checkbox', onchange: () => przelicz() });
    const przelicz = async () => { pole.value = await wymiana.link(kampania, zWynikiem.checked ? rekord : null); if (pole.value.length > 2000) odpowiedz.textContent = T('link-dlugi'); };
    await przelicz();
    const kopiuj = async () => { odpowiedz.textContent = T(await Robbo.skopiuj(pole.value) ? 'skopiowano' : 'nie-skopiowano'); };
    okno(T('udostepnij').replace('...', ''), [
      el('p', {}, T('link-opis')), pole, rekord ? el('label.zaznacz95', {}, zWynikiem, T('wyzwanie', rekord)) : '', odpowiedz,
      el('div.rzad', {}, guzik(T('kopiuj-link'), kopiuj), navigator.share ? guzik(T('wyslij-link'), () => navigator.share({ title: kampania.nazwa, url: pole.value }).catch(() => {})) : '', guzik(T('do-pliku'), doPliku)),
    ], []);
  }

  function wybierzSzablon(tytul) {
    return new Promise((gotowe) => {
      const klasyk = (nr) => { const p = kopia(Robbo.PLANSZE.poziomy[nr]); p.czas = p.czas.sredni; p.nazwa = ''; return p; };
      const tresc = (wez) => [
        el('p', {}, T('wybierz-szablon')),
        el('div.wybor', {}, ...SZABLONY.map(([nazwa, funkcja]) => guzik(T(nazwa), () => wez(funkcja())))),
        el('div.klasyki', {}, ...Robbo.PLANSZE.poziomy.map((p, i) => el('button.mini', { type: 'button', title: T('szablon-klasyk', i + 1), onclick: () => wez(klasyk(i)) }, podgladPoziomu(p, 3), `1997: ${i + 1}`))),
      ];
      okno(tytul, tresc, [[T('anuluj'), null]]).then(gotowe);
    });
  }
  async function nowa() {
    const poziom = await wybierzSzablon(T('nowa').replace('...', ''));
    if (poziom && await mozeZostawic()) otworz(nowyWpis(nowaKampania([poziom])), true);
  }
  async function zSzablonu() {
    const nowy = await wybierzSzablon(T('szablon').replace('...', ''));
    if (nowy) stan.projekt.zmien(() => { Object.assign(stan.projekt.poziom, { pomieszczenia: nowy.pomieszczenia, bomby: nowy.bomby }); stan.projekt.pokoj = 0; });
  }

  function otworzOkno() {
    zapisz();
    const lista = pamiec.wlasne();
    const pozycja = (zamknij) => (w) => el('div.kampania', {},
      el('button.g95', { type: 'button', onclick: async () => { zamknij(true); if (await mozeZostawic()) otworz(doEdycji(w), !w.moja); } }, el('b', {}, w.kampania.nazwa), el('span', {}, `${T('ile', w.kampania.poziomy.length)}${w.moja ? '' : ', ' + T('od-kogos', w.kampania.autor || '?')}`)),
      el('button.g95', { type: 'button', title: T('usun'), 'aria-label': `${T('usun')} ${w.kampania.nazwa}`, onclick: async () => {
        zamknij(null);
        if (await okno(T('usun'), el('p', {}, T('na-pewno-kampania', w.kampania.nazwa)), [[T('nie'), null], [T('tak'), true]])) {
          pamiec.zapiszWlasne(pamiec.wlasne().filter((x) => x.id !== w.id));
          if (w.id === stan.projekt.wpis.id) otworz(nowyWpis(nowaKampania()));
        }
        otworzOkno();
      } }, '×'));
    okno(T('moje-kampanie'), (zamknij) => [el('div.kampanie.wkl', {}, ...(lista.length ? lista.map(pozycja(zamknij)) : [el('p', {}, T('brak-kampanii'))])), el('div.rzad', {}, guzik(T('z-pliku'), () => { zamknij(null); zPliku(); }))], [[T('anuluj'), null]]);
  }

  function pomoc() { okno(T('jak-budowac'), [naDotyk() ? 'pomoc-1d' : 'pomoc-1', 'pomoc-2', 'pomoc-3', 'pomoc-4', ...(naDotyk() ? [] : ['pomoc-5'])].map((k) => el('p', {}, T(k)))); }
  function przestawJezyk() {
    zapisz();
    Robbo.edytor.zmienJezyk();
    podpisy = {};
    zbuduj();
    odswiez();
  }

  // --- Menu ---
  const MENU = {
    'm-plik': () => [[T('nowa'), nowa], [T('otworz'), otworzOkno], null, [T('z-pliku'), zPliku], [T('do-pliku'), doPliku], [T('udostepnij'), udostepnij], null, ...(Robbo.pelnyEkran.mozna ? [[T('pelny-ekran'), przelaczPelny, { zaznaczona: Robbo.pelnyEkran.jest }]] : []), [T('do-gry'), doGry]],
    'm-edycja': () => { const { projekt } = stan; return [
      [T('cofnij'), () => projekt.cofnij(), { skrot: 'Ctrl+Z', nieczynna: !projekt.historia.length }], [T('powtorz'), () => projekt.powtorz(), { skrot: 'Ctrl+Y', nieczynna: !projekt.dalsze.length }], null,
      [T('odbij'), () => projekt.zmien(() => projekt.odbij())], [T('wyczysc'), () => projekt.zmien(() => { projekt.poziom.pomieszczenia[projekt.pokoj] = Robbo.edytor.pustyPokoj(); })],
      null, [T('dodaj-pokoj'), () => projekt.dodajPokoj(), { nieczynna: projekt.poziom.pomieszczenia.length >= GRANICE.pomieszczen }], [T('usun-pokoj'), () => projekt.usunPokoj(), { nieczynna: projekt.poziom.pomieszczenia.length < 2 }],
    ]; },
    plansza: () => [[T('graj-plansze'), graj, { skrot: 'Ctrl+Enter' }], [T('sprawdz'), () => { pokazBoczne('ustawienia'); szukaj(30); }, { nieczynna: problemy.some((p) => p.blad) }], null, [T('wlasciwosci'), () => pokazBoczne('ustawienia')], [T('szablon'), zSzablonu]],
    kampania: () => { const { projekt } = stan, { length: ile } = projekt.kampania.poziomy; return [
      [T('graj-kampanie'), grajKampanie], [T('ust-kampanii'), ustawieniaKampanii], [T('lista-plansz'), () => pokazBoczne('lista')], null,
      [T('dodaj-plansze'), nowaPlansza], [T('powiel-plansze'), () => projekt.powielPoziom()], [T('usun-plansze'), usunPlansze, { nieczynna: ile < 2 }],
      [T('wczesniej'), () => projekt.przesunPoziom(projekt.nr, projekt.nr - 1), { nieczynna: projekt.nr === 0 }], [T('pozniej'), () => projekt.przesunPoziom(projekt.nr, projekt.nr + 1), { nieczynna: projekt.nr === ile - 1 }],
    ]; },
    'm-pomoc': () => [[T('jak-budowac'), pomoc], [T('as-zapytaj'), zapytaj], [T('asystent'), przelaczAsystenta, { zaznaczona: ustawienia.asystent !== false }], [T('jezyk'), przestawJezyk]],
  };
  // Na telefonie w poziomie nie ma paska menu, wiec przycisk Menu otwiera spis dzialow.
  const calyMenu = () => Object.entries(MENU).map(([nazwa, pozycje]) => [T(nazwa) + ' ▸', () => rozwin(document.querySelector('.g-menu'), pozycje())]);

  // --- Klawiatura ---
  const STRZALKI = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  addEventListener('keydown', (z) => {
    if (gra || document.querySelector('.zaslona') || z.target.closest('input, select')) return;
    const { projekt } = stan, k = z.key.toLowerCase(), ctrl = z.ctrlKey || z.metaKey;
    const zrob = (funkcja) => { z.preventDefault(); funkcja(); };
    if (ctrl && k === 'z') zrob(() => (z.shiftKey ? projekt.powtorz() : projekt.cofnij()));
    else if (ctrl && k === 'y') zrob(() => projekt.powtorz());
    else if (ctrl && k === 'enter') zrob(graj);
    else if (ctrl && k === 's') zrob(zapisz);
    else if (ctrl || z.altKey) return;
    else if (STRZALKI[z.key] && z.target.closest('#miejsce, body') && !z.target.closest('button')) zrob(() => { if (!stan.kursor) wybierzNarzedzie('kursor'); deska.przesunKursor(...STRZALKI[z.key]); });
    else if ((z.key === ' ' || k === 'enter') && stan.kursor && !z.target.closest('button')) zrob(() => deska.postawKursorem());
    else if (z.key === 'Delete' || z.key === 'Backspace') zrob(() => { if (deska.zaznaczenie) projekt.zmien(() => projekt.wyczysc(deska.zaznaczenie)); else if (stan.kursor) deska.postawKursorem(true); });
    else if (z.key === 'Escape') zrob(() => { deska.odznacz(); schowajDymek(); if (stan.kursor) wybierzNarzedzie('kursor'); });
    else { const n = NARZEDZIA.find(([, klawisz]) => klawisz === k); if (n) zrob(() => wybierzNarzedzie(n[0])); }
  });

  document.documentElement.lang = ustawienia.jezyk || 'en';
  const pierwszy = wpisNaStart();
  stan.projekt = new Projekt(pierwszy, odswiez);
  wybierzUklad();
  zbuduj();
  otworz(pierwszy);
  if (ustawienia.asystent !== false && !ustawienia.asystentZnany) setTimeout(() => { if (!zajete()) przywitaj(); }, POWITANIE_MS); // tylko raz
  Object.assign(Robbo.edytor, { stan, zapisz, get deska() { return deska; } }); // do prob
})();
