// Podglad na zywo: po zapisaniu dowolnego pliku gry strona laduje sie od nowa w tym samym fragmencie.
// Dziala tylko z lokalnym serwerem (serwer.ps1). W opublikowanej grze nic nie robi.
(function () {
  'use strict';
  if (location.hostname !== 'localhost') return;
  let znana = null;
  setInterval(async () => {
    try {
      const odpowiedz = await fetch('/_zmiany');
      if (!odpowiedz.ok) return;
      const teraz = await odpowiedz.text();
      if (znana && znana !== teraz) location.reload();
      znana = teraz;
    } catch { /* serwer wylaczony: gra dziala dalej */ }
  }, 1000);
})();
