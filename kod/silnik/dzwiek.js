// Odtwarzanie efektow i zapetlonej muzyki przez Web Audio.
(function () {
  'use strict';
  const Robbo = (window.Robbo = window.Robbo || {});
  const { ustawienia, synteza } = Robbo;

  let kontekst = null, wyjscieMuzyki, wyjscieEfektow;
  let zadany = null;    // utwor, ktory powinien grac
  let grany = null;     // {nazwa, zrodlo}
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
      setTimeout(grajZadany);
    }
    if (kontekst.state === 'suspended') kontekst.resume();
  }

  function bufor(zrodlo, nazwa) {
    if (!bufory.has(nazwa)) {
      const probki = zrodlo[nazwa]();
      const b = kontekst.createBuffer(1, probki.length, synteza.HZ);
      b.copyToChannel(probki, 0);
      bufory.set(nazwa, b);
    }
    return bufory.get(nazwa);
  }

  function ustawGlosnosc() {
    if (!kontekst) return;
    wyjscieMuzyki.gain.cancelScheduledValues(0);
    wyjscieMuzyki.gain.value = glosMuzyki();
    wyjscieEfektow.gain.value = glosEfektow();
  }

  function grajZadany() {
    if (!kontekst || grany?.nazwa === zadany) return;
    grany?.zrodlo.stop();
    grany = null;
    if (!zadany) return;
    const zrodlo = kontekst.createBufferSource();
    zrodlo.buffer = bufor(Robbo.UTWORY, zadany);
    zrodlo.loop = true;
    zrodlo.connect(wyjscieMuzyki);
    zrodlo.start();
    grany = { nazwa: zadany, zrodlo };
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
    muzyka(nazwa) { zadany = nazwa; grajZadany(); },
    przyciszNaChwile() {
      if (!kontekst) return;
      const t = kontekst.currentTime, g = wyjscieMuzyki.gain;
      g.cancelScheduledValues(t);
      g.setValueAtTime(glosMuzyki() * 0.2, t);
      g.linearRampToValueAtTime(glosMuzyki(), t + 1.2);
    },
    stan: () => ({ kontekst: kontekst?.state ?? 'brak', gra: grany?.nazwa ?? null, bufory: [...bufory.keys()] }),
  };
})();
