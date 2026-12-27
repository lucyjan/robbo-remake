// Odtwarzanie efektow i zapetlonej muzyki przez Web Audio.
(function () {
  'use strict';
  const Robbo = (window.Robbo = window.Robbo || {});
  const { ustawienia, synteza } = Robbo;

  let kontekst = null, wyjscieMuzyki, wyjscieEfektow;
  let sceny = null;     // utwor, ktory wybrala scena
  let zamiast = null;   // utwor, ktory go chwilowo zastepuje ('cisza': zaden)
  let zadany = null;    // ten z nich, ktory powinien teraz grac
  let grany = null;     // {nazwa, szybkosc, zrodlo, od}
  let szybkosc = 1;     // muzyki, przy tej samej wysokosci nut
  const bufory = new Map();
  // Przy tym samym ustawieniu co efekty muzyka ma byc spokojnym tlem, a zapas glosnosci jest dopiero blisko 10.
  const glosMuzyki = () => (ustawienia.muzyka / 10) ** 2 * 0.36;
  const glosEfektow = () => (ustawienia.efekty / 10) * 0.85;

  // Przegladarka pozwala na dzwiek dopiero po pierwszym klawiszu albo kliknieciu.
  function odblokuj() {
    if (!kontekst) {
      kontekst = new AudioContext();
      wyjscieMuzyki = kontekst.createGain();
      wyjscieEfektow = kontekst.createGain();
      wyjscieMuzyki.connect(kontekst.destination);
      wyjscieEfektow.connect(kontekst.destination);
      ustawGlosnosc();
      setTimeout(() => grajZadany());
    }
    if (kontekst.state === 'suspended') kontekst.resume();
  }

  function bufor(zrodlo, nazwa, tempo = 1) {
    const klucz = `${zrodlo === Robbo.UTWORY ? 'utwor' : 'efekt'} ${nazwa} x${tempo}`; // utwor i efekt moga miec te sama nazwe
    if (!bufory.has(klucz)) {
      const probki = zrodlo[nazwa](tempo);
      const b = kontekst.createBuffer(1, probki.length, synteza.HZ);
      b.copyToChannel(probki, 0);
      bufory.set(klucz, b);
    }
    return bufory.get(klucz);
  }

  function ustawGlosnosc() {
    if (!kontekst) return;
    wyjscieMuzyki.gain.cancelScheduledValues(0);
    wyjscieMuzyki.gain.value = glosMuzyki();
    wyjscieEfektow.gain.value = glosEfektow();
  }

  // miejsce: od ktorej czesci utworu zaczac, 0-1.
  function grajZadany(miejsce = 0) {
    if (!kontekst || (grany?.nazwa === zadany && grany?.szybkosc === szybkosc)) return;
    grany?.zrodlo.stop();
    grany = null;
    if (!zadany) return;
    const zrodlo = kontekst.createBufferSource();
    zrodlo.buffer = bufor(Robbo.UTWORY, zadany, szybkosc);
    zrodlo.loop = true;
    zrodlo.connect(wyjscieMuzyki);
    const od = miejsce * zrodlo.buffer.duration;
    zrodlo.start(0, od);
    grany = { nazwa: zadany, szybkosc, zrodlo, od: kontekst.currentTime - od };
  }

  function wybierzUtwor() {
    zadany = zamiast === 'cisza' ? null : zamiast || sceny;
    grajZadany();
  }

  Robbo.dzwiek = {
    odblokuj, ustawGlosnosc,
    wstrzymaj(tak) {
      if (tak) kontekst?.suspend();
      else kontekst?.resume();
    },
    graj(nazwa) {
      if (!Robbo.EFEKTY[nazwa]) throw new Error('Nie ma dzwieku: ' + nazwa);
      if (!kontekst || !ustawienia.efekty) return;
      const zrodlo = kontekst.createBufferSource();
      zrodlo.buffer = bufor(Robbo.EFEKTY, nazwa);
      zrodlo.connect(wyjscieEfektow);
      zrodlo.start();
    },
    muzyka(nazwa) { sceny = nazwa; wybierzUtwor(); },
    zamiast(nazwa) { zamiast = nazwa; wybierzUtwor(); },
    // Zwalnia albo przyspiesza muzyke w biegu, od tego samego miejsca melodii.
    szybkoscMuzyki(v) {
      if (v === szybkosc) return;
      szybkosc = v;
      if (!grany) return;
      const { duration } = grany.zrodlo.buffer;
      grajZadany(((kontekst.currentTime - grany.od) % duration) / duration);
    },
    przyciszNaChwile() {
      if (!kontekst) return;
      const t = kontekst.currentTime, g = wyjscieMuzyki.gain;
      g.cancelScheduledValues(t);
      g.setValueAtTime(glosMuzyki() * 0.2, t);
      g.linearRampToValueAtTime(glosMuzyki(), t + 1.2);
    },
    slychacMuzyke: () => Boolean(grany && ustawienia.muzyka && kontekst.state === 'running'),
    stan: () => ({ kontekst: kontekst?.state ?? 'brak', gra: grany?.nazwa ?? null, bufory: [...bufory.keys()] }),
  };
})();
