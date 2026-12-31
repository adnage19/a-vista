# A vista — mapa projektu

Aplikacja działa bez etapu kompilacji. `index.html` zawiera interfejs, CSS, kolejne skrypty JavaScript i grafikę SVG. Moduły poniżej to obszary tego samego pliku. Zachowaj kolejność inicjalizacji skryptów i identyfikatory DOM używane przez kontrolki.

## Jak znaleźć właściwy fragment

Szukaj po nazwach funkcji. Przy powtarzających się nazwach, np. `render` i `reset`, sprawdź otaczający moduł. Przykład wyszukania odwołań bez wypisywania długich linii z danymi:

```sh
grep -nE 'generateExercise|generateHandDialogue|generateLeftHand' index.html | cut -c1-160
```

Pomijaj blok `<style id="fonts">` przy analizie i nie przepisuj go przy edycji.

## Nawigacja i ustawienia

Aplikacja otwiera się na ekranie startowym z planetą (`#theory`), bez paska zakładek. W HTML `body` ma od razu klasę `planet`, a `#theory` atrybut `data-view="planet"`, więc widok ćwiczeń nie miga przy starcie. Kafelki `#moving`, `#duet`, `#notesTab`, `#mazeTab`, `#ivTab`, `#rhythmTab` i przycisk `#planetPlay` („Graj”) otwierają tryb, a `#learn` na górnym pasku wraca na planetę.

`switchTo(t)` przełącza widoki (`t`: `learn`, `moving`, `duet`, `notes`, `maze`, `intervals`, `rhythm`), ustawia `body.dataset.mode`, tytuł `#title` i fokus (po wejściu na `h1`, po powrocie na przycisk zapamiętany przez `openMode()`), po czym przewija stronę na początek. Dla `notes` wywołuje `window.Klawisze.enter()` lub `leave()` (wybiera jedno z dwóch ćwiczeń), dla `maze` `window.Labirynt`, dla `intervals` `window.Interwaly`, dla `rhythm` `window.Rytm`, a dla `learn` `window.Tonacje.enter()`. Przy zmianie kontrolek sprawdź też `commonSettings` i `window.syncChoices`.

- **Osłona 400 ms**. `calmScreen()` po wejściu do trybu, powrocie, otwarciu i zamknięciu quizu oraz przejściu do podsumowania „Nazwij nutę” przez ok. 400 ms ignoruje kliknięcia palcem i rysikiem (`pointerType` ostatniego `pointerdown`), a myszą tylko kolejne kliknięcie serii (`detail>1`). Klawiatura i `.click()` z kodu (`detail === 0`) działają od razu.
- **Ustawienia** otwiera w każdym trybie `#panelSwitch`. Wspólny moduł w `controls.js` ma tabelę `views`: okno, panel i próg szerokości.

  | Widok | Do progu: wysuwane okno | Powyżej progu |
  | --- | --- | --- |
  | W ruchu, Dwie ręce | do 999 px, `#drawer` z `#panel` | stała kolumna |
  | Nazwij nutę, Labirynt | do 1179 px, `#ntSet` z `#ntPanel`, `#mazeSet` z `#mazePanel` | stała kolumna, na starcie otwarta; przycisk ją chowa i pokazuje |
  | Znajdź klawisz, Interwały, Rytm | zawsze `#nkSet`, `#ivSet`, `#rySet` | to samo okno |

  Okno to `<dialog class="drawer">` z nagłówkiem `.windowTop` i przyciskiem „Gotowe”. Otwarcie wywołuje `stopAll()` i niczego nie losuje, a przekroczenie progu zamyka okno. Dotknięcie obok rozpoznaje `pointerdown` po prawdziwych współrzędnych, bo na telefonie `click` z wąskiego paska potrafi trafić w kontrolkę panelu. Stan kolumny nie jest zapisywany.
- **Pola ustawień.** Natywny `select` lub `checkbox` jest źródłem prawdy w `#panel`, `#ntPanel` i `#mazePanel`; kafelki z list podanych w `specs` buduje `controls.js`, a po zmianie z kodu odświeża je `window.syncChoices()`, które odświeża też widok panelu (`Panel.refresh()`). Pola „Znajdź klawisz”, „Interwałów” i „Rytmu” opisuje tablica, z której `Options.html()` składa kafelki i przełączniki; `Options` zachowuje fokus i przewinięcie. Opcja włącz/wyłącz to `label.switch` z prawdziwym polem wyboru. Wyjątek: okno wydruku.
- **Widok ucznia i nauczyciela** w `#panel` układa `window.Panel` (skrypt `ustawienia.js`). Każde pole jest w DOM raz: `arrange()` przy zmianie trybu lub widoku przenosi je z `#fieldStore` do widoku ucznia albo do grup nauczyciela, a `refresh()` odświeża skróty, liczniki i kartę zmian. Kolejność i podział na grupy podaje tabela `MODES`. Otwarta grupa i „Cofnij” żyją tylko w pamięci.
  - **Zwykłe wartości** to `freshValues` w `main.js`: wszystkie pola `#panel` odczytane z HTML przed wczytaniem zapisu. Liczniki grup nauczyciela i karta ucznia liczą zmienione, działające pola (`changed()`, `works()`). W karcie są tylko pola ukryte przed uczniem (`secret()`) i własna klasa, gdy różni się od wspólnej. Przy równej wartości karta pokazuje osobną informację o własnej klasie i nadal pozwala użyć „Przywróć zwykłe”. Losowania z puli karta nie liczy, bo włącza je też planeta. „Przywróć zwykłe” i „Cofnij” idą przez `apply()`, które daje najwyżej jedno nowe ćwiczenie.
  - **Nowe pole**: wstaw je w `#fieldStore` ze zwykłą wartością w HTML i z napisem w `.fieldTitle` albo jako `label.switch`; kafelki dopisz do `specs`. W `MODES` dodaj `id` do grupy: `*` pokazuje pole także uczniowi, `+` tylko uczniowi. Pole zmieniające nuty dopisz do `commonSettings`, a pozostałym daj `onchange` lub `oninput`.
- **Jedna klasa**. `classes` w `main.js` to klasa wspólna i własne klasy „Dwóch rąk” oraz „W ruchu”, a `gradeOf(tryb)` podaje obowiązującą. Wspólną zmienia tylko `shareClass()`, które powiadamia `Misja.follow()`. `#level` ma klasę otwartego trybu: `useClass()` w `switchTo()` wstawia ją z zakresem i tempem. „Rytm” sprawdza klasę w `enter()` (V i VI to jeden kafelek). Misja z zadaniem zrobionym lub pominiętym dziś zachowuje swoją klasę do następnego dnia. Przy ustawionym `trial` klas nic nie zapisuje.
- **„Wstecz”**. `Back` w ostatnim skrypcie daje każdej otwartej warstwie (tryb lub quiz, okno, pulpit, „Po kawałku”, skupienie, pełny ekran Labiryntu, trasa misji, okno wyboru klasy) jeden wpis w historii; adres się nie zmienia. Warstwy liczy ze stanu DOM (lista `layers` od najwyższej, obserwowana przez `MutationObserver`). Okna ustawień też są warstwami, więc pierwsze „Wstecz” zamyka okno, a drugie tryb. Stała kolumna warstwą nie jest. W zadaniu misji są dwie warstwy: tryb lub quiz, a pod nim trasa (`Misja.active()`), więc kolejne „Wstecz” prowadzą na trasę i na planetę. „Po kawałku” nie jest wtedy osobną warstwą. Nową warstwę dopisz do `layers` i, jeśli trzeba, do obserwatora. Trzy zabezpieczenia zostają: brak nowych wpisów w reakcji na samo „Wstecz”, odblokowanie po 500 ms bez `popstate` i `scrollRestoration='manual'`.
- **Górny pasek** `header` jest widoczny tylko w trybach (`body.planet header{display:none}`). Przyciski są jedne w dokumencie: `placeHelp()` przenosi `#help` między niebem na starcie a paskiem (w „W ruchu” na telefonie pionowo stoi przed `#focusBtn`, żeby kolejność Tab zgadzała się z widokiem). Gdy brakuje miejsca, `fitBar()` dodaje po kolei klasy `fit1`–`fit3` (ikony „Ustawień” i „Nowych nut”, tytuł tylko dla czytników, sama ikona pulpitu), a w „W ruchu” `fit4` (sama ikona „Ustawień”); skrót `#pieceBrief` skraca wielokropek. Skrót ustawia `setBrief(widok, długi, krótki)` po każdej zmianie ustawień; kod widoku to `moving`, `duet`, `name`, `keys`, `maze`, `intervals` lub `rhythm`. Do 599 px szerokości `#help` to „?” z pełną nazwą dla czytnika. W trybie skupienia na pasku zostaje tylko `#focusBtn`.

| Obszar | Klucz localStorage | Odczyt i zapis |
| --- | --- | --- |
| Klasa | `avista-class-v1` | `classes`, `storeClasses()` w `main.js`; `{"v":1,"grade":4,"own":{"duet":2},"chosen":true}`: klasy 1–6, `own` tylko dla `duet` i `moving`, a `chosen` mówi, że klasę ktoś wybrał. Brak lub uszkodzony zapis: pierwsza poprawna klasa z `avista-mission-v1`, `avista-v2` (`level`), `avista.rhythm.v1`, a na końcu I. Stare pola klasy są nadal zapisywane |
| Widok ustawień | `avista-view-v1` | `Panel`; `teacher`, a każda inna wartość oznacza widok ucznia |
| Ruchome nuty | `avista-v2` | `pref`, `saved`, `save()`; `ride` („Ruchomy krajobraz”) włącza tylko wartość `true` |
| Brzmienie fortepianu | `avista-audio-v1` | `pianoSettings`, domyślnie `synthetic` |
| Studio | `avista-studio-v1` | `storeKey`, `prefs`, `persist()` |
| Poznaj nuty | `avista.n1.v1` | `loadSettings()`, `normalizeSettings()`, `saveSettings()` |
| Znajdź klawisz | `avista.keys.v1` | `set`, `save()` w `klawisze.js`; także ostatnio wybrane ćwiczenie (`task`); nieznana wartość pola wraca do domyślnej, a linie dodane przy „Oba” do „Na pięciolinii” |
| Labirynt | `avista.maze.v1` | `loadSettings()`, `normalizeSettings()`, `configure()` |
| Interwały | `avista.intervals.v1` | `set`, `save()` w `interwaly.js`; nieznana wartość pola wraca do domyślnej |
| Rytm | `avista.rhythm.v1` | `set`, `save()` w `rytm.js`; nieznana wartość pola wraca do domyślnej, a 6/8 poniżej klasy IV do 4/4 |
| Ostatni tryb dla „Graj” | `avista-home-v1` | `homeMode` w `switchTo()`; wartość `duet` (domyślna, także dla nieznanej) lub `moving` |
| Dodatki na planecie | `avista-planet-v1` | `grown`, `saveGrown()` w `planet.js`; `{"v":1,"grown":{"0":2,"-3":1}}`: klucz to `f` miejsca (od -5 do 5), wartość 1–3. Brak, inna wersja, uszkodzony zapis lub zła liczba oznaczają 0 dla danego miejsca |
| Misja na dziś | `avista-mission-v1` | `st`, `store()`, `load()` w `misja.js`; `{"v":1,"grade":3,"long":true,"day":20815,"state":["done","skip","","","","",""],"gift":false}`. Brak, uszkodzony zapis, inna wersja lub zła klasa oznaczają stan przed wyborem klasy, a zły dzień, długość lub `state` nowy plan dla wspólnej klasy |

Zachowaj stare klucze i znaczenie pól. Dla nowych pól zapewnij wartości domyślne. Sprawdzaj odczyt wcześniejszych danych bez kasowania preferencji użytkownika.

### Krótkie przejścia

Skrypt `motion.js` pokazuje zmianę ekranu, pytania i wyniku. Ruch jest tylko obrazem: stan zmienia się od razu, a animacje (Web Animations na `opacity`, `translate` i `scale`, w quizie także kolor nakładki) nie opóźniają dotyku, klawiatury, dźwięku ani fokusu i nie zostawiają stylów ani elementów. Wszystkie czasy i przesunięcia są w tabeli `T`.

| Funkcja | Kto wywołuje |
| --- | --- |
| `shoot()`, `enter()` | początek i koniec `switchTo()` |
| `swap()` | `render()` w `planet.js` przy przejściu między planetą a quizem oraz `misja.js` przy przejściu między trasą a planetą lub quizem; nowy układ staje od razu przez `settle()`, bez obrotu i skali |
| `turn()` | nowe zadanie w „Nazwij nutę”, „Znajdź klawisz” i „Interwałach”; linie i klucz stoją, a wymieniają się tylko elementy zadania (`.nt-note-wrap`, `.nkNote` z `.nkNow`, `.ivNotes`) |
| `sheet()` | „Nowe nuty” i „Nowy” w „Rytmie” |
| `hop()`, `results()` | dobra odpowiedź i podsumowanie rundy |
| `sprout()`, `notice()` | nowy dodatek na planecie i pastylka z jego nazwą |
| `mark()` | znak zrobionego zadania na trasie misji |
| `finish()` | kończy cały ruch: przed następnym przejściem, startem grania, wydrukiem, przy otwarciu „Dźwięk i pomoc”, po zmianie rozmiaru okna i po ukryciu strony |

- **Nakładka** `.motionVeil` to tło poprzedniego ekranu, a przy planecie także kopia `#theory` z tymi samymi identyfikatorami. Gdy otwarta jest trasa misji, obrazem i tłem jest `#misja` (`ground()`), a planeta pod nią się nie rusza. Leży na końcu `body` (`inert`, `aria-hidden`, bez zdarzeń wskaźnika), więc wyszukiwanie po id zwraca prawdziwy element. Jest najwyżej jedna i znika także po przerwaniu. Nie dodawaj jej do `layers` w `Back`.
- **Kiedy bez ruchu.** Ograniczenie animacji w systemie wyłącza całość i działa bez przeładowania. „Animacje postaci” wyłączone w „Nazwij nutę” (`motionEnabled()`) wyłączają tylko ruch tego ćwiczenia. Web Animations nie reagują na `animation:none` w CSS, więc każde nowe wywołanie musi to sprawdzić samo.
- **Pomiary** położenia kart, od których zależy krajobraz, robi się przez `Motion.box()`, bo zwykłe `getBoundingClientRect()` w trakcie wejścia podaje miejsce przesunięte.
- **SVG.** Przesunięcia są w pikselach ekranu, a na jednostki rysunku przelicza je `unit()` według rodzica elementu.
- **Nie ujawniaj odpowiedzi.** `old` w `turn()` włączaj tylko wtedy, gdy poprzednie zadanie jest rozwiązane. Pierwsze zadanie po wejściu do trybu ma tylko ruch wejścia.

### Widok „Dwie ręce”

Reguły CSS tego widoku są ograniczone do `body.both`. Blok zaczyna się komentarzem ze słowami „górny rząd, karta z nutami”.

- **Góra**. `#panelSwitch` zawiera skrót ćwiczenia `#pieceBrief`, który wypełnia `Duet.render()`. Podczas nierozwiązanego quizu skrót nie podaje tonacji.
- **Karta** `#scoreCard`. Pasek `#scoreBar` mieści `#duetSigns`, `#songBeats` i `#songStatus`. Funkcja `status()` zapisuje rodzaj komunikatu w `data-status` (`start`, `count`, `error`), a CSS decyduje, gdzie go pokazać. Podczas przewijania pasek jest przyklejony do górnej krawędzi okna, także na pulpicie. Wyjątkiem jest niski ekran poziomy (`max-height:520px`). Karta nie może mieć `overflow:hidden`, bo zablokowałoby to przyklejanie, dlatego rogi przycina `overflow:clip`, a bez jego obsługi pasek ma własne zaokrąglenie.
- **Pasek sterowania** `#deck` jest przyklejony do dołu (`position: sticky`). W układzie dwurzędowym `placePace()` przestawia tempo za „Więcej”, aby kolejność Tab odpowiadała widokowi. Zapytanie `twoRows` musi być takie samo jak w regułach CSS (do 659 px i 1000–1099 px, a na niskim ekranie poziomym tylko do 459 px). Gdy brakuje miejsca, reguły skracają „Więcej” do strzałki, potem ukrywają ikony startu i stopu i zmniejszają odstępy. Suwak tempa ma co najmniej 100 px albo, tylko na niskim ekranie poziomym, jest ukryty. Po zmianie przycisków zmierz pasek z „Zatrzymaj” i tempem 160. `#more` zawsze ma `aria-label` z `mixLabels()`. `report()` zmienia tylko teksty `#listenText` i `#pulseText`, ikony przełącza klasa `on`.
- **„Więcej”** `#moreBox` to natywny `<dialog>`. Otwarcie i zamknięcie (`closeMore()`) nie zatrzymują odsłuchu. Przyciski „W odsłuchu zagra” powstają w `controls.js` z pola `#hands`, które pozostaje źródłem prawdy.
- **Pulpit** (`setStand()`, `body.stand`). `fit()` zmniejsza systemy zmienną `--fit` do nie mniej niż 85% szerokości, jeśli dzięki temu całe ćwiczenie mieści się bez przewijania. Nie rytuje nut ponownie. Stanu pulpitu i „Więcej” nie zapisujemy.
- **Przewijanie do granego taktu** wykonuje `report()`. Wolny obszar sięga od dolnej krawędzi przyklejonego `#scoreBar` do górnej krawędzi `#deck`. Na niskim ekranie poziomym, gdzie pasek się nie przykleja, zaczyna się od górnej krawędzi okna.
- **Krajobraz za kartą** `#land` rysuje skrypt `land.js`; opis niżej.

### „Po kawałku”

Tryb wewnątrz „Dwóch rąk”: to samo ćwiczenie krótkimi odcinkami, potem ich połączenie i całość. Kod jest w `Duet`, a stan to `part` (numer kroku, `-1` poza trybem) i `partPlayed`. Na zewnątrz tryb oznacza tylko klasa `body.pieces`, która ma warstwę w `Back`. Niczego nie zapisuje poza zwykłym tempem.

- **Kroki** podaje tabela `partPlans` (pierwszy i ostatni takt, liczone od 0). `goPart()` zmienia krok i zatrzymuje dźwięk, `openParts()` i `exitParts()` otwierają i zamykają widok z fokusem, a `closeParts()` tylko czyści stan. To ostatnie wywołują też `show()` i `leave()`.
- **Ukrywanie** ustawień, panelu analizy i zwykłych przycisków robi sam CSS przy `body.pieces`. Nie zmieniaj ich atrybutu `hidden`, bo `align()` ustawia go niezależnie.
- **Oznaczenia** to prostokąty dodane do SVG każdej linijki: `.partGlow` pod nutami, `.partVeil` nad nutami i `.partHit` do dotyku i klawiatury. Granice daje `barsOf()` z `.bar-highlight`, wysokość to cały `viewBox`. Pełna ścieżka `render()` rysuje je od nowa (`drawHits()`, `showPart()`), a szybka ich nie rusza. Odcinek na dwóch linijkach ma dwa pola `.partHit`, ale tylko pierwsze ma `tabindex` i nazwę. W `#sheet` nie dodawaj innych elementów niż SVG.
- **Dźwięk.** „Zagraj” to tryb `drill` odtwarzacza (takt wstępny, metronom, bez fortepianu), „Posłuchaj” to `song` z zakresem taktów. Ustawienia zawsze przechodzą przez `playerOptions()`, które w tym trybie nadpisuje rękę i takt wstępny bez zmiany pól. „Jeszcze raz” włącza wyłącznie `player.done==='drill'`.

### Krajobraz tonacji

`#land` to stała warstwa tła za całą treścią (`aria-hidden`, bez zdarzeń wskaźnika), widoczna tylko na ekranie w „Dwóch rękach” poza pulpitem. Niebo to tło `body` ze zmiennej `--land-sky` (`PLANET[i].day` w dur, `night` w moll). `#landSky` ma gwiazdy, chmury oraz słońce lub księżyc, a `#landScene` ziemię, wzgórza i rysunek `PLANET[i].land` z `lamps` nocą. Nocą przyciemnia go kopia z `planetShade()`, bez CSS `filter`.

- **Stan** daje wyłącznie `Duet.landState()`: `scoreData.keyObj` (tonacja widocznego ćwiczenia, nie `#key`), `hidden` (`quizOn&&!solved`) i `playing`. Nic nie trafia do `localStorage`.
- **Rysowanie** to tylko `Land.update()`. Wywołują je `Duet.render()`, `ResizeObserver` (karta, `#deck`, `#quizPanel`, `#analysis`, `#message`, `header`) i zdjęcie klasy `song` po odsłuchu. SVG powstaje na nowo tylko po zmianie wyniku. Bez wymiarów, np. na wydruku, `update()` nic nie rysuje. `report()` i gra zmieniają jedynie klasę `#land.song`, która przygasza krajobraz.
- **Quiz**. Przy `hidden` powstaje osobne, neutralne tło (niebo `PLANET_QUIZ_SKY` i fioletowe wzgórza), takie samo dla każdej tonacji. Do rozwiązania w DOM nie może być żadnej klasy, atrybutu, zmiennej ani warstwy zależnej od tonacji lub trybu. Nie ukrywaj właściwego krajobrazu, tylko go nie twórz.
- **Miejsce**. Liczy się z dolnej krawędzi karty, `#deck` i wysokości `100svh` (`#landSize`), więc przewijanie niczego nie zmienia. Gdy ćwiczenie się mieści, rysunek wypełnia wolne miejsce, a poniżej 44 px zostają ziemia i wzgórza. Gdy się nie mieści, zmienna `--room` na `#scoreCard` dodaje pod kartą 110 px (szerokość do 599 px) lub 150 px. Na niskim ekranie poziomym jest samo niebo. Autoprzewijanie w `report()` nie zjeżdża w to dodatkowe miejsce.
- **Teksty** poza kartą muszą leżeć na nieprzezroczystym tle, nie wprost na niebie. Wyjątkiem są „Poznaj nuty”, „Labirynt”, „Interwały” i „Rytm”, gdzie niebo jest jednolite.

### Krajobraz z pociągiem w „W ruchu”

`#ride` to osobna warstwa tła (`aria-hidden`, bez zdarzeń wskaźnika), widoczna tylko na ekranie w „W ruchu”. Cały kod jest w skrypcie `ride.js`. Miejsce wyznacza `k.f`, porę dnia `k.minor`, a niebo to tło `body` ze zmiennej `--ride-sky`.

- **Budowa osobno, ruch osobno.** `Ride.update()` mierzy stronę i buduje SVG tylko po zmianie tonacji, rozmiaru lub układu. Wywołują je `prepare()`, `switchTo()`, `ResizeObserver` i zmiana okna. `Ride.move()` działa w `frame()` po `draw()` i ustawia wyłącznie `transform` oraz widoczność pary. Nie dodawaj tam pomiarów, zmian DOM ani drugiej pętli `requestAnimationFrame`. `Ride.settle()` w `pause()` zatrzymuje obraz, a po powrocie na początek ustawia go od zera.
- **Droga** to 34 px na uderzenie `beat`; wzgórza jadą 0,4 tej prędkości, podkłady 1,6. Każda warstwa ma szerokość okna i jednego okresu pętli. Fale mają własny okres 92 px. Ruch włączony w trakcie gry rusza z miejsca, w którym obraz stoi (`origin`).
- **Przełącznik** `#rideOn` jest domyślnie wyłączony. Przy `prefers-reduced-motion` jest nieaktywny, `#rideWhy` podaje powód, a zapisany wybór się nie zmienia.
- **Położenie.** Gdy pod podpowiedziami jest co najmniej 150 px, scena stoi na dole okna (`.bottom`). W przeciwnym razie leży pod kartą i przewija się ze stroną, a zmienna `--ride-room` na `#stage` odsuwa podpowiedzi na ziemię. Miejsce liczy się z układu bez tego odsunięcia, więc jego dodanie nie zmienia wyniku. W skupieniu i na niskim ekranie poziomym jest samo niebo.
- **Karta** ma tę samą wielkość i położenie co bez krajobrazu. Białe tło podpowiedzi nie zmienia odstępów w pionie.
- **Awaria** krajobrazu usuwa go do przeładowania strony, a nuty i metronom działają dalej.

### Tło w „Poznaj nuty”, „Labiryncie”, „Interwałach” i „Rytmie”

`#park` to osobna warstwa tła (`aria-hidden`, bez zdarzeń wskaźnika), widoczna tylko na ekranie i tylko w tych czterech trybach. Rysuje ją skrypt `park.js`: łąkę w „Poznaj nuty”, ogród w „Labiryncie”, schodkowe wzgórza w „Interwałach” i klocki w „Rytmie”. Rysunek jest nieruchomy.

- **Niebo** to jednolite tło `body`: `#ffc9da`, `#bdf0d4`, `#ffd3a8` lub `#dccbff`. Rysunek zależy wyłącznie od trybu, rozmiaru okna i miejsca pod kartą. Nie uzależniaj go od nuty, tonacji ani odpowiedzi.
- **Miejsce** liczy się od dolnej krawędzi `#ntGame` w układzie strony do wysokości `100svh` (`#parkArt`), więc przewijanie niczego nie zmienia. Skala `k` to 0,85 (szerokość poniżej 600 px lub wysokość poniżej 900 px) albo 1,25. Kwiaty pojawiają się powyżej 80 px wolnego miejsca, chmury powyżej 260 px, balon powyżej 265 × `k` px. Na niskim ekranie poziomym jest samo niebo.
- **„Znajdź klawisz”** ma łąkę tuż nad `#nkBoard`, a po rundzie na dole okna, bez kwiatów, chmur i balonu. Rysunek zależy tylko od rozmiaru okna.
- **Rysowanie** to tylko `Park.update()`. Wywołują je `switchTo()`, `ResizeObserver` i zmiana okna, a SVG powstaje na nowo tylko po zmianie wyniku.
- **Ogród** ma pod planszą stałe miejsce: dolny margines `#mazeApp` 130 px (szerokość do 599 px) lub 175 px. Nie ma go na niskim ekranie poziomym, w pełnym ekranie i na wydruku.
- **Wzgórza** rysuje `updateHills()`. Nie wchodzą za `#ivCard`: przy małym miejscu maleją, a gdy zostaje go mniej niż ok. 26 px, jest samo niebo. Drzewa pojawiają się powyżej 105 px (na szerokim oknie odpowiednio więcej). Miejsce liczy się dla najwyższej karty możliwej przy danym ćwiczeniu i poziomie (`data-task` i `data-level` na `#ivApp`): najwyższego komunikatu `#ivSay`, dwóch wierszy polecenia i klawiatury pod postaciami. Komunikaty o dźwięku pod przyciskami się nie liczą, więc treść zadania i dźwięk nie zmieniają tła. Po wydłużeniu komunikatów lub zmianie wysokości kafelków i klawiszy sprawdź stałe w tej funkcji.
- **Klocki** rysuje `updateBlocks()`. Nie wchodzą za `#ryCard`: przy małym miejscu maleją, a przy braku miejsca jest samo niebo. `Rytm.spare()` podaje, o ile wyższa mogłaby być karta z innym ćwiczeniem przy tych samych ustawieniach, więc „Nowy” nie zmienia tła. Od „Start” do końca rysunek stoi w miejscu.

## Kolory i pismo

Paleta jest w `:root` na początku pierwszego arkusza po `<style id="fonts">`. Barwy interfejsu bierz ze zmiennych. Starsze nazwy (`--accent`, `--rule`, `--nt-*`, `--mz-*`) wskazują na tę samą paletę.

| Zmienne | Rola |
| --- | --- |
| `--page`, `--card` | Tło strony; karty, okna i pola. Nuty leżą zawsze na jednolitej bieli. |
| `--navy`, `--navy-2`, `--navy-hover` | Tekst i paski; przyciski na granatowym pasku; ich stan po najechaniu |
| `--muted`, `--soft`, `--line` | Tekst drugorzędny; delikatne tło i niewybrana opcja; obramowania |
| `--go`, `--go-hover` | Główne działanie |
| `--warn`, `--warn-bg`, `--orange` | Ostrzeżenie i jego tło; pierwsze uderzenie taktu i fokus |
| `--focus`, `--focus-on-navy` | Obrys fokusu. `header`, `.controls` i `#deck` ustawiają `--focus` na wersję dla granatu. `#theory` ma własny, podwójny obrys. |

- **Żółty to główna czynność ekranu**: `#play`, `#listen`, `#mazePlay`, `#mazeFsPlay`, `.nt-next`, „Dalej” w „Interwałach” i „Start” w „Rytmie”, także jako „Pauza” lub „Zatrzymaj”. Nie oznacza wybranej opcji. Jedyny wyjątek to wybrana litera na planecie.
- **Granat znaczy wybraną opcję** oraz „Gotowe” i „Zamknij” w nagłówku okna. **Liliowy** (`--soft`, na granatowym pasku `--navy-2`) to czynność pomocnicza, także „Nowy labirynt” i „Nowy”. Na granatowym pasku aktywny element (włączony `#pulse` i `#click`) jest biały; na górnym pasku białe są `#learn` i „Nowe nuty”.
- **Kształty.** Przyciski w obszarze ćwiczenia to pastylki, na górnym pasku zaokrąglone prostokąty. Karty ćwiczeń nie mają obwódki, a ich promień 22 px i cień są wspólne. Przełącznik ćwiczenia `.seg.modeBar` stoi nad kartą jako biały pasek.
- Tło `header` sięga krawędzi okna dzięki `border-image`, które nie zmienia układu ani nie tworzy przewijania. Górny pasek ma wysokość 64 px (telefon pionowo), 72 px (tablet i komputer) lub 52 px (telefon poziomo).
- Kolory wewnątrz SVG z nutami są niezależne od palety. `.sharp` i `.flat` powtarzają barwy znaków przy kluczu. Arkusz `#paper` ma własne pismo i kolory, aby wydruk nie zależał od wyglądu aplikacji.

`--font` (Onest) służy całemu interfejsowi, a `--display` (Unbounded) tylko logo, `h1`, `h2`, pytaniom, „Start”, „Posłuchaj” na paskach odtwarzania, „Dalej”, cyfrom klas, literom odpowiedzi oraz literom i nazwom tonacji na planecie. Oba pisma są osadzone w `<style id="fonts">` jako `data:font/woff2`, po jednej deklaracji `@font-face` w wierszu, więc nie ma ich w `PRECACHE`. Licencje: `FONTS-LICENSE.txt`.

Podzbiory pochodzą z plików `*-wght-normal.woff2` pakietów npm `@fontsource-variable/onest` 5.3.2 i `@fontsource-variable/unbounded` 5.3.1. Odtworzysz je poleceniem (wymaga `fonttools` i `brotli`):

```sh
pyftsubset onest-latin-wght-normal.woff2 --unicodes="<unicode-range z deklaracji>" --layout-features+=tnum --flavor=woff2 --output-file=out.woff2
```

Kolejność deklaracji: Onest `latin`, `latin-ext`, `symbols` (`← → ✓`), `math` (`↶`), Unbounded `latin`, `latin-ext`. Wynik zakoduj w Base64. Pisma nie mają `♯ ♭ ♮ ♩`, a indeksy `¹²³⁴ ₁₂` są celowo poza `unicode-range`, aby cały zestaw miał jeden krój. Te znaki pochodzą z pisma zapasowego. Nowy znak spoza zakresu dodaj do podzbioru i do `unicode-range`.

## Generatory i przepływ danych

### Ruchome nuty

`prepare()` przygotowuje ćwiczenie. `extend()` uzupełnia strumień `notes` z użyciem generatora losowego `streamRandom`. Reguł długości szukaj w `rhythm()`. Położenie nut na ekranie wyznaczają `movingPositions()` i `draw()`, a symbole rysuje `drawNotes()`.

### Studio i dialog rąk

W module `Duet` zacznij od `preparePiece()` i `make()`. Ta ostatnia przekazuje wybory z interfejsu do `Studio.generateExercise()`. Sprawdź mapowanie poziomu na `grade`, tonacji na `keyId` oraz oddzielne pole metrum `pieceMeter`.

**Numer ćwiczenia** (`Duet`: `build()`, `codeOf()`, `readCode()`). Zmiana generatora, która dla tego samego ziarna daje inne nuty lub inne palce, wymaga podniesienia `codeGenerator`. Zmiana `codeFields` lub układu cyfr wymaga podniesienia `codeFormat`. Odtworzone ćwiczenie w tonacji spoza wyboru zostaje do zmiany ustawień lub puli; wejście z planety kończy ten wyjątek (`restoredFor`). Samo otwarcie numeru nie zmienia tempa. Tempo proponowane ustawia `defaultTempo()` przy każdym nowym ćwiczeniu, o ile uczeń nie wybrał własnego (`manualTempo`).

- **Akompaniament** (`handMode === 'accomp'`). Wewnętrzne `arrange()` tworzy prawą rękę przez `melody()`, stosuje `spelling()`, a następnie przekazuje `rhBars` i progresję do `generateLeftHand()`. Plan fraz (`phrasePlan()`) wyznacza kontur melodii i pozwala wracać do motywów w transpozycji. Dobór dźwięków ogranicza repetycje i zawracanie po tercji oraz równoważy otwarcia na stopniach II–VI. Poza `rawLegacy` `melody()` układa do 12 wersji linii przez `melodyLine()`, a `lineFaults()` wybiera najlepszą. Przy dwudźwiękach od kl. III (ćwiczenia dłuższe niż 4 takty) `arrange()` porównuje sześć najlepszych razem z lewą ręką. Nowe reguły `generateLeftHand()` działają dla `accomp` i nowego `mixed` (parametr `forced`). `clashOf()` nalicza koszt półtonu uderzanego razem z melodią, także przez oktawę; melodii z tego powodu nie zmieniaj. Walc ma od kl. III stały układ basu.
- **Melodia w lewej** (`handMode: 'lh_melody'`). `generateBassMelody()` buduje najpierw melodię LH. Jej linię `melody()` wybiera tak samo jak w akompaniamencie. W `generateRightAccompaniment()` funkcja `upperAttacksFit()` porównuje każdy atak RH z nutami LH brzmiącymi w jego przedziale czasu. Kosztem w wyborze trasy ogranicza też sekundę zwiększoną w moll: w odmianie harmonicznej tylko przy `gapMode === 'limit'`, w pozostałych poza naturalną zawsze. W ostatnim takcie dopuszcza tylko układy z tercją i prymą toniki jako najwyższym dźwiękiem RH: dwudźwięk tercja–pryma (seksta, także w kl. II) albo trójdźwięk w pierwszym przewrocie. W kl. I jest to dwudźwięk pryma–tercja w pozycji pięciu palców. W wyborze trasy do ostatniego taktu kosztują: równoległa oktawa z melodią LH w ostatnim uderzeniu lub w górnym głosie pozycji, skok górnego głosu większy od tercji, przeniesienie ręki o kwintę lub dalej i dźwięk prowadzący zdwojony w obu rękach. Te koszty są niższe niż 1000, czyli cena odwrócenia figury. Ostatnia dominanta w fakturze rozłożonej może być przytrzymanym akordem. Gdy faktura kwintowa prowadziłaby do takiej oktawy, dwudźwięk w ostatniej dominancie może nie być kwintą. Jeśli gotowy akompaniament uderza półton razem z melodią, `generateBassMelody()` szuka drugiej drogi z `clashOf()` (parametr `avoid`). `spelling()` uwzględnia zamianę ról. `assignExpression()` prowadzi łuki melodii w LH, a `setEnding()` umieszcza tam opcjonalną pauzę.
- **Tryby mixed i dialogue**. `generateExercise()` kieruje je do `generateHandDialogue()`. Gdy działa `tuned`, linie układa `compose()`: mocne części taktu na dźwiękach akordu, inne dźwięki tylko krokiem, a kolejne takty nawiązują do wcześniejszych (`lines`). W `mixed` funkcja `make()` dostaje plan odcinków, `sing()` prowadzi melodię nad akompaniamentem, `lineFaults()` porządkuje do 6 linii, a `generateLeftHand()` dobiera bas do najlepszych i przez `edges` unika przeskoku lewej ręki między odcinkami. `tuned` jest wyłączone tylko przy czynnym ćwiczeniu sekundy zwiększonej (`gapMode === 'train'`, moll harmoniczna, od kl. III). Wtedy obowiązują dawne reguły, a `mixed` bierze akompaniament z `generateExercise()` z opcją `rawLegacy`. W `mixed` od klasy II `smoothVoice()` sprawdza dojście basu z przedostatniego taktu sekcji A do końcowej toniki. Dla pojedynczej nuty, dwudźwięku i trójdźwięku zachowuje tonikę w basie. Wyszukiwanie sekundy zwiększonej dla `#gapInfo` pamięta poprzednią nutę przez kreskę taktową między melodycznymi taktami LH. Pauza przerywa ciąg. Przy zmianie rozgałęzienia sprawdź wewnętrzne wywołanie `generateExercise()` i opcję `rawLegacy`.
- **Rytm i trudność**. Punkty wejścia to `GRADE_LEVELS`, `METERS`, `getRhRhythmTemplates()`, `rhythmAllowed()` i `rhythmPlan()`. Zachowaj zgodność długości obu partii z metrum, także w 6/8.
- **Ekspresja, znaki i palcowanie**. Po wygenerowaniu obu rąk ćwiczenie domykają `resolveMeasureAccidentals()`, `assignExpression()` (łuki, dynamika, widełki), `fingers()` oraz `setEnding()` (pauza na końcu melodii).

W `accomp` łuki mogą obejmować 3–4 takty. Palcowanie metodą programowania dynamicznego (`fingers()`) korzysta z `fingerShapes()`, które sprawdza stopnie w klasie I i rozpiętość dwudźwięków oraz dobiera lustrzane układy trójdźwięków dla obu rąk. `moveCost()` uwzględnia oddech między frazami i zmianę palca w obu rękach. `bar.waltz` (walc w `accomp`) włącza w `fingers()` palcowanie basu walca: zewnętrzny palec na „raz”. Nowy akord rozłożony na początku taktu może zacząć się od nowej pozycji ręki: tym samym palcem na innym dźwięku, innym palcem na tym samym albo palcem z układu akordu, gdy przenosi się cała ręka. Przy wariancie `auto` lewa ręka schodząca od kciuka przygotowuje akord rozłożony o stopień wyżej: piąty palec na ostatniej nucie taktu (`prepared`), potem 3–2–1 lub 4–2–1; melodia po takim akordzie też może zacząć się od nowej pozycji (`shifted`). Przeniesienie całej ręki z melodii do akordu kosztuje więcej niż między akordami, żeby melodia zachowała własne palce. W klasie II powtórzona nuta może zmienić palec przez kreskę. Po basie walca dwie tercje zostają w układzie trójdźwięku; wyjątki: bas nie piątym palcem, zmiana tercji w takcie i wielodźwięk na początku następnego. Do klasy III `moveCost()` ma węższe granice dla palców 3–4 i 3–5. Pierwszy przebieg ustala palcowanie, drugi preferuje zapamiętany układ przy powrocie motywu.

Siatka 2×2 odpowiada polu `#handMode`. `syncHandUi()` zmienia etykietę i układy palców trójdźwięków zgodnie z rolami RH/LH. Zmiana `#triad` przelicza palcowanie RH w `lh_melody`, a LH w pozostałych trybach. `paper()` dodaje do nagłówka ćwiczenia A4 dopisek „Melodia w lewej” w tym wariancie.

## Rytownictwo i audio

Partytura i odtwarzacz korzystają z danych tego samego ćwiczenia, w tym `rhBars`, `lhBars` i `meterInfo`. Gdy błąd dotyczy jednej nuty, porównaj jej dane z obrazem i dźwiękiem przed zmianą generatora.

- **Partytura SVG**. `renderGrandStaffSVG()` składa zapis obu pięciolinii. Rozstaw sprawdzaj w `measurePlan()`, grupowanie belek w `buildBeamGroups()`, znaki w `signLayout()`, a rysowanie w `renderMeasureEvents()`. Po zmianie geometrii sprawdź też wydruk i zmianę szerokości okna.
- **Nazwa pierwszej nuty i znak przy kluczu** („Dwie ręce”, pola `firstName` i `signGlow` w `avista-studio-v1`, domyślnie wyłączone). `renderGrandStaffSVG()` podpisuje pierwszą graną nutę każdej ręki w całym ćwiczeniu (`noteName()`, wszystkie nuty akordu): prawą nad nutą i palcem, lewą pod nimi. `signGlow` rysuje `circle.signGlow` pod główką, gdy `acc` nuty wynika ze znaków przy kluczu i nie ma `displayAcc`. Oba oznaczenia należą do grupy nuty, więc są też w druku, znikają i przygasają razem z nią. W „Rozpoznaj tonację” przed rozwiązaniem nie ma ich w SVG.
- **Czas**. Ruchome nuty używają ósemek, Studio szesnastek, a zegar uderzeń. Przeliczenia dla 6/8 znajdziesz w `movingBar`, `movingBeat`, `movingCount` i `Studio.METERS`.
- **Web Audio**. `unlockAudio()` korzysta z `sharedAudio.unlock()`. W trybie ruchomym sprawdź `schedule()`, `planClicks()` i `frame()`. W Studio `DuetPlayer` planuje dźwięki przez `schedulePianoNote()`. `start()` przyjmuje opcjonalnie pierwszy i ostatni takt. Granice `from` i `end` są w tickach całego utworu i nie zmieniają się z tempem, w odróżnieniu od `origin`. Takt wstępny leży tuż przed `from`. `done` podaje tryb, który dograł do końca zakresu; pozostaje pusty po zatrzymaniu, błędzie i utracie sesji. W module `sound.js` parametr `roleGain` dla `lh_melody` wynosi 1.0 dla LH i 0.74 dla RH. Szyny nadal odpowiadają fizycznym rękom, a `isLH === null` kieruje sygnał do `master`. `hidePlayback()` zatrzymuje oba tryby i usypia audio.

### Fortepian i bank offline w v22.1

Globalny panel „Dźwięk i pomoc” (`#guide`) otwiera `openGuide()`. W „Dwóch rękach” do 590 px szerokości `#help` jest ukryty, a panel otwiera `#moreHelp` w „Więcej”. Panel pozwala wybrać `synthetic` lub `sampled`.

Okno to zwykły HTML: „Brzmienie” ze statusem i „Ponów próbę” jest zawsze widoczne, bank próbek leży w zwiniętym `<details>` (`#bankSummary`), a instrukcja w sekcjach `<details>` w `#guideHow`. Atrybut `data-guide` wiąże sekcję z trybem (nazwy jak w `switchTo()`). Przy każdym otwarciu `openGuide()` zwija wszystko, przewija okno na górę i przywraca kolejność, a sekcję otwartego trybu rozwija i stawia pierwszą. Na ekranie startowym nic nie jest rozwinięte, a w quizie na planecie pomoc jest niedostępna. Zwinięcie banku nie przerywa pobierania. Ikony i kolory kafelków powtarzają `HOME_ICONS` i `HOME_TILE`, więc zmieniaj je w obu miejscach.

Samo otwarcie aplikacji nie zapisuje preferencji ani nie pobiera banku. Nagrania Salamander Grand Piano (Alexander Holm, Yamaha C5) są objęte licencją [CC BY 3.0 Unported](audio/salamander/ATTRIBUTION.md).

`PianoAudioEngine` korzysta z 19 próbek bazowych (`pianoRoots`, MIDI 33–87 co trzy półtony). `pianoSample()` dobiera najbliższą próbkę i transponuje ją najwyżej o półton. `load()` ładuje na żądanie, łączy równoległe żądania tej samej próbki w `inFlight` i przez `drain()` ogranicza liczbę równoczesnych pobrań z dekodowaniem do 4. Pamięć PCM ma miękki limit LRU 48 MiB. `trim()` omija przypięte próbki i te używane przez głosy, więc limit może być czasowo przekroczony. Dotyczy zdekodowanych buforów. Około 1,4 MB to rozmiar MP3 na dysku, a pamięć całego procesu obejmuje też pozostałe zasoby przeglądarki.

`prepareSession()` wybiera silnik atomowo dla całej sesji. Nuta poza zakresem lub niedostępna próbka powoduje przejście całej sesji na syntezę. `retime()` dostosowuje wybrzmiewanie do tempa bez ponownego ataku. `cancel()` unieważnia sesję, zatrzymuje zaplanowane źródła i wygasza grające głosy. Przy pojedynczej nucie `playSingle(midi, owner, dur, failed)` wewnętrznie przekazuje do `prepareSession()` opcję `{ instant: true }`. Jeśli brakuje PCM, nuta od razu brzmi syntetycznie, a próbka ładuje się do kolejnego odsłuchu.

Jedynym właścicielem zapisu i usuwania banku `AUDIO_CACHE` (`avista-audio-salamander-19-v1`) jest menedżer strony `pianoSettings`. Przy pobieraniu i sprawdzaniu banku porównuje rozmiary i SHA-256 z tabelą `files`. Service worker dla kanonicznych adresów z `AUDIO_URLS` bez nagłówka Range odczytuje bank lub pobiera z sieci. Nie zapisuje tych odpowiedzi w banku ani nie liczy ich skrótów. Cały katalog audio jest wyłączony z obsługi nawigacji przez `networkFirstIndex()`.

## Poznaj nuty

W wydaniu v22.1 `window.PoznajNuty.version === 'N2e'`. Selektor `#ntView` zapisuje pole `answerView` w `avista.n1.v1`. API udostępnia `answerViews` (domyślne `tiles` oraz `keyboard`). Pole pozostaje poza `gameplaySignature()`, więc przełączenie widoku zachowuje pytanie, `roundId` i `wrongNames`.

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

Po włączeniu dźwięku poprawna odpowiedź odblokowuje `#ntReplay`. Odpowiedź i ponowny odsłuch wywołują w geście użytkownika `sharedAudio.playSingle(s.current.midi, 'Note', .9, failed)`. Sygnał trafia do `master` niezależnie od wyciszenia rąk. Tylko aktywny moduł wywołuje `sharedAudio.cancel()` przed kolejnym dźwiękiem, przy zmianie pytania lub rundy, na podsumowaniu, po wyłączeniu dźwięku i w `leave()`. Awaria audio nie blokuje ćwiczenia.

### Znajdź klawisz

Drugie ćwiczenie „Poznaj nuty”. Kod jest w skrypcie `klawisze.js`, HTML w `#nkApp` wewnątrz `#noteApp`, a przełącznik ćwiczeń `#nkModes` stoi nad oboma. `window.Klawisze` udostępnia `enter()`, `leave()`, `make()` i `getTask()` (dwa ostatnie do testów).

- **Jedno ćwiczenie naraz.** `show()` wywołuje `PoznajNuty.leave()` przed „Znajdź klawisz” i `PoznajNuty.enter()` przed „Nazwij nutę”. Dzięki temu skróty 1–7 i liter działają tylko w „Nazwij nutę”. Runda każdego ćwiczenia żyje w pamięci do zamknięcia strony, do `localStorage` trafiają tylko ustawienia.
- **Zadanie.** `make()` zwraca nuty `{p, acc, midi, name, bass}`; `p` jak w „Ruchomych nutach” (C razkreślne = 28). Zakresy i pierwszy z 15 białych klawiszy są w `CLEFS`. Nazwy, znaki i wysokości pochodzą z `PoznajNuty.expandNotes()`. „Jedna nuta” losuje z worka, a szansa na znak uwzględnia nuty, które nie mogą go dostać, więc znak ma ok. 1/3 pytań. „Cztery nuty” to kroki o 1–4 stopnie (wagi 3 : 2 : 1 : 1) i najwyżej jeden znak.
- **Przejście do następnego zadania.** `due` to czas przerwy po dobrej odpowiedzi; w tym czasie klawisze nie reagują. `arm()` włącza odliczanie tylko wtedy, gdy ćwiczenie jest widoczne i nie zasłania go `#guide` ani `#nkSet`. Nowe okno w tym trybie dopisz do `blocked()` i obserwatora.
- **Klawiatura.** Liczy się klawisz, na którym palec zostanie puszczony (`keyAt()`); drugi palec i `pointercancel` są pomijane. `click` obsługuje Enter, spację i czytnik ekranu, a kliknięcie tuż po `pointerup` jest pomijane, żeby nie liczyć dotyku dwa razy. Wskaźnik omija osłonę `click`, dlatego `pointerdown` sam sprawdza `calmUntil`. `press()` ocenia ten sam klawisz ponownie dopiero po ponad 400 ms od ostatniej oceny (`judged`); wcześniej klawisz tylko brzmi. Inny klawisz jest oceniany od razu, a nowe zadanie zeruje `judged`.
- **Nie ujawniaj odpowiedzi.** Do rozwiązania w DOM nie ma nazwy, numeru klawisza ani atrybutu zależnego od nuty; różni się tylko rysunek. `viewBox` i opis pięciolinii zależą wyłącznie od ustawień.
- **Dźwięk.** Każdy klawisz gra przez `sharedAudio.playSingle(midi, 'Note', …)`. `hush()` anuluje tylko sesję `Note`.
- **Układ.** `body.nk` rozciąga `main` na całą szerokość i wysokość okna; `#nkApp` ma `display:contents`, więc przełączniki, karta i klawiatura są komórkami siatki `#noteApp`. Wysokość `#nkSay` jest stała, żeby komunikat nie zmieniał wielkości nut, a w poziomie do 700 px wysokości komunikat stoi w osobnej kolumnie obok nut. `main` ma tam wysokość okna, bez dolnej granicy 540 px (do 520 px granicą jest 330 px). Poniżej 510 px szerokości oba przełączniki stoją tam w dwóch rzędach, a `main` jest o 50 px wyższe od okna, żeby nuty i klawisze się nie zmniejszyły. Przyciski `#nkClef` mają zawsze co najmniej 44 px szerokości. Po wydłużeniu tekstów sprawdź 320×568, 667×375, 667×521 i 1024×600.

## Tonacje i ekran startowy

`#theory` to ekran startowy: logo, „Dźwięk i pomoc”, obracana planeta, przełącznik Dur / Moll / Losuj, „Graj”, kafelki trybów i wejście do quizu znaków przykluczowych. Cały kod jest w skrypcie `planet.js` w `index.html`, a style w bloku z komentarzem „planeta i quiz”. Stan (miejsce, tryb, „Losuj”, trwająca runda) żyje w pamięci i nie trafia do `localStorage`; zapisują się tylko dodatki. Przy uruchomieniu oraz po powrocie z „Dwóch rąk” i „W ruchu” `sync()` czyta `#randomize` (włączone oznacza „Losuj”) i `#key`. Nie zdradza to odpowiedzi w „Rozpoznaj tonację”: ten quiz zawsze włącza `#randomize`, a losowanie z puli nie zmienia `#key`. Po powrocie z pozostałych trybów planeta zostaje bez zmian. Białe tło przełącznika Dur / Moll / Losuj to `#planetMode::before`, a jego miejsce wyznacza `data-pick` ustawiane w `paint()`.

- **Gra się to, co widać**. `play()` ustawia `#key`, wywołuje `Duet.singlePractice()` i `changeRange()` przed otwarciem trybu. Przy „Losuj” `Duet.randomPractice()` włącza losowanie z puli (pula pozostaje prywatna w `Duet`), a dla „W ruchu” losuje z niej jedną tonację. Ręczna zmiana `#key` w „W ruchu” wywołuje `singlePractice()`.

- **Dane planety**. `PLANET` ma 12 miejsc co 30 stopni, zgodnie z ruchem wskazówek zegara: kolory nieba (`day`, `night`), skorupę, krajobraz i światła. Miejsce 6 to wulkan bez tonacji. `f` to liczba znaków, a indeks w `#key` wynosi `f+7` dla dur i `f+22` dla moll.
- **Rysunek**. `Planet.create(svg)` składa warstwy raz i zwraca `paint({open, back, night, lamps, burst})`, które tylko przełącza ich widoczność. Moduł nie zależy od widoku. Warstwy od spodu: sylwetki całej planety, kolorowe krajobrazy z wulkanem na końcu, sylwetki przyciemniające noc, światła, dodatki z `PLANET_GROW`, granatowe koło. Dodatki składa osobno `grow(counts)`, a `paint({grown})` pokazuje je tylko na planecie, nigdy w quizie i na jego końcu.
- **Sylwetki** to kopia krajobrazu z `fill` i `stroke` zamienionymi na granat. Przezroczystość ma cała grupa. Noc przyciemnia tylko krajobrazy widoczne w kolorze. Nie używaj CSS `filter` wewnątrz SVG, bo Safari obsługuje go zawodnie.
- **Obrót** `turn` narasta bez zawijania, więc przejście biegnie krótszą drogą. Obraca się cały `<svg>` przez CSS `transform`, a litery jadą po okręgu i zostają pionowo.
- **Układ**. `measure()` przelicza wymiary z makiety dla czterech rodzajów (`phone`, `tablet`, `wide`, `low`), a `layout()` ustawia elementy. `#theory` leży na całej szerokości okna jako `position:absolute`. Współrzędne liczy się od góry okna, bo nad `#theory` nie ma paska. `settle()` wyłącza przejścia przy wejściu na ekran, zmianie rozmiaru okna oraz przejściu między planetą a quizem.
- **Kafelki**. `#planetMenu` ma siatkę z sześciu kolumn: `#msTile` zajmuje całą szerokość, „Graj” zajmuje cztery, `#planetQuiz` dwie, a sześć trybów po trzy. Na tablecie w pionie „Graj” i quiz stoją na planecie (`play` i `quizBox` z `measure()`), a tryby w trzech kolumnach pod nią. `data-compact` i `data-tight` zmniejszają ikony i odstępy. Po zmianie sprawdź najdłuższy opis „Dwie ręce, klasa III, 16 taktów”.
- **Tło** strony daje klasa `planet` na `body`, przełączana w `switchTo()`, i zmienna `--sky` na `<html>`, tylko na ekranie.
- **Telefon** pokazuje dwie sąsiednie litery. Przy H i Des litera sąsiada zajmuje miejsce przy wulkanie, a wulkan ma nad rysunkiem przezroczysty przycisk (klasa `clear`).

**Stany quizu**. `view` ma wartość `planet`, `quiz` lub `end`. `quiz` przechowuje osiem wylosowanych tonacji (`draw()`, `fair()`), numer pytania, odkryte miejsca (`found`), pomyłki (`wrong`) i miejsce u góry (`top`). `answer()` obsługuje literę, a `solve()` kończy pytanie po dobrej odpowiedzi, drugiej pomyłce lub „Pokaż odpowiedź”. Kolorowe do końca rundy zostają tylko krajobrazy odgadnięte.

**Nie ujawniaj odpowiedzi**. Do czasu rozwiązania znaki podaje wyłącznie pięciolinia `#planetStaff` i jej opis. Nie dodawaj klas, atrybutów `data-`, tytułów ani opisów zależnych od pytanej tonacji. `quiz.top`, tło i kolory krajobrazów zmieniaj dopiero w `solve()`. Dwa pytania o tych samych odkrytych krajobrazach, trybie i obrocie mogą się różnić tylko pięciolinią.

### Planeta, która ożywa

Po ukończonym ćwiczeniu w krajobrazie jego tonacji na stałe przybywa jeden rysunek, najwyżej trzy na miejsce. Dur i równoległe moll mają wspólny licznik. Rysunki, ich kolejność i nazwy zdarzeń są w `PLANET_GROW` obok `PLANET`.

| Tryb | Kiedy ćwiczenie jest ukończone |
| --- | --- |
| W ruchu | `advance()` ustawia `ended`, czyli minął cały czas gry; „Bez limitu” nie ma końca |
| Po kawałku | „Zagraj” (`drill`) doszło do końca w ostatnim kroku |
| Posłuchaj | odsłuch całości (`song`) doszedł do końca, a „W odsłuchu zagra” jest wtedy inne niż „Obie ręce” |
| Metronom | bez przerwy minęło tyle uderzeń, ile ma ćwiczenie; liczy je `tick` odtwarzacza, więc zmiana tempa nie zeruje |

- **Doliczanie.** Dodatek przyznaje tylko `Tonacje.finished()`: sprawdza `Duet.quizActive()` (przy „Rozpoznaj tonację” nic się nie liczy), zwiększa licznik i od razu zapisuje. W „Dwóch rękach” warunki sprawdza `completed()`, a `reward()` pilnuje, żeby jedno ćwiczenie dało jeden dodatek, także odtworzone z numeru. Naturalny koniec podaje `player.done`; zatrzymanie, awaria i przejęcie dźwięku go nie ustawiają.
- **Pokaz.** W trybie nic się nie zmienia. Po powrocie `enter()` ustawia planetę na miejscu ostatniego nowego dodatku (`news`), a `announce()` po zakończeniu przejścia pokazuje go razem z pastylką `#planetNews`. `hush()` kończy pokaz przy wejściu do trybu, quizu lub pomocy. Po przeładowaniu strony `news` jest puste, więc dodatki po prostu stoją.
- **Teksty.** Aplikacja nie słyszy gry, więc nie pisz, że uczeń zagrał dobrze.
- **Misja.** W zadaniu misji „W ruchu” i „Dwie ręce” nie dają dodatku. Po ukończeniu całej misji woła `finished()` moduł `Misja`, z drugim argumentem, który pomija `quizActive()`. `room()` mówi, czy miejsce ma jeszcze wolne.
- **Czyszczenie.** `#planetClear` w pomocy działa w dwóch krokach i rusza tylko ten jeden klucz.

## Misja na dziś

Codzienna trasa krótkich zadań z istniejących trybów. Kod jest w skrypcie `misja.js` w `index.html` (`window.Misja`), a style w bloku z komentarzem „Misja na dziś”. Kafelek `#msTile` otwiera trasę `#misja`, która zakrywa planetę (`main.inert`, `body.onRoute`), a `#msSet` to okno klasy i długości. Misja nie ma własnych ćwiczeń: podaje trybom parametry.

- **Plan.** `plan(dzień, klasa, długość)` zwraca listę zadań, tonację i parametry każdego zadania. Zależy wyłącznie od argumentów; dzień to numer lokalnej daty z `today()`, odporny na zmianę czasu. Obie tabele klas (tonacje oraz zakresy i poziomy) są w `GRADE`, a opis zadań w `TASKS`.
- **Stany.** `st.state` ma dla każdego zadania `''`, `'skip'` lub `'done'`. „Dalej” daje `done`, „Pomiń” `skip`, a ikona planety, „Zakończ”, Esc i „Wstecz” nic nie zmieniają. Otworzyć można pierwsze niezrobione i pominięte. Nowy dzień sprawdza `wake()`: przy starcie, na planecie, po powrocie do widocznej karty i przy otwarciu trasy z planety, nigdy na trasie ani w zadaniu.
- **Zadanie.** Trwa, dopóki globalne `trial` nie jest puste (`null`). Tryb woła `trial.ready()`, gdy uczeń dojdzie do końca („Dalej” się pokazuje), `trial.done()`, gdy jego własny przycisk kończy zadanie, i `trial.exit()`, gdy zamyka je Esc lub „Zakończ”. Zbędne elementy ukrywa CSS przy `body.mission`; ich skróty klawiszowe blokuje `trial` w danym trybie.
- **Ustawienia ucznia.** Każdy tryb ma `mission(parametry)`, a „W ruchu” i „Dwie ręce” wspólne `playMission()`. Funkcja podstawia parametry i zwraca drugą, która przywraca dokładny stan sprzed misji. Przy ustawionym `trial` żaden tryb nie zapisuje do `localStorage`, więc zamknięcie karty zostawia dawny zapis. Kolejność jest stała: ustaw `trial`, wywołaj `mission()`, otwórz tryb; po wyjściu przywróć, a dopiero potem wyczyść `trial`. Każde wyjście przechodzi przez `back()`, także „Wstecz”, bo `switchTo()` woła `Misja.turn()`. Nowe pole ustawień w trybie dopisz do jego `mission()`.
- **Ukryta tonacja.** Do zrobienia lub pominięcia quizu nic w `#misja` nie może zależeć od tonacji: ani tekst, ani kolor, ani krajobraz.
- **Nagroda.** Gdy ostatnie zadanie dostaje `done`, `leave()` zapisuje `gift` i woła `Tonacje.finished()`. Dodatek jest jeden na plan. Przy pełnym miejscu `gift` zostaje `false`, a trasa mówi, że miejsce jest pełne. „Wyczyść planetę” nie rusza misji.
- **Trasa.** `render()` liczy położenie przystanków: w pionie z góry na dół, od 700 px szerokości w poziomie od lewej do prawej (`data-wide`). Stan zadania jest zawsze w tekście.

## Labirynt (v22.1 / S1b)

Kafelek `#mazeTab` otwiera `#mazeApp` przez `switchTo('maze')`. Tytuł „Labirynt” jest na górnym pasku. Skrypt oznaczony komentarzem `maze-s1a.js` w `index.html` udostępnia `window.Labirynt.version === 'S1b'`. Wejście wywołuje `enter()`, a `leave()` zatrzymuje odsłuch i zamyka pełny ekran.

Przy pierwszym wejściu w trybie `full` blok `#mazeTransport` jest zwinięty poniżej 900 px szerokości i rozwinięty od 900 px. Tryb `step` otwiera go przy wejściu i przy zmianie trybu. Przycisk `#mazeTransportToggle` wywołuje `setTransport()` bez przerywania odsłuchu.

Przycisk `#mazeFsBtn` wywołuje `setFullscreen()`. Nakładka `#mazeApp.mz-fullscreen` ma wysokość `100dvh` (awaryjnie `100vh`), a `body.mz-fs-lock` blokuje przewijanie strony. Fullscreen API jest opcjonalne. Ten sam przycisk (wtedy z krzyżykiem) i klawisz Escape zamykają nakładkę. Rysunki w `#mazeFsBtn` i strzałkę w `#mazeTransportToggle` przełącza CSS według `aria-pressed` i `aria-expanded`, więc nie podmieniaj tekstu tych przycisków w skrypcie. Rozwinięty `#mazeTransport` leży pod planszą (`order:1`; w DOM i kolejności Tab jest przed nią) i przykleja się do dołu okna, więc przewijanie do nuty w `showStep()` nie przesuwa jego przycisków. `--mz-bar-height` (wysokość paska + 6 px) rezerwuje to miejsce w `scroll-margin` nuty. Większy margines przewijałby stronę poza koniec planszy i pasek znów by się przesuwał. Stała szerokość `#mazeIndex` trzyma strzałki w miejscu przy przejściu z 9 na 10, a `#pianoNotice` stoi w Labiryncie u góry okna, żeby nie zasłaniać paska. Rodzice `#mazeTransport` nie mogą mieć `overflow:hidden`, bo pasek przestałby się przyklejać. Dla 8 i 10 pięciolinii `.mz-viewport` pozwala przewijać długą planszę.

Funkcja `layout(lanes, range)` dobiera skok pięciolinii do zakresu. Dla `staff` wynosi on `10 × sp`, dla `ledger1` `12 × sp`, a dla `ledger2` `184`. Walidator `validateMaze()` wymaga odległości odcinka ścieżki od środka każdej obcej główki `>= 2.4 × rx`. Generator dolicza 16 punktów kary za każde przecięcie laski lub linii dodanej.

`renderBoard()` rysuje 4, 6, 8 lub 10 pięciolinii oraz oba klucze u góry i tę samą parę obróconą o 180° na dole. Zmiana klucza zachowuje planszę. Po obrocie o 180° `snapshot()` odwraca kolejność ścieżki, a `pitch()` zmienia znak przesunięcia diatonicznego względem środka pięciolinii.

`pathMode` wybiera pełną linię (`full`) lub tryb „Krok po kroku” (`step`). Zmiana kroku ukrywa nazwę odsłoniętą przez „Pokaż nazwę”. `listen(single)` dla kroku używa `sharedAudio.playSingle(midis[0], 'Maze', duration, failed)`. Dla całej trasy najpierw wywołuje `sharedAudio.prepareSession(midis, 'Maze', {failed})`, potem planuje nuty przez `schedulePianoNote()` z `isLH = null`. Funkcja `screenLock()` wywołuje `syncScreenLock()` przy zmianach stanu odsłuchu i pulsu.

**Sam metronom.** `#mazePulse` i `#mazeFsPulse` włączają `pulse()`: po `prepareSession([], 'Maze', {failed})` pętla planuje przez `scheduleClick()` jedno uderzenie bez akcentu na nutę w tempie z suwaka, według zegara audio, bez odliczania i końca. Puls nie zmienia zaznaczonej nuty i nie przewija. `move()`, `choose()`, „Pokaż nazwę”, pasek i pełny ekran go nie przerywają, a zmiana `bpm` działa od następnego niezaplanowanego uderzenia. Kończy go `stopPlayback()` (odsłuch, nowy labirynt, obrót, inne ustawienie, pomoc i okno ustawień, wyjście, ukrycie strony) albo przejęcie sesji `sharedAudio`. `isPlaying()` obejmuje puls, więc ekran nie gaśnie. Stanu nie zapisuje się. Pole `metronome` („Metronom przy odsłuchu”) dotyczy tylko odsłuchu.

## Interwały

Kafelek `#ivTab` otwiera `#ivApp` przez `switchTo('intervals')`. Kod jest w skrypcie `interwaly.js`, a `window.Interwaly` udostępnia `enter()`, `leave()` i `stop()`. Zadanie i postęp rundy żyją w pamięci do zamknięcia strony, do `localStorage` trafiają tylko ustawienia.

- **Poziomy** `set.level`: 1 same liczby (domyślny), 2 białe klawisze z postacią, 3 ze znakami, 4 wszystkie postacie. Postacie dostępne dla liczby podaje `formsOf()`, liczbę półtonów `size()`. Bez podwójnych znaków, prymy zmniejszonej i sekundy zmniejszonej. Eis, his, ces i fes są tylko na poziomie 4 i tylko jako druga nuta (`START`). Style od poziomu 2 zależą od `data-level` na `#ivApp`. Poziom 1 ma własne `whiteTask()` i `drawKeys()`; zmiany wyższych poziomów nie mogą go naruszyć.
- **Zadanie** `q` tworzy `make()`. Na poziomie 1 rozmiar i kierunek mają równą szansę, potem losuje się nuta z zakresu klucza. Od poziomu 2 `formTask()` losuje kierunek, liczbę (pryma z wagą 1 wobec 2), postać (zwiększona i zmniejszona z wagą 1 wobec 2), a na końcu parę nut z `candidates()`. Pryma czysta jest tylko w „Rozpoznaj” i tylko na białych klawiszach, bez znaków. `make()` odrzuca tę samą parę dźwięków dwa razy z rzędu i ten sam interwał w tym samym kierunku trzeci raz z rzędu, w obrębie jednej rundy.
- **Nuta** to `{step, acc}`: położenie jak w `p` „Ruchomych nut” (C razkreślne = 28) i znak (-1, 0 lub 1). Wysokość liczy `midi()`, nazwę dźwięku `letter()` (`H`, `B`, `Es`, `As`), nazwę interwału z postacią nadaje tylko `nameOf()` z obu nut, a odpowiedź ocenia tylko `isRight()`. Klawisz ocenia się po wysokości, więc Dis i Es to ten sam klawisz. Każdy klawisz, także czarny, ma `data-midi`.
- **„Rozpoznaj” od poziomu 2** ma dwa kroki (`q.part`): liczbę i postać. Gdy postać jest jedna (oktawa na poziomach 2 i 3), drugi krok się pomija. Pierwsza pomyłka w postaci pokazuje nieaktywną klawiaturę, druga dodaje półtony; na niskim ekranie poziomym tej klawiatury nie ma. Pomyłki w liczbie i postaci zbierają osobno `wrong` i `wrongF`.
- **Półtony** (`set.semi`, od poziomu 2) rysuje `toneKeys()`: po jednym łuku z numerem na każdy skok na sąsiedni klawisz. Gdy są łuki, klawisze nie mają kółek z numerami. Miejsce na łuki jest z góry w wysokości `#ivArea.semi`. Przełączenie nie zmienia zadania: odświeża klawiaturę i bieżący tekst, dlatego teksty z półtonami trafiają do `say()` jako funkcje. Po wyłączeniu żaden tekst nie podaje liczby półtonów.
- **Nie ujawniaj odpowiedzi.** W „Z polecenia” druga nuta, jej znak, numer i nuty pośrednie są w DOM dopiero po dobrej odpowiedzi. W pozostałych ćwiczeniach nuty pośrednie pojawiają się po drugiej pomyłce w liczbie, a w kroku postaci znikają do odpowiedzi. Numery stoją zawsze pod pięciolinią.
- **Klawiatura.** `range()` liczy klawisze z szerokości `#ivArea`: 9 z żółtym w środku, a przy „Do oktawy” 15 albo 10, gdy byłyby węższe niż 38 px. Od poziomu 2 oba klawisze zadania, także czarne, zawsze mieszczą się w całości, więc żółty bywa poza środkiem. `swap()` zachowuje fokus po przebudowie. Pod czarnymi klawiszami musi zostać miejsce na numer i literę.
- **Dźwięk.** Właściciel sesji to `Interval`. Po zaplanowaniu ostatniej nuty kod od razu wywołuje `finishSession()`. `stop()` anuluje tylko własną sesję, także oczekującą; wywołują go każdy nowy dźwięk i zadanie, zmiana ustawień, `openGuide()` i `leave()`. Awaria audio nie blokuje ćwiczenia; `#ivSound` pokazuje „Dźwięk niedostępny” do pierwszego udanego dźwięku. `enter()` przenosi `#pianoNotice` do `#ivAct`, a `leave()` z powrotem do `body`.
- **Niski ekran poziomy** (`max-height:520px`) mieści całe zadanie bez przewijania od 667×375. Po zmianie tekstów sprawdź najdłuższy komunikat i najdłuższe polecenie („Zagraj septymę zmniejszoną w górę”) w tym rozmiarze.

## Rytm

Kafelek `#rhythmTab` otwiera `#ryApp` przez `switchTo('rhythm')`. Kod jest w skrypcie `rytm.js`, a `window.Rytm` udostępnia `enter()`, `leave()`, `stop()`, `isPlaying()` i `spare()`. Tryb tylko wyświetla i odtwarza ćwiczenie: nie słucha, nie ocenia i nie reaguje na stukanie. Ćwiczenie żyje w pamięci do zamknięcia strony, do `localStorage` trafiają tylko ustawienia.

- **Materiał** składa `make()` z `Studio.getRhRhythmTemplates()` i `Studio.restPatterns()`. Drugiej funkcji używa też `rhythmPlan()`, więc jej zmiana zmienia nuty w „Dwóch rękach” i wymaga podniesienia `codeGenerator`. Ostatni takt jest kadencyjny i bez pauz.
- **Zapis** rysuje `draw()`: `slotsOf()` daje miejsca w takcie, `plans()` wielkości nut i liczbę taktów w wierszu, a `wide()` dobiera największe nuty dla tabletu i komputera w poziomie. Liczba 320 w `rowsRoom()` to wysokość reszty ekranu przed startem razem z górnym paskiem i dolnym odstępem. Zmierz ją ponownie po każdej zmianie wysokości lub odstępów w tym układzie.
- **Przebieg**. `mode` ma wartość `idle`, `wait`, `play` lub `hear`, a każdy przebieg własny obiekt `run`, więc spóźnione wznowienie audio niczego nie uruchomi. Kończy go tylko `halt()`. Czas liczy `tick()` z zegara audio z poprawką na `outputLatency`.
- **Dźwięk**. Wszystkie źródła powstają od razu po starcie, mają `solo` i są zgłoszone w `sharedAudio.track()`. `hush()` zatrzymuje wyłącznie źródła z `live`. Na poziomie 3 po takcie wstępnym nie ma żadnych źródeł, dlatego `sharedAudio.busy` pyta o `Rytm.isPlaying()`. Bez tego audio zasnęłoby po 12 s i zatrzymało zegar.
- **Przyklejony dół**. `#ryAct` trzyma się dolnej krawędzi okna, a nad nim cyfry odliczania i komunikat po ćwiczeniu. `#ryCard` ma `overflow:clip`, bo `hidden` wyłączyłoby przyklejanie. `reveal()` przewija tylko przy wejściu w nowy wiersz i tylko wtedy, gdy dalszych wierszy nie widać w całości.
- **Fokus** po kliknięciu zostaje na przycisku, bo wspólna obsługa `click` w `main.js` pomija `#ryApp`. Spacja i Enter działają wyłącznie na przycisk z fokusem.

## Testy dobrane do zmiany

| Zmiana | Minimalna kontrola |
| --- | --- |
| Generator | Wygeneruj kilka przykładów dla zmienionej reguły i wariantu kontrolnego. Porównaj sumy czasów w taktach obu rąk, zakresy i pauzy. |
| Rytownictwo | Sprawdź gęsty takt ze znakami i belkami na wąskim i szerokim ekranie. |
| Audio | Uruchom po geście użytkownika, zmień tempo, zatrzymaj i wznów. Sprawdź synchronizację oraz ciszę po opuszczeniu widoku. |
| Po kawałku | Przejdź kroki przy 4, 8, 12 i 16 taktach, także na szerokim ekranie z 4 taktami w linijce. Zmień tempo we wstępie i w środku odcinka 5–6. Sprawdź „Jeszcze raz”, „Wstecz”, klawiaturę i wydruk w trakcie kroku. |
| Poznaj nuty | Wybierz własny zestaw, odpowiedz poprawnie i błędnie, zakończ rundę i wróć do trybu. |
| Znajdź klawisz | Rozegraj rundę „Jedna nuta” i „Cztery nuty” z pomyłkami w każdym kluczu, także ze znakami. Otwórz pomoc i ustawienia w przerwie po dobrej odpowiedzi. Sprawdź przesuwanie palca, 320×568, 667×375 i powrót do „Nazwij nutę”. |
| Interwały | Rozegraj rundę każdego ćwiczenia z pomyłkami, w obu kluczach, na poziomie 1 i na zmienionym. Sprawdź numery, półtony, 10 i 15 klawiszy, ciszę po „Dalej” i wyjściu oraz 667×375. |
| Rytm | Zagraj ćwiczenie do końca na każdym poziomie, w tym poziom 3 w 2/4 przy tempie 50. Sprawdź sumy taktów, ciszę po „Zatrzymaj”, „Wstecz” i pomocy, przewijanie wierszy przy 320×568 oraz 1280×800 bez przewijania. |
| Tonacje | Obróć planetę, zmień tryb, rozegraj rundę z pomyłkami i sprawdź cztery rodzaje układu. Porównaj DOM dwóch pytań poza pięciolinią. |
| Krótkie przejścia | Wejdź i wróć w każdym trybie i w quizie, także „Wstecz”. Przełączaj szybko z obrotem ekranu: na końcu nie ma `.motionVeil`, jest jeden `#theory` i żadnej trwającej animacji. Odpowiedz w trakcie wsuwania nuty. Powtórz przy ograniczeniu animacji i bez „Animacji postaci”. |
| Planeta, która ożywa | Ukończ ćwiczenie na każdy sposób z tabeli i zatrzymaj każde tuż przed końcem. Sprawdź powtórkę tego samego ćwiczenia, „Rozpoznaj tonację”, czwarte ukończenie, „Losuj”, uszkodzony zapis i czyszczenie. Obejrzyj pełną planetę w dur i moll w czterech układach oraz quiz bez dodatków. |
| Misja na dziś | Porównaj plan 60 dni z osobnym wyliczeniem. Z każdego z 8 zadań wyjdź przez „Dalej”, „Pomiń”, ikonę planety i „Wstecz” przy niestandardowych ustawieniach, porównaj `localStorage` i pola; przeładuj stronę w środku zadania. Sprawdź pominięcia, jeden dodatek, pełne miejsce, północ, uszkodzony zapis, DOM trasy przed quizem dla dwóch tonacji, klawiaturę oraz układ od 320×568 do 1280×800. |
| Ustawienia | W każdym z 7 widoków otwórz panel i zamknij go przez „Gotowe”, Esc, „Wstecz” i dotknięcie obok przy 360 px. Zmień opcję: panel, fokus i przewinięcie zostają, a skrót na pasku się zmienia. Przekrocz 1000 i 1180 px przy otwartym panelu. Przeładuj stronę i sprawdź starszy zapis. W „Dwóch rękach” i „W ruchu” sprawdź oba widoki, każdą grupę, kartę zmian, „Przywróć zwykłe” i „Cofnij”. |
| Klasa | Zmień klasę w „Dwóch rękach”, „W ruchu”, „Rytmie” i oknie misji, także przy własnej klasie jednego i obu trybów. Sprawdź planetę, „Graj”, 6/8 przy obniżeniu klasy, zapisy sprzed wspólnej klasy oraz misję przed pierwszym zadaniem, po nim i następnego dnia. |

## PWA — procedura wydania

`index.html` rejestruje `./sw.js` w zakresie `./` przez HTTPS lub lokalnie na localhost/127.0.0.1. Otwarcie przez `file:` pomija rejestrację i usuwa odnośnik do manifestu.

1. Przy wydaniu aplikacji nadaj `CACHE_NAME` w `sw.js` nową, unikalną wartość (obecnie `avista-v23-ustawienia-1-salamander-audio`). Sprawdź względne ścieżki w `manifest.webmanifest`, `icons/` i `PRECACHE`. Dla nowych zasobów potrzebnych offline zapewnij też obsługę żądań w `fetch`. Siedem pozycji `PRECACHE` nie obejmuje MP3 ani pism, które są częścią `index.html`.
2. Sprawdź dostępność każdego wpisu `PRECACHE`. Instalacja używa `cache.addAll()`, więc brak pliku może zablokować aktualizację. Przy wdrożeniu udostępnij zasoby przed nowym workerem lub razem z nim.
3. Na środowisku testowym sprawdź czystą instalację i aktualizację z poprzedniej wersji bez ręcznego czyszczenia danych. Po `skipWaiting()` i aktywacji worker usuwa tylko pamięci podręczne z prefiksem `avista-` z wyjątkiem aktualnego `CACHE_NAME` i `AUDIO_CACHE`. Zachowuje także wszystkie cache bez prefiksu `avista-` i wywołuje `clients.claim()`. Uwzględnij inne aplikacje na wspólnym hoście.
4. Odśwież online i potwierdź nową treść oraz zachowanie preferencji. Następnie odłącz sieć, otwórz ponownie aplikację i uruchom ćwiczenie. Nawigacja i HTML używają `networkFirstIndex()` (zapisuje tylko odpowiedzi dla adresu zakresu i `index.html`, także z parametrami; inna nawigacja bez sieci dostaje własny plik z pamięci podręcznej albo aplikację), a manifest i ikony z `CACHE_FIRST` korzystają z `cacheFirst()`.
