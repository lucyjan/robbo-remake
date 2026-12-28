# Jak dziś uruchomić wersję z 1997 roku

*[English version below](#how-to-run-the-1997-version-today)*

![Gra w DOSBoxie](ekran-gra.png)

Gra powstała na DOS, więc na dzisiejszym komputerze potrzebuje emulatora. Są tu tylko źródła, dlatego najpierw trzeba je skompilować. Całość zajmuje kilka minut.

## Co jest potrzebne

- [DOSBox](https://www.dosbox.com/). Sprawdzone na wersji 0.74.
- Własna kopia Turbo Pascala 7.0. To program Borlanda, więc nie ma go w tym repozytorium.
- Pliki `ROBBO.PAS`, `EDYTOR.PAS` i `ROBBO.LEV` z tego folderu.

## 1. Ułóż foldery

Załóż folder, na przykład `C:\DOS`, i ułóż w nim pliki tak:

```
C:\DOS
├── TP
│   ├── BIN      TPC.EXE, TURBO.TPL
│   ├── UNITS    GRAPH.TPU
│   └── BGI      EGAVGA.BGI i czcionki *.CHR
└── ROBBO
    ├── ROBBO.PAS
    ├── EDYTOR.PAS
    └── ROBBO.LEV
```

Folder `TP` musi się tak nazywać i leżeć na tym samym dysku co gra, bo gra szuka grafiki i czcionek w `\TP\BGI`.

## 2. Skompiluj

Uruchom DOSBoxa i wpisz:

```
mount c C:\DOS
c:
cd \ROBBO
cycles fixed 20000
\TP\BIN\TPC.EXE -B -U\TP\UNITS ROBBO.PAS
\TP\BIN\TPC.EXE -B -U\TP\UNITS EDYTOR.PAS
```

Powstaną `ROBBO.EXE` i `EDYTOR.EXE`. Wystarczy to zrobić raz.

## 3. Graj

```
ROBBO.EXE
```

Następnym razem wystarczą `mount`, `c:`, `cd \ROBBO`, `cycles fixed 20000` i `ROBBO.EXE`.

| Klawisz | |
| --- | --- |
| Strzałki | ruch i wybór w menu |
| Enter, potem strzałka | podłożenie bomby |
| S | dźwięk |
| Esc | przerwanie gry |
| Alt+Enter | pełny ekran (DOSBox) |

## Gdy coś nie działa

- **„Brak config.cfg”, „Brak hiscores.dat”, „Brak robbo.sav”** przy pierwszym uruchomieniu to nie błąd. Gra jeszcze nie ma tych plików i rusza dalej.
- **„Runtime error 200”** oznacza za szybki procesor. To znany kłopot programów z Turbo Pascala 7. Wpisz `cycles fixed 20000` i spróbuj ponownie.
- **Gra jest za szybka albo za wolna:** Ctrl+F11 zwalnia DOSBoxa, Ctrl+F12 przyspiesza.
- **Nie ma grafiki albo liter:** sprawdź, czy w `C:\DOS\TP\BGI` są `EGAVGA.BGI` i pliki `*.CHR`.

## Edytor plansz

![Edytor plansz](ekran-edytor.png)

```
EDYTOR.EXE
```

Wybierz „Otworz” i `ROBBO.LEV` albo „Nowy” i nazwę z końcówką, na przykład `MOJE.LEV`. Znaki poszczególnych pól wypisane są na ekranie w legendzie. Esc kończy, a program pyta wtedy, czy zapisać zmiany.

**Gra sama nie wczyta zmienionych plansz**, bo jej własne są wpisane na stałe w `ROBBO.PAS`. Żeby grać na planszach z pliku:

1. W wierszu 1796 w `ROBBO.PAS` usuń `(*` z początku.
2. W wierszu 1805 usuń `*)` z końca.
3. Skompiluj grę ponownie.

Gra wczytuje wtedy `ROBBO.LEV`. Inny plik wybiera się w grze w menu Options.

---

# How to run the 1997 version today

The game was made for DOS, so a modern computer needs an emulator. Only the source code is here, so you have to compile it first. It takes a few minutes.

## What you need

- [DOSBox](https://www.dosbox.com/). Tested with version 0.74.
- Your own copy of Turbo Pascal 7.0. It belongs to Borland, so it is not in this repository.
- `ROBBO.PAS`, `EDYTOR.PAS` and `ROBBO.LEV` from this folder.

## 1. Arrange the folders

Create a folder, for example `C:\DOS`, and lay it out like this:

```
C:\DOS
├── TP
│   ├── BIN      TPC.EXE, TURBO.TPL
│   ├── UNITS    GRAPH.TPU
│   └── BGI      EGAVGA.BGI and the *.CHR fonts
└── ROBBO
    ├── ROBBO.PAS
    ├── EDYTOR.PAS
    └── ROBBO.LEV
```

The `TP` folder must have this name and sit on the same drive as the game, because the game looks for its graphics driver and fonts in `\TP\BGI`.

## 2. Compile

Start DOSBox and type:

```
mount c C:\DOS
c:
cd \ROBBO
cycles fixed 20000
\TP\BIN\TPC.EXE -B -U\TP\UNITS ROBBO.PAS
\TP\BIN\TPC.EXE -B -U\TP\UNITS EDYTOR.PAS
```

This creates `ROBBO.EXE` and `EDYTOR.EXE`. You only need to do it once.

## 3. Play

```
ROBBO.EXE
```

Next time, `mount`, `c:`, `cd \ROBBO`, `cycles fixed 20000` and `ROBBO.EXE` are enough.

| Key | |
| --- | --- |
| Arrows | move, choose in the menu |
| Enter, then an arrow | place a bomb |
| S | sound |
| Esc | stop the game |
| Alt+Enter | full screen (DOSBox) |

## If something goes wrong

- **"Brak config.cfg", "Brak hiscores.dat", "Brak robbo.sav"** on the first run ("brak" means "missing") are not errors. The game does not have these files yet and carries on.
- **"Runtime error 200"** means the processor is too fast, a known problem of Turbo Pascal 7 programs. Type `cycles fixed 20000` and try again.
- **The game is too fast or too slow:** Ctrl+F11 slows DOSBox down, Ctrl+F12 speeds it up.
- **No graphics or no text:** check that `C:\DOS\TP\BGI` holds `EGAVGA.BGI` and the `*.CHR` files.

## The level editor

```
EDYTOR.EXE
```

Choose "Otworz" (open) and `ROBBO.LEV`, or "Nowy" (new) and a name with its extension, for example `MY.LEV`. The legend on the screen, in Polish, lists the character for each kind of tile. Esc quits, and the program then asks whether to save: T for yes, N for no.

**The game does not load edited levels by itself**, because its own levels are hard-coded in `ROBBO.PAS`. To play levels from a file:

1. In line 1796 of `ROBBO.PAS`, delete the `(*` at the start.
2. In line 1805, delete the `*)` at the end.
3. Compile the game again.

The game then loads `ROBBO.LEV`. You can pick another file in the game's Options menu.
