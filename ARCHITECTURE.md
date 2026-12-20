# A vista — mapa projektu

Aplikacja działa bez etapu kompilacji. `index.html` zawiera interfejs, CSS, kolejne skrypty JavaScript, grafikę SVG i osadzony PDF. Moduły poniżej to obszary tego samego pliku. Zachowaj kolejność inicjalizacji skryptów i identyfikatory DOM używane przez kontrolki.

## Jak znaleźć właściwy fragment

Szukaj po nazwach funkcji. Przy powtarzających się nazwach, np. `render` i `reset`, sprawdź otaczający moduł. Przykład wyszukania odwołań bez wypisywania długich linii z danymi:

```sh
grep -nE 'generateExercise|generateHandDialogue|generateLeftHand' index.html | cut -c1-160
```

Osadzony dokument znajdziesz po `ensurePdfUrl`. Pomijaj wiersz z `data:application/pdf;base64,` przy analizie i nie przepisuj go przy edycji.

## Nawigacja i ustawienia

`switchTo(t)` przełącza widoki. Dla zakładki `notes` wywołuje `window.PoznajNuty.enter()` lub `leave()`. Przy zmianie kontrolek sprawdź też `commonSettings` i `window.syncChoices`.

| Obszar | Klucz localStorage | Odczyt i zapis |
| --- | --- | --- |
| Ruchome nuty | `avista-v2` | `pref`, `saved`, `save()` |
| Studio | `avista-studio-v1` | `storeKey`, `prefs`, `persist()` |
| Poznaj nuty | `avista.n1.v1` | `loadSettings()`, `normalizeSettings()`, `saveSettings()` |
| Labirynt | `avista.maze.v1` | `loadSettings()`, `normalizeSettings()`, `configure()` |

Zachowaj stare klucze i znaczenie pól. Dla nowych pól zapewnij wartości domyślne. Sprawdzaj odczyt wcześniejszych danych bez kasowania preferencji użytkownika.

## Generatory i przepływ danych

### Ruchome nuty

`prepare()` przygotowuje ćwiczenie. `extend()` uzupełnia strumień `notes` z użyciem generatora losowego `streamRandom`. Reguł długości szukaj w `rhythm()`. Położenie nut na ekranie wyznaczają `movingPositions()` i `draw()`, a symbole rysuje `drawNotes()`.

### Studio i dialog rąk

W module `Duet` zacznij od `preparePiece()` i `make()`. Ta ostatnia przekazuje wybory z interfejsu do `Studio.generateExercise()`. Sprawdź mapowanie poziomu na `grade`, tonacji na `keyId` oraz oddzielne pole metrum `pieceMeter`.

- **Akompaniament** (`handMode === 'accomp'`). Wewnętrzne `arrange()` tworzy prawą rękę przez `melody()`, stosuje `spelling()`, a następnie przekazuje `rhBars` i progresję do `generateLeftHand()`. Plan fraz (`phrasePlan()`) wyznacza kontur melodii i pozwala wracać do motywów w transpozycji. Dobór dźwięków ogranicza repetycje i zawracanie po tercji oraz równoważy otwarcia na stopniach II–VI.
- **Melodia w lewej** (`handMode: 'lh_melody'`). `generateBassMelody()` buduje najpierw melodię LH. W `generateRightAccompaniment()` funkcja `upperAttacksFit()` porównuje każdy atak RH z nutami LH brzmiącymi w jego przedziale czasu. `spelling()` uwzględnia zamianę ról. `assignExpression()` prowadzi łuki melodii w LH, a `setEnding()` umieszcza tam opcjonalną pauzę.
- **Tryby mixed i dialogue**. `generateExercise()` kieruje je do `generateHandDialogue()`. Funkcja korzysta również z generatora akompaniamentu. W `mixed` od klasy II `smoothVoice()` sprawdza dojście basu z przedostatniego taktu sekcji A do końcowej toniki. Dla pojedynczej nuty, dwudźwięku i trójdźwięku zachowuje tonikę w basie. Wyszukiwanie sekundy zwiększonej dla `#gapInfo` pamięta poprzednią nutę przez kreskę taktową między melodycznymi taktami LH. Pauza przerywa ciąg. Przy zmianie rozgałęzienia sprawdź wewnętrzne wywołanie `generateExercise()` i opcję `rawLegacy`.
- **Rytm i trudność**. Punkty wejścia to `GRADE_LEVELS`, `METERS`, `getRhRhythmTemplates()`, `rhythmAllowed()` i `rhythmPlan()`. Zachowaj zgodność długości obu partii z metrum, także w 6/8.
- **Ekspresja, znaki i palcowanie**. Po wygenerowaniu obu rąk ćwiczenie domykają `resolveMeasureAccidentals()`, `assignExpression()` (łuki, dynamika, widełki), `fingers()` oraz `setEnding()` (pauza na końcu melodii).

W `accomp` łuki mogą obejmować 3–4 takty. Palcowanie metodą programowania dynamicznego (`fingers()`) korzysta z `fingerShapes()`, które sprawdza stopnie w klasie I i rozpiętość dwudźwięków oraz dobiera lustrzane układy trójdźwięków dla obu rąk. `moveCost()` uwzględnia oddech między frazami i zmianę palca w obu rękach. Pierwszy przebieg ustala palcowanie, drugi preferuje zapamiętany układ przy powrocie motywu.

Siatka 2×2 odpowiada polu `#handMode`. `syncHandUi()` zmienia etykiety rytmu, faktury i trójdźwięków zgodnie z rolami RH/LH. Zmiana `#triad` przelicza palcowanie RH w `lh_melody`, a LH w pozostałych trybach. `paper()` dodaje do nagłówka ćwiczenia A4 dopisek „Melodia w lewej” w tym wariancie.

## Rytownictwo i audio

Partytura i odtwarzacz korzystają z danych tego samego ćwiczenia, w tym `rhBars`, `lhBars` i `meterInfo`. Gdy błąd dotyczy jednej nuty, porównaj jej dane z obrazem i dźwiękiem przed zmianą generatora.

- **Partytura SVG**. `renderGrandStaffSVG()` składa zapis obu pięciolinii. Rozstaw sprawdzaj w `measurePlan()`, grupowanie belek w `buildBeamGroups()`, znaki w `signLayout()`, a rysowanie w `renderMeasureEvents()`. Po zmianie geometrii sprawdź też wydruk i zmianę szerokości okna.
- **Czas**. Ruchome nuty używają ósemek, Studio szesnastek, a zegar uderzeń. Przeliczenia dla 6/8 znajdziesz w `movingBar`, `movingBeat`, `movingCount` i `Studio.METERS`.
- **Web Audio**. `unlockAudio()` korzysta z `sharedAudio.unlock()`. W trybie ruchomym sprawdź `schedule()`, `planClicks()` i `frame()`. W Studio `DuetPlayer` planuje dźwięki przez `schedulePianoNote()`. W module `sound.js` parametr `roleGain` dla `lh_melody` wynosi 1.0 dla LH i 0.74 dla RH. Szyny nadal odpowiadają fizycznym rękom, a `isLH === null` kieruje sygnał do `master`. `hidePlayback()` zatrzymuje oba tryby i usypia audio.

## Poznaj nuty

W wydaniu v22.0 `window.PoznajNuty.version === 'N2e'`. Selektor `#ntView` zapisuje pole `answerView` w `avista.n1.v1`. API udostępnia `answerViews` (domyślne `tiles` oraz `keyboard`). Pole pozostaje poza `gameplaySignature()`, więc przełączenie widoku zachowuje pytanie, `roundId` i `wrongNames`.

W widoku `keyboard` funkcja `nameToPitchClass()` mapuje odpowiedzi na klawisze jednej oktawy SVG (700×216). Przyciski i skróty 1–7 są uporządkowane według `pitchClass`. Element `.nt-kb-blocker` zasłania cały prostokąt nieaktywnego czarnego klawisza, także gdy sąsiedni biały klawisz ma fokus. Pseudoelement `::before` aktywnego czarnego klawisza obejmuje jego narożniki. Funkcja `reflectAnswers()` synchronizuje stany `.is-wrong` i `.is-correct` z opisem odpowiedzi w `aria-label`.

Selektor `#ntAcc` zapisuje pole `accidentals` w `avista.n1.v1` (`none`, `sharps`, `flats`, `both`). Starsze ustawienia domyślnie używają `none`. W `getSnapshot().current` pole `acc` określa znak (−1, 0, 1), `pitchClass` klasę wysokości (0–11), a `baseId` pozycję bez znaku.

`#ntStaff` używa `viewBox` z profilu `STAFF` (`0 0 472 304`, `centerY:162`) lub `STAFF_GRAND` (`0 0 472 512`, `centerY:264`). Tryb `grand` obejmuje 34 pozycje. `renderStaffMarkup()` korzysta z profilu `STAFF_GRAND` dla dwóch pięciolinii połączonych klamrą. Podpowiedź wskazuje właściwą pięciolinię. Zapis `avista.n1.v1` przechowuje wybór dla obu kluczy w `custom.grand`.

W `createEngine()` losowanie i blokada powtórzeń używają identyfikatora pozycji bazowej (`baseId`), więc w strefie wspólnej `treble:28` i `bass:28` to osobne zadania. Dla `grand` funkcja `drawBaseId()` używa dwóch worków przy równych liczbach pozycji w obu kluczach. Przy nierównych liczbach korzysta ze wspólnego worka `bag.mixed`, dynamicznego limitu serii `maxStreak` i zapewnia oba klucze w każdej rundzie o ustalonej długości.

Znaki dobiera `pickAccidental()`. Materiał określają `notesFor()` i `materialNotes()`, pytanie buduje `makeQuestion()`, a stan rundy zwraca `snapshot()`. Odpowiedzi i przejścia obsługują `onAnswerClick()`, `onNextClick()` oraz `showSummary()`.

### Dobrowolna dogrywka „Poćwicz trudne nuty” (N2d)

Rejestr błędów rozróżnia pełne `id` nuty, łącznie ze znakiem przygodnym. Po rundzie przycisk `#ntReviewBtn` uruchamia jedną serię 4–7 pytań dla maksymalnie pięciu najtrudniejszych pozycji. Plan uwzględnia kontrasty i ogranicza liczbę wystąpień jednej bazy (`baseId`) do `ceil(len/2)`, gdzie `len` to długość serii. Dogrywka zachowuje niezmienne `originalSummary`, nie zmienia zwykłego losowania ani zapisu `avista.n1.v1`.

Lista dla nauczyciela (`#ntReviewDetails`) jest domyślnie zwinięta, aby nie zdradzać odpowiedzi przed powtórką. Na niskich ekranach w poziomie `#ntPromptBadge` mieści oznaczenie dogrywki w wierszu pytania. Po rozpoczęciu dogrywki lub nowej rundy `scrollToGameIfNeeded()` przywraca widok gry, jeśli po przewinięciu podsumowania początek zadania pozostał ponad ekranem.

### Dźwięk rozpoznanej nuty (N2e)

Pole `midi` w `snapshot().current` określa wysokość wraz z oktawą i znakiem przygodnym. Przełącznik `#ntSound` zapisuje `sound` w `avista.n1.v1` (domyślnie `false`, również dla starszych zapisów). Pole pozostaje poza `gameplaySignature()`, więc zmiana zachowuje stan rundy i dogrywki.

Po włączeniu dźwięku poprawna odpowiedź odblokowuje `#ntReplay`. Odpowiedź i ponowny odsłuch wywołują w geście użytkownika `sharedAudio.ensureContext()` i `sharedAudio.schedulePianoNote(midi, t0, 0.9, 0.72, null)`, gdzie `t0` to bieżący czas kontekstu plus 20 ms. Sygnał trafia do `master` niezależnie od wyciszenia rąk. Tylko aktywny moduł wywołuje `sharedAudio.cancel()` przed kolejnym dźwiękiem, przy zmianie pytania lub rundy, na podsumowaniu, po wyłączeniu dźwięku i w `leave()`. Awaria audio nie blokuje ćwiczenia.

## Tonacje

Zakładka `#theory` obsługuje quiz znaków przykluczowych (`quiz()`), wizualizację kolejności znaków na klawiaturze (`piano()`) oraz pobieranie osadzonego kompendium PDF (`#bookPDF`, `ensurePdfUrl()`).

## Labirynt (v22.0 / S1b)

Piąta zakładka `#mazeTab` otwiera `#mazeApp` przez `switchTo('maze')`. Nagłówek z pięcioma zakładkami zajmuje dwa wiersze przy szerokości do 420 px włącznie oraz przy 550–635 px i wysokości do 520 px. Skrypt oznaczony komentarzem `maze-s1a.js` w `index.html` udostępnia `window.Labirynt.version === 'S1b'`. Wejście wywołuje `enter()`, a `leave()` zatrzymuje odsłuch i zamyka pełny ekran.

Przy pierwszym wejściu w trybie `full` blok `#mazeTransport` jest zwinięty poniżej 900 px szerokości i rozwinięty od 900 px. Tryb `step` otwiera go przy wejściu i przy zmianie trybu. Przycisk `#mazeTransportToggle` wywołuje `setTransport()` bez przerywania odsłuchu.

Przycisk `#mazeFsBtn` wywołuje `setFullscreen()`. Nakładka `#mazeApp.mz-fullscreen` ma wysokość `100dvh` (awaryjnie `100vh`), a `body.mz-fs-lock` blokuje przewijanie strony. Fullscreen API jest opcjonalne. Przycisk ✕ i klawisz Escape zamykają nakładkę. Dla 8 i 10 pięciolinii `.mz-viewport` pozwala przewijać długą planszę.

Funkcja `layout(lanes, range)` dobiera skok pięciolinii do zakresu. Dla `staff` wynosi on `10 × sp`, dla `ledger1` `12 × sp`, a dla `ledger2` `184`. Walidator `validateMaze()` wymaga odległości odcinka ścieżki od środka każdej obcej główki `>= 2.4 × rx`. Generator dolicza 16 punktów kary za każde przecięcie laski lub linii dodanej.

`renderBoard()` rysuje 4, 6, 8 lub 10 pięciolinii oraz oba klucze u góry i tę samą parę obróconą o 180° na dole. Zmiana klucza zachowuje planszę. Po obrocie o 180° `snapshot()` odwraca kolejność ścieżki, a `pitch()` zmienia znak przesunięcia diatonicznego względem środka pięciolinii.

`pathMode` wybiera pełną linię (`full`) lub tryb „Krok po kroku” (`step`). Zmiana kroku ukrywa nazwę odsłoniętą przez „Pokaż nazwę”. `listen(single)` odtwarza nutę lub ścieżkę przez `sharedAudio.schedulePianoNote()` z `isLH = null`. Funkcja `screenLock()` wywołuje `syncScreenLock()` przy zmianach stanu odsłuchu.

## Testy dobrane do zmiany

| Zmiana | Minimalna kontrola |
| --- | --- |
| Generator | Wygeneruj kilka przykładów dla zmienionej reguły i wariantu kontrolnego. Porównaj sumy czasów w taktach obu rąk, zakresy i pauzy. |
| Rytownictwo | Sprawdź gęsty takt ze znakami i belkami na wąskim i szerokim ekranie. |
| Audio | Uruchom po geście użytkownika, zmień tempo, zatrzymaj i wznów. Sprawdź synchronizację oraz ciszę po opuszczeniu widoku. |
| Poznaj nuty | Wybierz własny zestaw, odpowiedz poprawnie i błędnie, zakończ rundę i wróć do zakładki. |
| Ustawienia | Zmień opcję, przełącz widok i przeładuj stronę. Sprawdź też starszy zapis. |

## PWA — procedura wydania

`index.html` rejestruje `./sw.js` w zakresie `./` przez HTTPS lub lokalnie na localhost/127.0.0.1. Otwarcie przez `file:` pomija rejestrację i usuwa odnośnik do manifestu.

1. Przy wydaniu aplikacji nadaj `CACHE_NAME` w `sw.js` nową, unikalną wartość (w v22.0 jest to `avista-v22-0-lh-melody`). Sprawdź względne ścieżki w `manifest.webmanifest`, `icons/` i `PRECACHE`. Dla nowych zasobów potrzebnych offline zapewnij też obsługę żądań w `fetch`.
2. Sprawdź dostępność każdego wpisu `PRECACHE`. Instalacja używa `cache.addAll()`, więc brak pliku może zablokować aktualizację. Przy wdrożeniu udostępnij zasoby przed nowym workerem lub razem z nim.
3. Na środowisku testowym sprawdź czystą instalację i aktualizację z poprzedniej wersji bez ręcznego czyszczenia danych. Po `skipWaiting()` i aktywacji worker usuwa tylko pamięci podręczne z prefiksem `avista-` o nazwie różnej od `CACHE_NAME` i wywołuje `clients.claim()`. Uwzględnij inne aplikacje na wspólnym hoście.
4. Odśwież online i potwierdź nową treść oraz zachowanie preferencji. Następnie odłącz sieć, otwórz ponownie aplikację i uruchom ćwiczenie. Nawigacja i HTML używają `networkFirstIndex()`, a manifest i ikony z `CACHE_FIRST` korzystają z `cacheFirst()`.