// Oddawanie linku i pliku reszcie systemu, wspolne dla gry i edytora. Wszystko musi sie dziac prosto po nacisnieciu (zob. zaZgoda w petla.js).
(function () {
  'use strict';
  const Robbo = (window.Robbo = window.Robbo || {});
  const naDotyk = () => matchMedia('(pointer: coarse)').matches;

  async function skopiuj(tekst) {
    try { await navigator.clipboard.writeText(tekst); return true; } catch { /* np. strona otwarta z dysku */ }
    const pole = document.createElement('textarea');
    pole.value = tekst;
    pole.style.cssText = 'position: fixed; opacity: 0';
    document.body.append(pole);
    pole.select();
    let udane = false;
    try { udane = document.execCommand('copy'); } catch { /* przegladarka nie pozwala */ }
    pole.remove();
    return udane;
  }

  // Na telefonie systemowe "Udostepnij", a gdzie indziej schowek. Zwraca, czy sie udalo.
  Robbo.udostepnijLink = async (link, nazwa) => {
    if (naDotyk() && navigator.share) {
      try { await navigator.share({ title: nazwa, text: `Robbo: ${nazwa}`, url: link }); return true; } catch (b) { if (b.name === 'AbortError') return true; }
    }
    return skopiuj(link);
  };
  Robbo.skopiuj = skopiuj;

  Robbo.zapiszPlik = (nazwa, tresc) => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([tresc], { type: 'application/json' }));
    a.download = nazwa;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  };

  // Pyta o plik i oddaje jego tresc.
  Robbo.wybierzPlik = (funkcja) => {
    const pole = document.createElement('input');
    pole.type = 'file';
    pole.accept = '.json,application/json';
    pole.hidden = true;
    pole.onchange = async () => {
      const [plik] = pole.files;
      pole.remove();
      if (plik) funkcja(plik.size < 1e6 ? await plik.text() : '');
    };
    document.querySelector('.wybor-pliku')?.remove(); // poprzedni, z ktorego ktos zrezygnowal
    pole.className = 'wybor-pliku';
    document.body.append(pole); // iPhone gubi wybor, gdy pola nie ma na stronie
    pole.click();
  };
})();
