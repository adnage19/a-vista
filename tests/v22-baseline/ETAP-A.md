# Etap A · uzupełnienie pomiaru v21.1

Punkt odniesienia to d7d5547e4218ce66ea3d09e06b59e13054381add. Wyniki w base-results.json i stress-results.json, summary.json, findings.json, signals.json, references.json i pozostałe pierwotne JSON zachowują dane pierwszego pomiaru. RAPORT.md opisuje oryginalną definicję cross. Poniższe rozdzielenie obowiązuje w kolejnych porównaniach.

## Odstęp rąk

W każdym przecięciu przedziałów [tick, tick + dur16) dwóch brzmiących zdarzeń, także akordów, mierzymy minimum RH minus maksimum LH osobno dla MIDI i step. Brak wspólnego czasu i pauza nie tworzą obserwacji. Zderzenie lub skrzyżowanie MIDI ≤ 0 jest błędem midiCollision. Odległość diatoniczna < 2 jest sygnałem belowThird. Obie miary są niezależne. Pierwotne cross odpowiadało drugiemu kryterium.

| Zestaw | Tryb | Pary | Min. półtonów | Min. kroków | Błędy MIDI | Poniżej tercji | Dawne cross |
|---|---|---:|---:|---:|---:|---:|---:|
| Baza | accomp | 13165 | 3 | 2 | 0 | 0 | 0 |
| Baza | mixed | 8019 | 3 | 2 | 0 | 0 | 0 |
| Baza | dialogue | 2387 | 3 | 2 | 0 | 0 | 0 |
| Obciążenie | accomp | 7808 | 3 | 2 | 0 | 0 | 0 |
| Obciążenie | mixed | 5175 | 3 | 2 | 0 | 0 | 0 |
| Obciążenie | dialogue | 1653 | 3 | 2 | 0 | 0 | 0 |

spacing.json zawiera wyniki dla każdego seedu. Przy pomiarze odtworzono tylko potrzebne partytury i potwierdzono zgodność 1380 skrótów z archiwum. Czasy pochodzą z pierwotnej próby.

## Korpus kontrolny

holdout.json zawiera 270 wejść o seedach 220000001–220000270. Po 15 na parę klasa–tryb, 45 na klasę, 90 na tryb. Uwzględniono 30 tonacji, wszystkie metra w dostępnych klasach, 4 długości, 3 style, 5 ustawień rytmu, 6 faktur, 5 ustawień odmiany i 3 gapMode. holdout.cjs dobiera parametry osobnym strumieniem 220022 i sprawdza rozłączność. Zamrożono same wejścia. Nie uruchamiać ich w pętli strojenia, nie dobierać na nich progów. Po zamrożeniu kandydata porównać obie wersje na identycznych wejściach. Jeśli wyniki posłużą później do strojenia, kolejna niezależna ocena wymaga nowej próby.

## Propozycja budżetu wydajności

Wszystkie wartości w ms na jedno generateExercise, w kolejności mediana / p95 / max. Budżet stanowi zaokrąglony próg kontroli regresji. Dla małych median dopuszcza około 1–2 ms wahań. Dla drogich ogonów p95 zostawia około 20% zapasu. Maksima poniżej są osobnymi ograniczeniami bezwzględnymi.

| Zestaw | Tryb | Pomiar | Proponowany limit |
|---|---|---|---|
| Baza | accomp | 3,26 / 14,23 / 28,90 | 5 / 18 / 50 |
| Baza | mixed | 5,76 / 22,28 / 793,29 | 8 / 28 / 900 |
| Baza | dialogue | 0,87 / 18,38 / 773,00 | 2 / 23 / 900 |
| Obciążenie | accomp | 12,91 / 26,83 / 33,16 | 16 / 33 / 60 |
| Obciążenie | mixed | 25,66 / 168,25 / 696,52 | 32 / 200 / 850 |
| Obciążenie | dialogue | 6,60 / 147,48 / 1827,70 | 9 / 180 / 2000 |

Porównywać na tej samej maszynie, Node 24, bez równoległych obciążeń, po 12 próbach rozgrzewki na zestaw. W przyszłych pomiarach wykonać trzy przebiegi i zgłosić przekroczenie mediany lub p95 w co najmniej dwóch. Każde przekroczenie max zapisać z seedem i potwierdzić w izolacji. Przy powtarzalnym przekroczeniu zablokować akceptację wydajnościową. Dodatkowo każdy czas powyżej 250 ms traktować jako ostrzeżenie o opóźnieniu interfejsu. Docelowo dążyć do max 250 ms również w dialogue. Baza już przekracza ten cel. Progi Node nie gwarantują płynności na urządzeniach mobilnych.

## Uruchamianie

Node 24.22.3 bez zależności npm. Z katalogu tests/v22-baseline uruchom `node one.cjs 21212` dla pojedynczej próby albo `node spacing.test.cjs` dla syntetycznych granic odstępu. `node spacing.cjs` ponownie oblicza wyłącznie odstępy na zbiorach base i stress. `node holdout.cjs` odtwarza listę wejść bez generowania partytur. W celu zachowania archiwum pełne przebiegi opisane w RAPORT.md wykonuj w kopii katalogu z AVISTA ustawioną na bezwzględną ścieżkę do czystego repozytorium bazowego. Domyślna ścieżka w tej gałęzi to ../.. względem skryptu. source.cjs weryfikuje identyfikator pliku index.html z v21.1, ponieważ ekstrakcja używa przypiętych offsetów. Zmiana kodu produkcyjnego wymaga osobnego dostosowania ekstrakcji. Nie uruchomiono etapu B.
