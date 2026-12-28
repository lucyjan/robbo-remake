// Lista wyboru uzywana w menu, opcjach i pauzie. Zamiast strzalek z oryginalu pilnuja jej dwa roboty.
(function () {
  'use strict';
  const Robbo = (window.Robbo = window.Robbo || {});
  const { ekran, dzwiek, PALETA, zakres, miedzy, krzywe } = Robbo;

  class Lista {
    // pozycje: [{nazwa, wartosc?: () => tekst, wybierz?: () => {}, zmien?: (kierunek) => {}}]
    constructor(pozycje, { y, odstep = 18, wybrana = 0 }) {
      Object.assign(this, { pozycje, y, odstep, wybrana, t: 0 });
    }

    krok(dt) { this.t += dt; }

    klawisz(k) {
      const p = this.pozycje[this.wybrana], ile = this.pozycje.length;
      if (k === 'gora' || k === 'dol') {
        this.wybrana = (this.wybrana + (k === 'dol' ? 1 : ile - 1)) % ile;
        dzwiek.graj('wybor');
      } else if (p.zmien && ['lewo', 'prawo', 'akcja'].includes(k)) {
        p.zmien(k === 'lewo' ? -1 : 1);
        dzwiek.graj('zatwierdz');
      } else if (k === 'akcja') {
        dzwiek.graj('zatwierdz');
        p.wybierz();
      }
    }

    dotknij(x, y) {
      const i = Math.round((y - this.y - 4) / this.odstep);
      if (!this.pozycje[i]) return false; // nic sie nie stalo
      this.wybrana = i;
      // Wartosci: lewa polowa ekranu zmniejsza, prawa zwieksza.
      this.klawisz(this.pozycje[i].zmien && x < ekran.W / 2 ? 'lewo' : 'akcja');
    }

    // Miejsce robota przy wybranej pozycji. strona: -1 lewy, 1 prawy
    robot(strona) {
      const pol = ekran.szerokosc(this.napis(this.pozycje[this.wybrana])) / 2 + 14 + Math.round(Math.sin(this.t / 130) * 2);
      return { x: ekran.W / 2 + strona * pol - 8, y: this.y + this.wybrana * this.odstep - 5 };
    }
    napis(p) { return p.wartosc ? `${p.nazwa}: ${p.wartosc()}` : p.nazwa; }

    rysuj() {
      this.pozycje.forEach((p, i) => {
        const pojaw = krzywe.wyhamuj(zakres((this.t - i * 90) / 300));
        if (pojaw <= 0) return;
        const napis = this.napis(p);
        const y = this.y + i * this.odstep, tu = i === this.wybrana;
        const x = miedzy(ekran.W + 80, ekran.W / 2, pojaw);
        ekran.tekstSrodek(napis, y, tu ? PALETA.c : PALETA.G, 1, x);
        if (tu && pojaw === 1) {
          const kl = Math.floor(this.t / 120) % 2;
          for (const [strona, kafel] of [[-1, 'robot-prawo'], [1, 'robot-lewo']]) {
            if (strona === this.nieobecny) continue; // porwany albo zajety mysleniem (zob. porwanie.js)
            const r = this.robot(strona);
            ekran.kafel(kafel + kl, r.x, r.y);
          }
        }
      });
    }
  }

  Robbo.Lista = Lista;
})();
