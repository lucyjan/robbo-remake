// Napisy edytora po angielsku i po polsku. T('klucz', wartosci...) wstawia wartosci w miejsce {0}, {1}...
(function () {
  'use strict';
  const Robbo = (window.Robbo = window.Robbo || {});

  const TEKSTY = { // klucz: [po angielsku, po polsku]
    edytor: ['Level Editor', 'Edytor plansz'], plansza: ['Level', 'Plansza'], pokoj: ['Room', 'Pokój'], kampania: ['Campaign', 'Kampania'], menu: ['Menu', 'Menu'], graj: ['Play', 'Graj'],
    ok: ['OK', 'OK'], anuluj: ['Cancel', 'Anuluj'], zamknij: ['Close', 'Zamknij'], tak: ['Yes', 'Tak'], nie: ['No', 'Nie'],

    'm-plik': ['File', 'Plik'], 'm-edycja': ['Edit', 'Edycja'], 'm-pomoc': ['Help', 'Pomoc'],
    nowa: ['New campaign...', 'Nowa kampania...'], otworz: ['Open...', 'Otwórz...'], 'z-pliku': ['Load from file...', 'Wczytaj z pliku...'], 'do-pliku': ['Save to file', 'Zapisz do pliku'],
    udostepnij: ['Share...', 'Udostępnij...'], 'do-gry': ['Back to the game', 'Wróć do gry'], 'pelny-ekran': ['Full screen', 'Pełny ekran'], maksymalizuj: ['Maximize', 'Maksymalizuj'], przywroc: ['Restore', 'Przywróć'],
    cofnij: ['Undo', 'Cofnij'], powtorz: ['Redo', 'Powtórz'], odbij: ['Flip left to right', 'Odbij w poziomie'], wyczysc: ['Clear the room', 'Wyczyść pokój'],
    'graj-plansze': ['Play this level', 'Zagraj w tę planszę'], 'graj-kampanie': ['Play the whole campaign', 'Zagraj w całą kampanię'],
    sprawdz: ['Look for a solution', 'Poszukaj przejścia'], szablon: ['Start from a template...', 'Zacznij z szablonu...'],
    'dodaj-pokoj': ['Add a room', 'Dodaj pokój'], 'usun-pokoj': ['Delete this room', 'Usuń ten pokój'],
    wlasciwosci: ['Level settings', 'Ustawienia planszy'], 'lista-plansz': ['Levels', 'Plansze'],
    'dodaj-plansze': ['Add a level', 'Dodaj planszę'], 'powiel-plansze': ['Duplicate this level', 'Powiel tę planszę'], 'usun-plansze': ['Delete this level', 'Usuń tę planszę'], wczesniej: ['Move earlier', 'Przesuń wcześniej'], pozniej: ['Move later', 'Przesuń później'],
    'ust-kampanii': ['Campaign settings...', 'Ustawienia kampanii...'],
    'jak-budowac': ['How to build', 'Jak budować'], asystent: ['Robot assistant', 'Robot asystent'], jezyk: ['Po polsku', 'In English'],

    pedzel: ['Pencil', 'Pędzel'], gumka: ['Eraser', 'Gumka'], prostokat: ['Rectangle', 'Prostokąt'], wypelnij: ['Fill', 'Wypełnij'], zaznacz: ['Select and move', 'Zaznacz i przenieś'],
    lustro: ['Mirror: both halves at once', 'Lustro: obie połowy naraz'], lupa: ['Zoom', 'Powiększenie'], przesuwanie: ['To move the board, hold Space or the middle button and drag, or use the bars', 'Żeby przesunąć planszę, przeciągaj ją ze spacją albo środkowym przyciskiem lub użyj pasków'], 'przesuwanie-d': ['Move the board with two fingers or with the bars', 'Planszę przesuwa się dwoma palcami albo paskami'], kursor: ['Build with the robot', 'Buduj robotem'], postaw: ['Place', 'Postaw'],

    'k-mur': ['Wall: nothing gets through', 'Mur: nic przez niego nie przejdzie'], 'k-blok': ['Block: the robot can push it onto an empty tile', 'Blok: robot może go popchnąć na puste pole'],
    'k-krata': ['Grate: only a bomb can remove it', 'Krata: usunie ją tylko bomba'], 'k-sruba': ['Screw: all must be collected', 'Śrubka: trzeba zebrać wszystkie'], 'k-bomba': ['Bomb to pick up', 'Bomba do zabrania'],
    'k-zycie': ['Extra life', 'Dodatkowe życie'], 'k-punkty500': ['500 points', '500 punktów'], 'k-punkty1000': ['1000 points', '1000 punktów'], 'k-robot': ['Robot: this is where the level starts', 'Robot: tu zaczyna się plansza'],
    'k-statek': ['Ship: the way out', 'Statek: wyjście z planszy'], 'k-przejscie': ['Passage to another room, always in pairs', 'Przejście do innego pokoju, zawsze w parze'],
    'k-teleport1': ['Yellow teleport, a pair in the same room', 'Żółty teleport, para w tym samym pokoju'], 'k-teleport2': ['Blue teleport, a pair in the same room', 'Niebieski teleport, para w tym samym pokoju'], 'k-teleport3': ['Pink teleport, a pair in the same room', 'Różowy teleport, para w tym samym pokoju'],
    'k-klucz1': ['Key: opens every pink door', 'Klucz: otwiera wszystkie różowe drzwi'], 'k-drzwi1': ['Pink door', 'Różowe drzwi'], 'k-klucz2': ['Key: opens every yellow door', 'Klucz: otwiera wszystkie żółte drzwi'], 'k-drzwi2': ['Yellow door', 'Żółte drzwi'],
    'k-klucz3': ['Key: opens every red door', 'Klucz: otwiera wszystkie czerwone drzwi'], 'k-drzwi3': ['Red door', 'Czerwone drzwi'], 'k-klucz4': ['Key: opens every white door', 'Klucz: otwiera wszystkie białe drzwi'], 'k-drzwi4': ['White door', 'Białe drzwi'],
    'k-puste': ['Empty floor', 'Pusta podłoga'],
    'druga-para': ['Now place the other one', 'Teraz postaw drugi do pary'], 'koniec-par': ['All four pairs of passages are already used', 'Wszystkie cztery pary przejść są już użyte'],

    nazwa: ['Name', 'Nazwa'], autor: ['Author', 'Autor'], zycia: ['Lives', 'Życia'], muzyka: ['Music', 'Muzyka'], posluchaj: ['Listen', 'Posłuchaj'], cisza: ['Stop', 'Zatrzymaj'], mury: ['Walls', 'Mury'],
    limit: ['Time limit', 'Limit czasu'], sekundy: ['seconds', 'sekund'], 'bomby-start': ['Bombs to start with', 'Bomby na start'], premia: ['Bonus points', 'Punkty premii'], zaproponuj: ['Suggest', 'Zaproponuj'],

    sprawdzanie: ['Check', 'Sprawdzanie'], 'wszystko-gra': ['Everything looks good', 'Wszystko wygląda dobrze'], 'szukam': ['Looking for a solution...', 'Szukam przejścia...'],
    'jest-przejscie': ['Solution found: {0} moves', 'Znalezione przejście: {0} ruchów'], 'nie-ma-przejscia': ['This level cannot be finished', 'Tej planszy nie da się przejść'],
    'nie-wiem': ['No solution found yet. That does not mean there is none.', 'Przejścia na razie nie widzę. To nie znaczy, że go nie ma.'], zostaly: ['Show the screws it could not get', 'Pokaż śrubki, których nie udało się zebrać'],
    'szukanie-niemozliwe': ['Looking for solutions works only in the online version', 'Szukanie przejścia działa tylko na stronie w internecie'],
    'sam-przeszedles': ['You have finished this level', 'Ta plansza jest już przez Ciebie przejdzona'],

    'p-brak-pomieszczen': ['There are no rooms', 'Nie ma żadnego pokoju'], 'p-za-duzo-pomieszczen': ['Too many rooms', 'Za dużo pokoi'], 'p-zly-rozmiar': ['A room has a wrong size', 'Pokój ma zły rozmiar'], 'p-nieznany-znak': ['There is an unknown tile', 'Jest nieznany klocek'],
    'p-robot': ['The robot is missing', 'Brakuje robota'], 'p-statek': ['The ship is missing', 'Brakuje statku'], 'p-dwa-przejscia': ['A passage is there twice', 'To samo przejście jest dwa razy'], 'p-przejscie-bez-pary': ['A passage leads nowhere', 'Przejście prowadzi donikąd'],
    'p-teleport-bez-pary': ['A teleport has no pair in its room', 'Teleport nie ma pary w swoim pokoju'], 'p-czas': ['The time limit is missing', 'Brakuje limitu czasu'],
    'p-statek-odciety': ['There is no way to the ship', 'Do statku nie ma dojścia'], 'p-sruby-odciete': ['Some screws are out of reach ({0})', 'Nie ma dojścia do śrubek ({0})'], 'p-rzeczy-odciete': ['Some things are out of reach ({0})', 'Nie ma dojścia do niektórych rzeczy ({0})'],
    'p-brak-klucza': ['There is a door without a key', 'Są drzwi, do których nie ma klucza'], 'p-brak-bomb': ['There are grates but no bombs', 'Są kraty, ale nie ma bomb'], 'p-brak-srub': ['There are no screws to collect', 'Nie ma śrubek do zebrania'],

    'zostawic': ['This campaign is not saved and will be lost. Save it to a file first if you need it. Leave it anyway?', 'Ta kampania nie jest zapisana i przepadnie. Jeśli jest potrzebna, najpierw zapisz ją do pliku. Mimo to ją zostawić?'],
    'inna-karta': ['This campaign was changed in another tab. Your version is now saved as a separate campaign.', 'Ta kampania zmieniła się w innej karcie. Twoja wersja jest teraz zapisana jako osobna kampania.'],
    zapisano: ['Saved', 'Zapisano'], 'nie-zapisano': ['Not saved: the browser blocks memory. Save to a file.', 'Nie zapisano: przeglądarka blokuje pamięć. Zapisz do pliku.'], 'pole': ['tile {0}, {1}', 'pole {0}, {1}'],
    'najpierw-popraw': ['This level cannot be played yet', 'W tę planszę jeszcze nie da się zagrać'], 'zle-plansze': ['Some levels are not ready yet: {0}', 'Te plansze nie są jeszcze gotowe: {0}'],
    przejdzona: ['You made it!', 'Udało się!'], 'przejdzona-opis': ['Level {0} finished in {1} s.', 'Plansza {0} przejdzona w {1} s.'], 'znaczek': ['You have now finished every level yourself, so your campaign gets a little ship next to its name.', 'Masz już przejdzone wszystkie plansze, więc kampania dostaje mały statek przy nazwie.'],

    'link-opis': ['The whole campaign is inside this link:', 'Cała kampania jest w tym linku:'], 'kopiuj-link': ['Copy the link', 'Kopiuj link'], 'wyslij-link': ['Send...', 'Wyślij...'], skopiowano: ['Copied. Now paste it to a friend.', 'Skopiowane. Teraz wklej je znajomemu.'], 'nie-skopiowano': ['Copy the link by hand, please', 'Skopiuj link ręcznie'],
    wyzwanie: ['Add my best score as a challenge: {0}', 'Dołącz mój najlepszy wynik jako wyzwanie: {0}'],
    'link-dlugi': ['This link is long. If a messenger cuts it off, send the file.', 'Ten link jest długi. Gdyby komunikator go uciął, wyślij plik.'],
    'zly-plik': ['There are no good levels in this file', 'W tym pliku nie ma dobrych plansz'],
    'wybierz-szablon': ['What do you want to start from?', 'Od czego chcesz zacząć?'], 'szablon-pusty': ['An empty room', 'Pusta sala'], 'szablon-pokoje': ['Four rooms', 'Cztery pokoje'], 'szablon-labirynt': ['A maze, a new one every time', 'Labirynt, za każdym razem inny'], 'szablon-magazyn': ['A warehouse full of blocks', 'Magazyn pełen bloków'], 'szablon-klasyk': ['Level {0} from 1997', 'Plansza {0} z 1997 roku'],
    'moje-kampanie': ['Your campaigns', 'Twoje kampanie'], 'brak-kampanii': ['There is nothing here yet', 'Nic tu jeszcze nie ma'], 'od-kogos': ['from {0}, opens as a copy', 'od: {0}, otworzy się kopia'], ile: ['levels: {0}', 'plansze: {0}'], usun: ['Delete', 'Usuń'],
    'na-pewno-kampania': ['Delete the campaign {0}? This cannot be undone.', 'Usunąć kampanię {0}? Tego nie da się cofnąć.'],

    'as-pokaz': ['Show me', 'Pokaż'], 'as-dam-rade': ['I can manage', 'Dam radę'], 'as-wstep-labirynt': ['It looks like you are building a maze.', 'Wygląda na to, że budujesz labirynt.'], 'as-wstep-magazyn': ['It looks like you are building a warehouse.', 'Wygląda na to, że budujesz magazyn.'], 'as-wstep': ['It looks like you are building a level.', 'Wygląda na to, że budujesz planszę.'],
    'as-czesc': ['Hi! I am the robot assistant.', 'Cześć! Tu robot asystent.'], 'as-kliknij': ['I will speak up when something is wrong with your level. Click me whenever you want some advice.', 'Odezwę się, gdy na planszy coś będzie nie tak. Kliknij mnie, gdy przyda się rada.'],
    'as-w-menu': ['I will speak up when something is wrong with your level. For some advice choose Help, Ask the robot.', 'Odezwę się, gdy na planszy coś będzie nie tak. Po radę zajrzyj do menu Pomoc, Zapytaj robota.'],
    'as-zapytaj': ['Ask the robot', 'Zapytaj robota'], 'as-dobrze': ['Everything looks good. Here is a tip:', 'Wszystko wygląda dobrze. Mam radę:'], 'as-inna': ['Another tip', 'Inna rada'], 'as-dzieki': ['Thanks', 'Dzięki'],
    'as-r1': ['Start easy. In the first minute the player should learn something, not lose a life.', 'Zacznij łatwo. W pierwszej minucie gracz ma się czegoś nauczyć, a nie stracić życie.'],
    'as-r2': ['Put the ship where it can be seen, but not reached yet. It works every time.', 'Postaw statek tam, gdzie go widać, ale jeszcze nie da się dojść. To zawsze działa.'],
    'as-r3': ['Blocks can only be pushed. Leave some room behind them.', 'Bloki można tylko pchać. Zostaw za nimi trochę miejsca.'],
    'as-r4': ['Give one bomb more than needed. People make mistakes. Robots never do.', 'Daj o jedną bombę więcej, niż trzeba. Ludzie się mylą. Roboty nigdy.'],
    'as-r5': ['The mirror draws both halves at once. Good for castles, faces and lazy people.', 'Lustro rysuje obie połowy naraz. Dobre na zamki, twarze i dla leniwych.'],
    'as-r6': ['Play it yourself before you send it. If you get bored, your friends will too.', 'Przed wysłaniem zagraj w swoją planszę. Jeśli Cię nudzi, znajomych też znudzi.'],

    'pomoc-1': ['Pick a tile and draw on the board. The right mouse button erases.', 'Wybierz klocek i rysuj po planszy. Prawy przycisk myszy gumuje.'],
    'pomoc-1d': ['Pick a tile and draw with one finger. Hold still for a moment to aim, then lift. Two fingers zoom and move the board.', 'Wybierz klocek i rysuj jednym palcem. Przytrzymaj chwilę w miejscu, żeby wycelować, i puść. Dwa palce przybliżają i przesuwają planszę.'],
    'pomoc-2': ['A level needs one robot, one ship and some screws. The ship opens when all the screws are collected.', 'Plansza potrzebuje jednego robota, jednego statku i śrubek. Statek otwiera się po zebraniu wszystkich.'],
    'pomoc-3': ['Teleports work in pairs inside a room, passages lead to another room. After the first one, place the second.', 'Teleporty działają w parach w jednym pokoju, a przejścia prowadzą do innego. Po pierwszym postaw drugi.'],
    'pomoc-4': ['Press Play often. Everything is saved by itself on this device.', 'Często naciskaj Graj. Wszystko zapisuje się samo na tym urządzeniu.'],
    'pomoc-5': ['Keyboard: arrows move the robot cursor, Space places a tile, Delete erases, Ctrl+Z undoes, Ctrl+Enter plays.', 'Klawiatura: strzałki przesuwają robota, spacja stawia klocek, Delete gumuje, Ctrl+Z cofa, Ctrl+Enter uruchamia grę.'],

    'u-gra': ['Main theme', 'Główny motyw'], 'u-srubka': ['First screw', 'Pierwsza śrubka'], 'u-obchod': ['Morning round', 'Poranny obchód'], 'u-teleport': ['Teleport', 'Teleport'], 'u-magazyn': ['Block warehouse', 'Magazyn bloków'], 'u-neon': ['Neon corridor', 'Neonowy korytarz'],
    'u-sekundy': ['Fifteen seconds', 'Piętnaście sekund'], 'u-dom': ['Heading home', 'Kurs do domu'], 'u-zakret': ['Round the corner', 'Za zakrętem'], 'u-pokoje': ['Two rooms', 'Dwa pokoje'], 'u-klucz': ['The last key', 'Ostatni klucz'], 'u-lont': ['Short fuse', 'Krótki lont'],
    'u-labirynt': ['Labyrinth', 'Labirynt'], 'u-nocna': ['Night shift', 'Nocna zmiana'], 'u-szyb': ['Deep shaft', 'Głęboki szyb'], 'u-orbita': ['Orbit', 'Orbita'],
  };

  const JEZYKI = ['en', 'pl'];
  const jezyk = () => Math.max(0, JEZYKI.indexOf(Robbo.ustawienia.jezyk));
  function T(klucz, ...wartosci) {
    if (!TEKSTY[klucz]) throw new Error('Nie ma napisu: ' + klucz);
    return TEKSTY[klucz][jezyk()].replace(/\{(\d)\}/g, (_, i) => wartosci[i]);
  }
  function zmienJezyk() {
    Robbo.ustawienia.jezyk = JEZYKI[1 - jezyk()];
    Robbo.pamiec.zapiszUstawienia();
    document.documentElement.lang = JEZYKI[jezyk()];
  }

  Robbo.edytor = { ...Robbo.edytor, T, zmienJezyk };
})();
