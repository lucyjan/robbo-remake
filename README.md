# The New World of Robbo: 30th Anniversary Remake

## ▶ [Zagraj w przeglądarce / Play in your browser](https://lucyjan.github.io/robbo-remake/)

[![Ekran tytułowy](zrzuty/tytul.png)](https://lucyjan.github.io/robbo-remake/)

Wersja / Version **2.2.0** · [Historia zmian / Changelog](CHANGELOG.md)

Remake gry logicznej z 1997 roku, napisanej pierwotnie w Turbo Pascalu. Działa w przeglądarce, bez instalowania.
Zbierz wszystkie śrubki, uważaj na bomby i zdąż do statku, zanim skończy się czas.

*A browser remake of a 1997 Turbo Pascal puzzle game. Collect all the screws, mind the bombs and board the ship before time runs out.*

![Poziom 3](zrzuty/poziom3.png)

Tryb IMMERSIVE (klawisz I): gra na monitorze z epoki, z komputerem 486 na biurku. Warto w nim poklikać.

*Immersive mode (press I): the game on a period monitor, with a 486 on the desk. Try clicking around.*

![Tryb IMMERSIVE / Immersive mode](zrzuty/immersive.png)

## Sterowanie / Controls

| Klawisz / Key | |
|---|---|
| Strzałki lub WASD / Arrows or WASD | ruch / move |
| Enter lub spacja, potem strzałka / Enter or Space, then an arrow | podłożenie bomby / place a bomb |
| Backspace lub Z / Backspace or Z | cofnięcie ruchu za kilka punktów, przytrzymane cofa dalej / undo a move for a few points, hold to keep undoing |
| Esc lub P / Esc or P | pauza / pause |
| M | muzyka / music |
| F | pełny ekran / full screen |
| C | linie starego monitora / CRT lines |
| G | karta graficzna: VGA, EGA, CGA, Hercules / graphics card |
| I | komputer retro wokół gry / immersive mode, a retro PC around the game |

Na telefonie i tablecie: przesuń palcem po planszy (jedno pole) albo przytrzymaj (marsz). Na ekranie jest też krzyżak oraz przyciski bomby, cofania ruchu (<<), pauzy, pełnego ekranu, muzyki, linii CRT i trybu IMMERSIVE. Na iPhonie pełny ekran działa po dodaniu gry do ekranu początkowego (Udostępnij, potem Do ekranu początkowego).

*On phones and tablets: swipe on the board to move one tile, hold to keep walking. There is also an on-screen pad with buttons for bomb, undo (<<), pause, full screen, music, CRT lines and immersive mode. On an iPhone, add the game to the Home Screen to play it full screen.*

## Poziomy trudności / Difficulty

| | EASY | MEDIUM | HARD |
|---|---|---|---|
| Życia / Lives | 5 | 3 | 2 |
| Czas / Time | o połowę dłuższy / 50% longer | jak w 1997 / as in 1997 | jak w 1997 / as in 1997 |
| Cofnięcie ruchu / Undo | 5 pkt | 10 pkt | 25 pkt |

Tabela dotyczy kampanii CLASSIC. W 30TH ANNIVERSARY żyć jest o jedno więcej, a plansze graczy mają własne ustawienia. Limit czasu można wyłączyć w OPTIONS.
Po GAME OVER można zacząć od tej samej planszy z zerem punktów.

*The table is for the CLASSIC campaign. 30TH ANNIVERSARY gives one more life, and custom levels have their own settings. The time limit can be turned off in OPTIONS. After GAME OVER you can continue from the same level with zero points.*

## Kampanie / Campaigns

![Wybór kampanii / Choose campaign](zrzuty/kampanie.png)

- **CLASSIC (01-08)**: plansze z 1997 roku / *the original levels from 1997*
- **30TH ANNIVERSARY (09-16)**: osiem nowych plansz, na które świat czekał 30 lat, tylko o tym nie wiedział. Śrubki w zestawie, statek do odbioru na miejscu! / *eight new levels the world has been waiting 30 years for, it just did not know. Screws included, spaceship pick-up only!*
- **CUSTOM LEVELS**: plansze od graczy / *levels made by players*

Każda kampania ma własny zapis gry i własną tabelę rekordów. / *Every campaign keeps its own save and high scores.*

## Edytor plansz / Level editor

### ▶ [Zbuduj własne plansze / Build your own levels](https://lucyjan.github.io/robbo-remake/edytor.html)

[![Edytor plansz / Level editor](zrzuty/edytor.png)](https://lucyjan.github.io/robbo-remake/edytor.html)

Jest też w menu gry: LEVEL EDITOR. Działa na komputerze i na telefonie. Gotową kampanię wysyła się jednym linkiem, w którym są wszystkie plansze, albo plikiem. Nic nie trafia na żaden serwer. Edytor jest po angielsku, a na polski przełącza go menu Help, Po polsku.

*Also in the game menu: LEVEL EDITOR. Works on computers and phones. A finished campaign travels in a single link that holds all the levels, or in a file. Nothing is uploaded to any server.*

## Pomoc / Help

Każdy ma *PRAWO* do pomocy. Nawet wtedy, gdy wydaje się, że to już *KONIEC*. Kto zamiast grać woli czytać kod, sam albo z AI, może dostać dyplom Oficjalnego Psuja Dobrej Zabawy. Robot prosi, żeby najpierw zapytać, czy na pewno go chce.

*Everyone has the RIGHT to some help, even when there seems to be nothing LEFT. Those who would rather read the code than play, alone or with an AI, may earn the title of Official Spoiler of Fun, with a certificate. The robot asks that you check first whether they really want it.*

## Dla ciekawych kodu

Czysty HTML i JavaScript, bez bibliotek i bez budowania. Grafika, muzyka i dźwięki powstają w kodzie.

- `index.html`: gra, można ją otworzyć dwuklikiem
- `edytor.html`: edytor plansz, też działa po dwukliku
- `dane/`: plansze
- `kod/`: zasady, grafika, dźwięki, silnik i sceny
- [`index.html?debug=view`](https://lucyjan.github.io/robbo-remake/index.html?debug=view) i [`edytor.html?debug=view`](https://lucyjan.github.io/robbo-remake/edytor.html?debug=view): podgląd gry i edytora na dowolnym ekranie, od telefonu po szeroki monitor
- `testy/`: testy zasad gry
- [`oryginal-1997/`](oryginal-1997/): kod źródłowy oryginału w Turbo Pascalu / *the original Turbo Pascal source code*
- `narzedzia/`, `serwer.ps1`: pomoce do pracy nad grą

## O nazwie

To darmowa gra fanowska. Inspiracją było Robbo Janusza Pelca, wydane na Atari przez L.K. Avalon. Projekt nie jest z nimi związany.

*A free fan game inspired by Robbo by Janusz Pelc, published by L.K. Avalon for Atari. Not affiliated with them.*
