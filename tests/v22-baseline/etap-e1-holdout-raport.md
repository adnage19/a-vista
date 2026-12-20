# A vista · Etap E1 · Audyt v22-rc

**NO-GO.** W próbie kontrolnej pozostał jeden niedozwolony skok basu w klasie II. Wersja A również go zawiera. Zgodnie z twardą bramką E1 wystarcza to do zatrzymania kandydata B. Ponadto w dwóch grupach akompaniamentu powtarzają się przekroczenia progów z Etapu A. Wersja B zachowuje wszystkie wyniki D1.1. Arkusz jest materiałem diagnostycznym, bez zgody na przejście do E2 ani na wydanie.

A oznacza v21.1 (`d7d5547`), B oznacza v22-rc (`2f74b3b`). Pomiary dotyczą zamrożonej pary. Nie zmieniano generatora ani ocen po otwarciu próby. Kolejna niezależna ocena po ewentualnym dostrojeniu wymaga nowej próby.

## 1. Stan i integralność

Po pobraniu z origin potwierdzono czyste drzewo, main `d7d5547`, feat/v22-d1-1-rh-overlap `ac1484e`, feat/v22-d2-lh-melody-integration `2f74b3b`, chore/v22-etap-a-baseline `b38e5de` i blob `ea6ce3d99e2efea60871103d7d84ff43711cf0d1`. Zestawy i runnery skopiowano do `/tmp/avista-e1/`. Dwa oddzielne worktree w stanie detached HEAD to wt-v21 i wt-v22. Plik protocol.json powstał przed skopiowaniem holdoutu. W załączniku jest jego pełna treść.

`git diff --stat d7d5547..2f74b3b` obejmuje tylko index.html (+436, −77). Oba pliki przeszły kompilację 12/12 bloków przez vm.Script. Porównano bufory od początku komentarza modułu do końca jego script, łącznie z opisowym komentarzem note-n1.js. Wartość URI PDF liczono z prefiksem, bez wyświetlania danych.

| Sekcja | Bajty A = B | SHA-256 obu wersji | Porównanie |
| --- | --- | --- | --- |
| pdf | 98780 | `13c7a79e4fb6ef2496902209de19feda5fab4a51aa7ce33dce37b2bfce7be33c` | identyczne |
| glyph | 3600 | `b3ce66daf334905752194fb29fe7879a9a3c2fdda86da970d37bf91a264d71b5` | identyczne |
| music | 13049 | `473916dac6ddce74bb323adb5aa68ee54d12a388c210377a5633ec66229c72f2` | identyczne |
| engrave | 30893 | `5824b034430720fe7908c66eef796be54228c5dfb2c27de39b368a99712a2e28` | identyczne |
| note-n1 | 68195 | `f26bcdcbee5a808246982f71494c4605cb3657576e2e92d19579dd3f7a14361c` | identyczne |
| maze-s1a | 21626 | `53720bc9636aa617b5b2338561f7b43762e2ca02b437909dd8c0919457d1d33b` | identyczne |

## 2. Bramki techniczne i replay

Replay porównuje dwa osobne wywołania tego samego commitu po resecie RNG. SHA-256 obejmuje pełny JSON ćwiczenia. Łącznie B **2220/2220** (1080 + 300 + 480 + 270 + 90), holdout A **270/270**. Odtworzone w E1 dane rozwojowe A dodatkowo zgadzają się z 1380/1380 archiwalnych skrótów. Niezmieniony run-lh-melody-d1.1.cjs zakończył się PASS 480, w tym 480/480 SHA-256 i 480/480 deepEqual expected, oraz przeszedł przypadki syntetyczne. Sprawdzono też spacing.test.cjs i kontrole validate.cjs na A.

Każde pole w poniższej grupie sprawdzono oddzielnie. Zera podano grupowo, aby uwidocznić wyjątki. Liczby w tabeli dotyczą zdarzeń. W kolumnie „pozostałe” każdy licznik osobno wynosi zero. Train ma oddzielną bramkę porównawczą.

– **Wspólne** obejmują exception, empty, emptyAttack, NaN, nonfinite, sum, ticks, bars, rest, pitch, invalidAccidental, range, lhWindow, five, finger, path i slur. Osobno ujęto leap, midiCollision, belowThird i ryzyko legato.

– **LH** obejmuje ponadto role, bar role, params, texture, shape, harmony, span, cross relation, final V7, inner V7, upper V7, tonic, ending, hairpin i rhythm. Dla próby świeżej adapter wywołał play() z run-lh-melody.cjs wraz z validate oraz niezmienioną funkcję rhythm() pobraną z D1.1. Zastosowano okno melodii LH z D1, w tym ograniczenie dla figuracji. Każda asercja przeszła w obu korpusach LH.

| Próba | Replay | leap | MIDI ≤0 | < tercji | Ryzyko legato | Pozostałe | doubleSharpTonal¹ |
| --- | --- | --- | --- | --- | --- | --- | --- |
| A accomp | 90/90 | 0 | 0 | 0 | 0 | 0 | 27 |
| B accomp | 90/90 | 0 | 0 | 0 | 0 | 0 | 31 |
| A mixed | 90/90 | 4 | 0 | 0 | 0 | 0 | 18 |
| B mixed | 90/90 | 1 | 0 | 0 | 0 | 0 | 18 |
| A dialogue | 90/90 | 0 | 0 | 0 | 0 | 0 | 8 |
| B dialogue | 90/90 | 0 | 0 | 0 | 0 | 0 | 8 |
| B świeża LH | 90/90 | 0 | 0 | 0 | 0 | 0 | 30 |
| base B accomp | 360/360 | 0 | 0 | 0 | 0 | 0 | 134 |
| base B mixed | 360/360 | 0 | 0 | 0 | 0 | 0 | 113 |
| base B dialogue | 360/360 | 0 | 0 | 0 | 0 | 0 | 51 |
| stress B accomp | 100/100 | 0 | 0 | 0 | 0 | 0 | 556 |
| stress B mixed | 100/100 | 0 | 0 | 0 | 0 | 0 | 442 |
| stress B dialogue | 100/100 | 0 | 0 | 0 | 0 | 0 | 236 |
| B D1.1 | 480/480 | 0 | 0 | 0 | 0 | 0 | 546 |

¹ Informacja o prawidłowych podwójnych krzyżykach. Puste issues nie wystarczało do zaliczenia. Sprawdzono też flags.belowThird, m.risk i niezależnie odtworzono odstępy na wspólnych odcinkach czasu oraz ruch palców. W 1380 przypadkach rozwojowych A odtworzono 10 naruszeń leap w mixed, w B pozostało 0. Zastrzeżenia do train są poniżej.

### Wysoki priorytet · niespełniony limit skoku

| Seed holdout mixed | Takt docelowy LH | Skok A | Limit | Wynik B |
| --- | --- | --- | --- | --- |
| 220000071 | 4 | 8 | 4 | 8, błąd |
| 220000080 | 16 | 5 | 4 | w limicie |
| 220000089 | 16 | 7 | 4 | w limicie |
| 220000134 | 4 | 5 | 4 | w limicie |

**220000071**, es-moll naturalna, klasa II, 3/4, 4 takty, pulse, dyads, imitacja D–D–A–A. LH kończy takt 1 na kroku 25, w takcie 2 pauzuje, w takcie 3 gra 24 (MIDI 53), w takcie 4 od tick 0 gra 16 i 20 (39 i 46). Między taktami 3 i 4 nie ma pauzy. bassJump daje max(8,4) = 8. Dotyczy 1/90 mixed i 1/270 holdoutu B.

W index.html B, smoothVoice (3607–3646), wybór przedostatniego ataku wymaga obu skoków w limicie. Dla dolnej krawędzi trzeba jednocześnie p ≥ 21 po 25 i p ≤ 20 przed 16. Zbiór jest pusty jeszcze przed filtrem harmonicznym. Zmiana oktawy finału działa tylko dla pojedynczej toniki. Przy dwudźwięku pozostaje niedozwolony skok. W osobnym zadaniu warto planować dojście wraz z pełnym akordem końcowym i sprawdzać obie krawędzie po scaleniu. W E1 nie wprowadzono poprawki.

## 3. Niezależna kontrola train

Kolejno podano żądania, wykazany brak legalnej ścieżki, sukces, wykonalne nieudane i nierozstrzygnięte. Sprawdzono wysokości i ciągłość melodii po scaleniu, także przez kreskę. Dla accomp potwierdzono drogę niezależnym przeszukaniem stanów, dla LH przez reachable na faktycznej siatce. W mixed i dialogue porównano także tożsamość nasion. Żaden sukces A nie zmienił się w brak B.

| Próba | Żądane | Brak ścieżki | Udane | Wykonalne nieudane | Nierozstrzygnięte |
| --- | --- | --- | --- | --- | --- |
| A accomp | 9 | 0 | 9 | 0 | 0 |
| B accomp | 9 | 0 | 9 | 0 | 0 |
| A mixed | 9 | 0 | 8 | 1 | 0 |
| B mixed | 9 | 0 | 8 | 1 | 0 |
| A dialogue | 9 | 0 | 9 | 0 | 0 |
| B dialogue | 9 | 0 | 9 | 0 | 0 |
| B świeża LH | 20 | 0 | 20 | 0 | 0 |
| base B accomp | 36 | 0 | 36 | 0 | 0 |
| base B mixed | 36 | 0 | 34 | 2 | 0 |
| base B dialogue | 36 | 0 | 36 | 0 | 0 |
| stress B accomp | 85 | 0 | 85 | 0 | 0 |
| stress B mixed | 85 | 0 | 83 | 2 | 0 |
| stress B dialogue | 85 | 1 | 81 | 3 | 0 |
| B D1.1 | 55 | 0 | 55 | 0 | 0 |

**220000134, mixed, A i B.** Ten sam brak przy f-moll harmonicznej, klasie III, 4/4, pulse, D–D–A–A, I–IV–V7–I. Wyliczono ścieżki RH w ostatnich dwóch taktach, zachowując rytm, okno −1..7, skok ≤3, dźwięki akordowe na mocnych punktach i finał na tonice. Świadek to względne stopnie 3, 5, 6, 7 | 7 (od zera), MIDI 70, 73, 76, 77 | 77, palce 2, 3, 4, 5 | 5. W takcie 3 na tick 4→8 występuje Des–E. LH ma kroki 16, 18 | 17+21, jak w B. W A krok 18 zastępuje drugie 16 w tym samym rytmie, aby usunąć również błąd skoku. Sprawdzono w pamięci na obu wersjach wszystkie bramki audit, belowThird oraz ryzyko. Jest to dowód wykonalności bez zmiany seedu. Nie zaliczono go jako sukcesu generatora.

W korpusach rozwojowych identyczne braki A i B dotyczą ośmiu ćwiczeń. Świadkowie B w tabeli podają absolutne kroki step w zmienionych taktach. Zachowano pozostałe ataki, progresję, rytm, role i ewentualną imitację. Sprawdzono akordy na akcentach i końcach zwykłych motywów dialogowych, ponownie wyliczono palce i zweryfikowano skoki, odstęp, ryzyko i faktyczne VI–VII. Dane powstały w kopiach pamięciowych, poza obliczaniem wyników i replay.

| Seed | Ręka | Takty od 1 | Świadek |
| --- | --- | --- | --- |
| 21524 | RH | 5–6 | 34 36 / 37 35 34 |
| 22010 | RH | 3 | 30 29 |
| 90083 | RH | 6–7 | 33 35 / 36 33 |
| 90084 | RH | 9–10 | 37 35 / 36 34 |
| 90119 | RH | 7 | 39 37 po 38 |
| 90120 | LH | 9–10 | 22 24 / 25 23 |
| 90228 | RH | 3–4 | 35 33 / 34 32 |

**90057, dialogue.** Przy utrzymaniu siatki i przydziału głosów w imitacji dis-moll III dolna tonika to krok 22. Z okna −1..7 i sufitu 27 pozostaje LH −1..5, bez pary −2/−1 ani 5/6. Ten sam limit dotyczy dux i comes w RH, bo mają być odtwarzalne przez LH. W RH poza imitacją są tylko finałowa tonika i cztery jednotonowe kontrapunkty w taktach 2, 6, 10, 14, po których RH pauzuje. Jedyna możliwość to wejście na 6 po 5 w dux. Wtedy koniec comes na 5 brzmi przez ćwierćnutę przeciw 6 w RH, tworząc klasę diatoniczną 1 modulo 7. Na tak długiej nucie kontrapunkt dopuszcza tylko 0, 2, 4, 5. Zatem żadna legalna para nie pozostaje. Wniosek nie dotyczy zmiany siatki lub ról.

## 4. Holdout i świeża próba · wyniki muzyczne

Każdy tryb ma 90 ćwiczeń po 15 na klasę. Holdout obejmuje 220000001–220000270. Osobna próba LH obejmuje 220000301–220000390. Nie włączono jej do holdoutu. Procenty zbiorcze wynikają z sum liczników i mianowników. Myślnik oznacza brak mianownika. S/T/K to sekundy, tercje, kwarty lub większe. ZT/ZK to zwroty po tercji i po co najmniej kwarcie. R3 i ABAB liczą ćwiczenia z serią ≥3 i z oscylacją ≥4. P5, P8, starcia są sygnałami do odsłuchu, także przy celowych septymach.

| Grupa | S/T/K/ZT/ZK % | R3 / ABAB | Dokł. / rozp. / okazje | hints % | Pozycje / potencj. zbędne / zmiany palca | P5 / P8 / starcia |
| --- | --- | --- | --- | --- | --- | --- |
| A holdout łącznie | 43,7 / 29,7 / 20,7 / 58,3 / 66,2 | 17 / 138 | 11 / 65 / 283 | 34,9 | 3129 / 197 / 10 | 26 / 64 / 23 |
| B holdout łącznie | 44,4 / 31,6 / 18,7 / 54,5 / 65,4 | 10 / 98 | 18 / 79 / 283 | 41,5 | 3153 / 205 / 10 | 29 / 71 / 26 |
| A accomp | 57,5 / 23,1 / 13,9 / 59,3 / 63,1 | 7 / 66 | 4 / 35 / 90 | 31,7 | 1410 / 108 / 1 | 17 / 41 / 12 |
| B accomp | 59,5 / 28,3 / 8,3 / 48,3 / 55,6 | 0 / 26 | 11 / 49 / 90 | 37,8 | 1455 / 124 / 0 | 20 / 47 / 16 |
| A mixed | 43,8 / 28,6 / 20,9 / 55,7 / 66,8 | 4 / 39 | 2 / 19 / 85 | 35,9 | 1163 / 76 / 6 | 9 / 23 / 11 |
| B mixed | 43,8 / 28,6 / 20,9 / 55,7 / 66,8 | 4 / 39 | 2 / 19 / 85 | 42,1 | 1150 / 72 / 6 | 9 / 24 / 10 |
| A dialogue | 27,4 / 38,8 / 28,4 / 59,8 / 67,8 | 6 / 33 | 5 / 11 / 108 | 39,3 | 556 / 13 / 3 | 0 / 0 / 0 |
| B dialogue | 27,4 / 38,8 / 28,4 / 59,8 / 67,8 | 6 / 33 | 5 / 11 / 108 | 47,4 | 548 / 9 / 4 | 0 / 0 / 0 |
| B świeża LH | 59,0 / 27,3 / 9,2 / 50,5 / 65,7 | 2 / 24 | 3 / 36 / 95 | 35,0 | 1226 / 82 / 0 | 7 / 20 / 8 |

### Otwarcia, powroty i łuki

Otwarcie to pierwszy stopień melodii w utworze. Liczby otwarć dotyczą I / III / V / innych stopni. Dla kategorii podano liczebności. Miarą powrotu jest para dwutaktowych okien w głosie melodycznym. Odsetki liczą dopasowania wśród okazji.

| Grupa | Otwarcia klasa I | Otwarcia II–VI | Dokł. % | Rozp. % | Łuki 1–2 / 3–4 / inne | Legato % | Ryzyko bez filtra legato | hints / nuty |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| A accomp | 8 / 3 / 4 / 0 | 43 / 16 / 16 / 0 | 4,4 | 38,9 | 467 / 0 / 0 | 46,2 | 6 | 1720 / 5427 |
| B accomp | 10 / 2 / 3 / 0 | 20 / 26 / 29 / 0 | 12,2 | 54,4 | 339 / 61 / 0 | 46,6 | 4 | 2061 / 5450 |
| A mixed | 11 / 3 / 1 / 0 | 32 / 19 / 24 / 0 | 2,4 | 22,4 | 526 / 0 / 0 | 53,3 | 5 | 1534 / 4270 |
| B mixed | 11 / 3 / 1 / 0 | 32 / 19 / 24 / 0 | 2,4 | 22,4 | 526 / 0 / 0 | 53,3 | 3 | 1796 / 4270 |
| A dialogue | 1 / 9 / 5 / 0 | 25 / 26 / 24 / 0 | 4,6 | 10,2 | 575 / 0 / 0 | 76,3 | 3 | 1135 / 2888 |
| B dialogue | 1 / 9 / 5 / 0 | 25 / 26 / 24 / 0 | 4,6 | 10,2 | 575 / 0 / 0 | 76,3 | 1 | 1370 / 2888 |
| B świeża LH | 15 / 0 / 0 / 0 | 75 / 0 / 0 / 0 | 3,2 | 37,9 | 350 / 64 / 0 | 48,4 | 2 | 1902 / 5429 |

W repozytorium nie ma kompletnej historycznej formuły rozpoznawalności B i zbędnego przeniesienia C. Zachowano okna B, a przed pomiarem zapisano jawne przybliżenia oparte na porównaniu ataków z C i możliwości utrzymania palca w pozycji. Te liczby porównują A i B według jednej miary E1. Nie należy utożsamiać ich z nieudokumentowanym progiem historycznym. Wzrost hints oznacza więcej cyfr w trybie wskazówek, niezależnie od wydruku pełnego palcowania.

### Rozkłady po ćwiczeniach

W komórkach podano medianę / p90 / p95 / max. Wiersze procentowe pomijają ćwiczenia bez mianownika. Miary ruchu i powrotów obejmują melodię, a liczniki ergonomii obie ręce. Dla powrotów podano też odsetek na ćwiczenie, dlatego 16 taktów może mieć więcej niż jedną okazję.

| Miara | A accomp | B accomp |
| --- | --- | --- |
| Sekundy % | 57,5 / 72,7 / 76,9 / 88,9 | 60,0 / 74,1 / 77,1 / 88,9 |
| Tercje % | 23,3 / 39,3 / 44,1 / 50,0 | 28,6 / 41,7 / 46,2 / 55,6 |
| Kwarty+ % | 13,6 / 28,1 / 35,7 / 54,5 | 6,9 / 16,7 / 22,6 / 36,7 |
| Zwrot po tercji % | 58,6 / 100,0 / 100,0 / 100,0 | 50,0 / 100,0 / 100,0 / 100,0 |
| Zwrot po kwarcie+ % | 60,0 / 100,0 / 100,0 / 100,0 | 51,9 / 100,0 / 100,0 / 100,0 |
| Seria jednej nuty | 2,0 / 2 / 3 / 3 | 2,0 / 2 / 2 / 2 |
| ABAB w nutach | 4,0 / 5 / 5 / 7 | 0,0 / 4 / 4 / 5 |
| Dokładne % | 0,0 / 0,0 / 0,0 / 100,0 | 0,0 / 50,0 / 100,0 / 100,0 |
| Rozpoznawalne % | 0,0 / 100,0 / 100,0 / 100,0 | 50,0 / 100,0 / 100,0 / 100,0 |
| Łuki 1–2 | 6,0 / 8 / 9 / 11 | 4,0 / 8 / 8 / 8 |
| Łuki 3–4 | 0,0 / 0 / 0 / 0 | 0,0 / 3 / 3 / 4 |
| Legato % | 51,3 / 70,9 / 74,2 / 78,3 | 51,5 / 71,4 / 75,0 / 82,6 |
| Ryzyko bez filtra | 0,0 / 0 / 1 / 1 | 0,0 / 0 / 0 / 1 |
| Ryzyko legato | 0,0 / 0 / 0 / 0 | 0,0 / 0 / 0 / 0 |
| Zmiany pozycji | 9,0 / 36 / 61 / 120 | 9,0 / 40 / 63 / 124 |
| Potencjalnie zbędne | 0,0 / 3 / 5 / 10 | 1,0 / 4 / 6 / 12 |
| Zmiany palca | 0,0 / 0 / 0 / 1 | 0,0 / 0 / 0 / 0 |
| hints % | 30,7 / 50,0 / 52,4 / 85,0 | 35,9 / 55,6 / 59,6 / 66,7 |

| Miara | A mixed | B mixed |
| --- | --- | --- |
| Sekundy % | 43,4 / 63,6 / 70,0 / 73,9 | 43,4 / 63,6 / 70,0 / 73,9 |
| Tercje % | 29,6 / 51,4 / 58,3 / 100,0 | 29,6 / 51,4 / 58,3 / 100,0 |
| Kwarty+ % | 16,3 / 41,7 / 50,0 / 64,1 | 16,3 / 41,7 / 50,0 / 64,1 |
| Zwrot po tercji % | 50,0 / 83,3 / 100,0 / 100,0 | 50,0 / 83,3 / 100,0 / 100,0 |
| Zwrot po kwarcie+ % | 66,7 / 100,0 / 100,0 / 100,0 | 66,7 / 100,0 / 100,0 / 100,0 |
| Seria jednej nuty | 2,0 / 2 / 2 / 4 | 2,0 / 2 / 2 / 4 |
| ABAB w nutach | 0,0 / 5 / 5 / 6 | 0,0 / 5 / 5 / 6 |
| Dokładne % | 0,0 / 0,0 / 0,0 / 100,0 | 0,0 / 0,0 / 0,0 / 100,0 |
| Rozpoznawalne % | 0,0 / 100,0 / 100,0 / 100,0 | 0,0 / 100,0 / 100,0 / 100,0 |
| Łuki 1–2 | 6,0 / 10 / 12 / 13 | 6,0 / 10 / 12 / 13 |
| Łuki 3–4 | 0,0 / 0 / 0 / 0 | 0,0 / 0 / 0 / 0 |
| Legato % | 58,1 / 78,7 / 80,0 / 83,3 | 58,1 / 78,7 / 80,0 / 83,3 |
| Ryzyko bez filtra | 0,0 / 0 / 0 / 2 | 0,0 / 0 / 0 / 1 |
| Ryzyko legato | 0,0 / 0 / 0 / 0 | 0,0 / 0 / 0 / 0 |
| Zmiany pozycji | 7,0 / 33 / 49 / 99 | 7,0 / 33 / 49 / 98 |
| Potencjalnie zbędne | 0,0 / 2 / 5 / 9 | 0,0 / 2 / 4 / 9 |
| Zmiany palca | 0,0 / 0 / 1 / 2 | 0,0 / 0 / 1 / 1 |
| hints % | 38,2 / 51,4 / 55,1 / 57,9 | 43,8 / 54,8 / 59,0 / 71,4 |

| Miara | A dialogue | B dialogue |
| --- | --- | --- |
| Sekundy % | 26,1 / 52,9 / 57,1 / 100,0 | 26,1 / 52,9 / 57,1 / 100,0 |
| Tercje % | 37,8 / 75,0 / 76,0 / 100,0 | 37,8 / 75,0 / 76,0 / 100,0 |
| Kwarty+ % | 21,4 / 61,5 / 65,2 / 88,9 | 21,4 / 61,5 / 65,2 / 88,9 |
| Zwrot po tercji % | 60,0 / 83,3 / 100,0 / 100,0 | 60,0 / 83,3 / 100,0 / 100,0 |
| Zwrot po kwarcie+ % | 66,7 / 100,0 / 100,0 / 100,0 | 66,7 / 100,0 / 100,0 / 100,0 |
| Seria jednej nuty | 2,0 / 2 / 3 / 3 | 2,0 / 2 / 3 / 3 |
| ABAB w nutach | 0,0 / 4 / 5 / 6 | 0,0 / 4 / 5 / 6 |
| Dokładne % | 0,0 / 0,0 / 50,0 / 100,0 | 0,0 / 0,0 / 50,0 / 100,0 |
| Rozpoznawalne % | 0,0 / 50,0 / 100,0 / 100,0 | 0,0 / 50,0 / 100,0 / 100,0 |
| Łuki 1–2 | 6,0 / 11 / 15 / 18 | 6,0 / 11 / 15 / 18 |
| Łuki 3–4 | 0,0 / 0 / 0 / 0 | 0,0 / 0 / 0 / 0 |
| Legato % | 84,0 / 100,0 / 100,0 / 100,0 | 84,0 / 100,0 / 100,0 / 100,0 |
| Ryzyko bez filtra | 0,0 / 0 / 0 / 1 | 0,0 / 0 / 0 / 1 |
| Ryzyko legato | 0,0 / 0 / 0 / 0 | 0,0 / 0 / 0 / 0 |
| Zmiany pozycji | 4,0 / 17 / 24 / 34 | 4,0 / 17 / 24 / 30 |
| Potencjalnie zbędne | 0,0 / 0 / 1 / 2 | 0,0 / 0 / 1 / 2 |
| Zmiany palca | 0,0 / 0 / 0 / 1 | 0,0 / 0 / 0 / 1 |
| hints % | 38,0 / 64,0 / 75,0 / 100,0 | 50,0 / 73,9 / 83,3 / 100,0 |

| Miara | B świeża LH |
| --- | --- |
| Sekundy % | 57,6 / 71,4 / 77,3 / 88,9 |
| Tercje % | 27,3 / 40,0 / 42,9 / 50,0 |
| Kwarty+ % | 7,7 / 20,7 / 22,4 / 25,8 |
| Zwrot po tercji % | 50,0 / 88,9 / 100,0 / 100,0 |
| Zwrot po kwarcie+ % | 69,0 / 100,0 / 100,0 / 100,0 |
| Seria jednej nuty | 2,0 / 2 / 2 / 3 |
| ABAB w nutach | 0,0 / 4 / 4 / 4 |
| Dokładne % | 0,0 / 0,0 / 0,0 / 100,0 |
| Rozpoznawalne % | 0,0 / 100,0 / 100,0 / 100,0 |
| Łuki 1–2 | 4,0 / 8 / 8 / 8 |
| Łuki 3–4 | 0,0 / 3 / 3 / 4 |
| Legato % | 52,4 / 73,3 / 76,5 / 82,5 |
| Ryzyko bez filtra | 0,0 / 0 / 0 / 1 |
| Ryzyko legato | 0,0 / 0 / 0 / 0 |
| Zmiany pozycji | 8,0 / 30 / 58 / 96 |
| Potencjalnie zbędne | 1,0 / 2 / 3 / 4 |
| Zmiany palca | 0,0 / 0 / 0 / 0 |
| hints % | 37,3 / 51,4 / 56,7 / 66,7 |

### Porównanie pojedynczych rąk

Rozkłady po ćwiczeniach dla rąk obejmują również akompaniament. Kolumny procentowe pokazują medianę / p90 / p95 / max. Wiersze poniżej uzupełniają zbiorcze udziały w tabelach klas.

| A accomp | RH | LH |
| --- | --- | --- |
| Sekundy % | 57,5 / 72,7 / 76,9 / 88,9 | 16,3 / 53,3 / 60,0 / 72,7 |
| Tercje % | 23,3 / 39,3 / 44,1 / 50,0 | 9,1 / 56,7 / 66,7 / 76,1 |
| Kwarty+ % | 13,6 / 28,1 / 35,7 / 54,5 | 31,0 / 66,7 / 72,7 / 85,7 |
| Zwrot po tercji % | 58,6 / 100,0 / 100,0 / 100,0 | 44,1 / 100,0 / 100,0 / 100,0 |
| Zwrot po kwarcie+ % | 60,0 / 100,0 / 100,0 / 100,0 | 50,0 / 100,0 / 100,0 / 100,0 |
| Seria jednej nuty | 2,0 / 2 / 3 / 3 | 2,0 / 4 / 4 / 6 |
| ABAB w nutach | 4,0 / 5 / 5 / 7 | 0,0 / 4 / 5 / 6 |
| Łuki 1–2 | 6,0 / 8 / 9 / 11 | 0,0 / 0 / 0 / 0 |
| Łuki 3–4 | 0,0 / 0 / 0 / 0 | 0,0 / 0 / 0 / 0 |
| Legato % | 86,5 / 93,8 / 100,0 / 100,0 | 0,0 / 0,0 / 0,0 / 0,0 |
| Ryzyko bez filtra | 0,0 / 0 / 0 / 0 | 0,0 / 0 / 1 / 1 |
| Ryzyko legato | 0,0 / 0 / 0 / 0 | 0,0 / 0 / 0 / 0 |
| Zmiany pozycji | 4,0 / 12 / 15 / 24 | 4,0 / 26 / 39 / 107 |
| Potencjalnie zbędne | 0,0 / 2 / 3 / 5 | 0,0 / 2 / 4 / 8 |
| Zmiany palca | 0,0 / 0 / 0 / 1 | 0,0 / 0 / 0 / 0 |
| hints % | 24,8 / 41,9 / 46,2 / 91,7 | 35,2 / 66,7 / 75,9 / 100,0 |

| B accomp | RH | LH |
| --- | --- | --- |
| Sekundy % | 60,0 / 74,1 / 77,1 / 88,9 | 15,7 / 46,7 / 60,0 / 72,7 |
| Tercje % | 28,6 / 41,7 / 46,2 / 55,6 | 8,4 / 53,8 / 71,4 / 80,4 |
| Kwarty+ % | 6,9 / 16,7 / 22,6 / 36,7 | 31,4 / 66,7 / 72,7 / 85,7 |
| Zwrot po tercji % | 50,0 / 100,0 / 100,0 / 100,0 | 45,7 / 100,0 / 100,0 / 100,0 |
| Zwrot po kwarcie+ % | 51,9 / 100,0 / 100,0 / 100,0 | 53,3 / 100,0 / 100,0 / 100,0 |
| Seria jednej nuty | 2,0 / 2 / 2 / 2 | 2,0 / 4 / 4 / 6 |
| ABAB w nutach | 0,0 / 4 / 4 / 5 | 0,0 / 4 / 5 / 6 |
| Łuki 1–2 | 4,0 / 8 / 8 / 8 | 0,0 / 0 / 0 / 0 |
| Łuki 3–4 | 0,0 / 3 / 3 / 4 | 0,0 / 0 / 0 / 0 |
| Legato % | 88,9 / 100,0 / 100,0 / 100,0 | 0,0 / 0,0 / 0,0 / 0,0 |
| Ryzyko bez filtra | 0,0 / 0 / 0 / 0 | 0,0 / 0 / 0 / 1 |
| Ryzyko legato | 0,0 / 0 / 0 / 0 | 0,0 / 0 / 0 / 0 |
| Zmiany pozycji | 3,0 / 13 / 16 / 23 | 5,0 / 27 / 49 / 110 |
| Potencjalnie zbędne | 0,0 / 3 / 3 / 6 | 0,0 / 2 / 3 / 9 |
| Zmiany palca | 0,0 / 0 / 0 / 0 | 0,0 / 0 / 0 / 0 |
| hints % | 33,3 / 50,0 / 57,6 / 71,4 | 35,7 / 70,8 / 75,0 / 100,0 |

| A mixed | RH | LH |
| --- | --- | --- |
| Sekundy % | 45,9 / 65,2 / 66,7 / 73,7 | 22,6 / 55,6 / 63,6 / 100,0 |
| Tercje % | 28,8 / 50,0 / 55,6 / 100,0 | 27,9 / 56,8 / 66,7 / 81,0 |
| Kwarty+ % | 16,0 / 35,9 / 43,5 / 60,7 | 25,0 / 53,8 / 62,5 / 100,0 |
| Zwrot po tercji % | 50,0 / 81,8 / 100,0 / 100,0 | 50,0 / 100,0 / 100,0 / 100,0 |
| Zwrot po kwarcie+ % | 66,7 / 100,0 / 100,0 / 100,0 | 50,0 / 100,0 / 100,0 / 100,0 |
| Seria jednej nuty | 2,0 / 2 / 2 / 4 | 2,0 / 3 / 4 / 5 |
| ABAB w nutach | 0,0 / 5 / 5 / 6 | 0,0 / 4 / 4 / 5 |
| Łuki 1–2 | 4,0 / 8 / 8 / 10 | 1,0 / 2 / 4 / 5 |
| Łuki 3–4 | 0,0 / 0 / 0 / 0 | 0,0 / 0 / 0 / 0 |
| Legato % | 86,7 / 96,2 / 100,0 / 100,0 | 24,2 / 53,8 / 60,0 / 75,0 |
| Ryzyko bez filtra | 0,0 / 0 / 0 / 1 | 0,0 / 0 / 0 / 1 |
| Ryzyko legato | 0,0 / 0 / 0 / 0 | 0,0 / 0 / 0 / 0 |
| Zmiany pozycji | 3,0 / 14 / 18 / 21 | 3,0 / 20 / 36 / 81 |
| Potencjalnie zbędne | 0,0 / 2 / 2 / 4 | 0,0 / 1 / 4 / 6 |
| Zmiany palca | 0,0 / 0 / 1 / 2 | 0,0 / 0 / 0 / 0 |
| hints % | 33,3 / 50,0 / 52,6 / 77,8 | 40,5 / 61,1 / 66,7 / 71,4 |

| B mixed | RH | LH |
| --- | --- | --- |
| Sekundy % | 45,9 / 65,2 / 66,7 / 73,7 | 22,6 / 55,6 / 63,6 / 100,0 |
| Tercje % | 28,8 / 50,0 / 55,6 / 100,0 | 28,6 / 56,8 / 66,7 / 81,0 |
| Kwarty+ % | 16,0 / 35,9 / 43,5 / 60,7 | 25,0 / 53,8 / 62,5 / 100,0 |
| Zwrot po tercji % | 50,0 / 81,8 / 100,0 / 100,0 | 50,0 / 100,0 / 100,0 / 100,0 |
| Zwrot po kwarcie+ % | 66,7 / 100,0 / 100,0 / 100,0 | 51,7 / 100,0 / 100,0 / 100,0 |
| Seria jednej nuty | 2,0 / 2 / 2 / 4 | 2,0 / 3 / 4 / 5 |
| ABAB w nutach | 0,0 / 5 / 5 / 6 | 0,0 / 4 / 4 / 5 |
| Łuki 1–2 | 4,0 / 8 / 8 / 10 | 1,0 / 2 / 4 / 5 |
| Łuki 3–4 | 0,0 / 0 / 0 / 0 | 0,0 / 0 / 0 / 0 |
| Legato % | 86,7 / 96,2 / 100,0 / 100,0 | 24,2 / 53,8 / 60,0 / 75,0 |
| Ryzyko bez filtra | 0,0 / 0 / 0 / 0 | 0,0 / 0 / 0 / 1 |
| Ryzyko legato | 0,0 / 0 / 0 / 0 | 0,0 / 0 / 0 / 0 |
| Zmiany pozycji | 3,0 / 14 / 17 / 21 | 3,0 / 20 / 36 / 81 |
| Potencjalnie zbędne | 0,0 / 1 / 2 / 4 | 0,0 / 1 / 4 / 6 |
| Zmiany palca | 0,0 / 0 / 0 / 1 | 0,0 / 0 / 0 / 1 |
| hints % | 39,8 / 57,1 / 61,5 / 81,5 | 45,5 / 63,6 / 66,7 / 85,7 |

| A dialogue | RH | LH |
| --- | --- | --- |
| Sekundy % | 21,1 / 54,5 / 63,6 / 83,3 | 25,0 / 56,2 / 64,3 / 100,0 |
| Tercje % | 40,0 / 77,3 / 88,9 / 100,0 | 33,3 / 73,3 / 85,0 / 100,0 |
| Kwarty+ % | 22,2 / 66,7 / 75,0 / 100,0 | 23,1 / 66,7 / 76,2 / 100,0 |
| Zwrot po tercji % | 58,6 / 100,0 / 100,0 / 100,0 | 60,0 / 100,0 / 100,0 / 100,0 |
| Zwrot po kwarcie+ % | 65,2 / 100,0 / 100,0 / 100,0 | 71,4 / 100,0 / 100,0 / 100,0 |
| Seria jednej nuty | 1,0 / 2 / 2 / 3 | 1,0 / 2 / 3 / 3 |
| ABAB w nutach | 0,0 / 4 / 4 / 5 | 0,0 / 4 / 4 / 6 |
| Łuki 1–2 | 3,0 / 6 / 8 / 8 | 3,0 / 6 / 8 / 10 |
| Łuki 3–4 | 0,0 / 0 / 0 / 0 | 0,0 / 0 / 0 / 0 |
| Legato % | 100,0 / 100,0 / 100,0 / 100,0 | 78,9 / 100,0 / 100,0 / 100,0 |
| Ryzyko bez filtra | 0,0 / 0 / 0 / 1 | 0,0 / 0 / 0 / 1 |
| Ryzyko legato | 0,0 / 0 / 0 / 0 | 0,0 / 0 / 0 / 0 |
| Zmiany pozycji | 2,0 / 10 / 12 / 17 | 2,0 / 7 / 11 / 20 |
| Potencjalnie zbędne | 0,0 / 0 / 1 / 2 | 0,0 / 0 / 1 / 2 |
| Zmiany palca | 0,0 / 0 / 0 / 1 | 0,0 / 0 / 0 / 0 |
| hints % | 40,0 / 66,7 / 88,9 / 100,0 | 37,5 / 66,7 / 75,0 / 100,0 |

| B dialogue | RH | LH |
| --- | --- | --- |
| Sekundy % | 21,1 / 54,5 / 63,6 / 83,3 | 25,0 / 56,2 / 64,3 / 100,0 |
| Tercje % | 40,0 / 77,3 / 88,9 / 100,0 | 33,3 / 73,3 / 85,0 / 100,0 |
| Kwarty+ % | 22,2 / 66,7 / 75,0 / 100,0 | 23,1 / 66,7 / 76,2 / 100,0 |
| Zwrot po tercji % | 58,6 / 100,0 / 100,0 / 100,0 | 60,0 / 100,0 / 100,0 / 100,0 |
| Zwrot po kwarcie+ % | 65,2 / 100,0 / 100,0 / 100,0 | 71,4 / 100,0 / 100,0 / 100,0 |
| Seria jednej nuty | 1,0 / 2 / 2 / 3 | 1,0 / 2 / 3 / 3 |
| ABAB w nutach | 0,0 / 4 / 4 / 5 | 0,0 / 4 / 4 / 6 |
| Łuki 1–2 | 3,0 / 6 / 8 / 8 | 3,0 / 6 / 8 / 10 |
| Łuki 3–4 | 0,0 / 0 / 0 / 0 | 0,0 / 0 / 0 / 0 |
| Legato % | 100,0 / 100,0 / 100,0 / 100,0 | 78,9 / 100,0 / 100,0 / 100,0 |
| Ryzyko bez filtra | 0,0 / 0 / 0 / 0 | 0,0 / 0 / 0 / 1 |
| Ryzyko legato | 0,0 / 0 / 0 / 0 | 0,0 / 0 / 0 / 0 |
| Zmiany pozycji | 2,0 / 9 / 12 / 20 | 2,0 / 7 / 11 / 15 |
| Potencjalnie zbędne | 0,0 / 0 / 0 / 2 | 0,0 / 0 / 0 / 1 |
| Zmiany palca | 0,0 / 0 / 0 / 1 | 0,0 / 0 / 0 / 1 |
| hints % | 50,0 / 80,0 / 90,9 / 100,0 | 50,0 / 75,0 / 83,3 / 100,0 |

| B świeża LH | RH | LH |
| --- | --- | --- |
| Sekundy % | 16,7 / 53,3 / 66,7 / 66,7 | 57,6 / 71,4 / 77,3 / 88,9 |
| Tercje % | 21,9 / 55,4 / 64,3 / 72,2 | 27,3 / 40,0 / 42,9 / 50,0 |
| Kwarty+ % | 28,2 / 66,7 / 73,8 / 100,0 | 7,7 / 20,7 / 22,4 / 25,8 |
| Zwrot po tercji % | 50,0 / 100,0 / 100,0 / 100,0 | 50,0 / 88,9 / 100,0 / 100,0 |
| Zwrot po kwarcie+ % | 66,7 / 100,0 / 100,0 / 100,0 | 69,0 / 100,0 / 100,0 / 100,0 |
| Seria jednej nuty | 2,0 / 3 / 5 / 6 | 2,0 / 2 / 2 / 3 |
| ABAB w nutach | 0,0 / 4 / 4 / 5 | 0,0 / 4 / 4 / 4 |
| Łuki 1–2 | 0,0 / 0 / 0 / 0 | 4,0 / 8 / 8 / 8 |
| Łuki 3–4 | 0,0 / 0 / 0 / 0 | 0,0 / 3 / 3 / 4 |
| Legato % | 0,0 / 0,0 / 0,0 / 0,0 | 90,9 / 100,0 / 100,0 / 100,0 |
| Ryzyko bez filtra | 0,0 / 0 / 0 / 1 | 0,0 / 0 / 0 / 0 |
| Ryzyko legato | 0,0 / 0 / 0 / 0 | 0,0 / 0 / 0 / 0 |
| Zmiany pozycji | 3,0 / 21 / 49 / 75 | 3,5 / 11 / 13 / 25 |
| Potencjalnie zbędne | 0,0 / 1 / 2 / 3 | 0,0 / 2 / 2 / 3 |
| Zmiany palca | 0,0 / 0 / 0 / 0 | 0,0 / 0 / 0 / 0 |
| hints % | 30,0 / 58,3 / 75,0 / 100,0 | 34,5 / 53,1 / 56,5 / 68,8 |

### Klasy i głosy

W pierwszej tabeli ruch i powroty dotyczą melodii, ergonomia obu rąk. W drugiej tabeli każda ręka ma własny mianownik przejść. Przy wielodźwięku profil interwałów śledzi dolny głos. Przesunięcia obejmują cały układ. W kolumnie ryzyka nie zastosowano filtra legato.

#### Akompaniament

| Grupa | S/T/K/ZT/ZK % | R3 / ABAB | Dokł. / rozp. / okazje | hints % | Pozycje / potencj. zbędne / zmiany palca | P5 / P8 / starcia |
| --- | --- | --- | --- | --- | --- | --- |
| A I | 60,3 / 27,7 / 0,0 / 59,7 / — | 5 / 10 | 1 / 5 / 14 | 9,3 | 0 / 0 / 0 | 1 / 8 / 0 |
| B I | 60,6 / 31,3 / 0,0 / 51,2 / — | 0 / 5 | 2 / 7 / 14 | 18,0 | 0 / 0 / 0 | 2 / 10 / 0 |
| A II | 61,4 / 27,3 / 0,0 / 55,6 / — | 2 / 13 | 0 / 8 / 16 | 28,8 | 94 / 1 / 0 | 7 / 5 / 0 |
| B II | 59,2 / 34,8 / 0,0 / 48,9 / — | 0 / 5 | 3 / 12 / 16 | 38,7 | 107 / 0 / 0 | 12 / 3 / 0 |
| A III | 60,1 / 22,9 / 14,2 / 58,3 / 70,0 | 0 / 11 | 0 / 3 / 15 | 39,8 | 200 / 12 / 1 | 1 / 5 / 5 |
| B III | 62,6 / 29,9 / 5,2 / 38,7 / 78,6 | 0 / 4 | 2 / 7 / 15 | 43,9 | 203 / 12 / 0 | 1 / 9 / 6 |
| A IV | 52,3 / 23,3 / 20,7 / 59,4 / 58,1 | 0 / 10 | 0 / 5 / 15 | 33,5 | 238 / 22 / 0 | 1 / 4 / 4 |
| B IV | 58,5 / 25,8 / 12,7 / 57,4 / 63,0 | 0 / 5 | 2 / 9 / 15 | 40,0 | 247 / 29 / 0 | 0 / 9 / 5 |
| A V | 55,1 / 22,0 / 19,8 / 64,8 / 64,8 | 0 / 10 | 1 / 8 / 14 | 32,8 | 362 / 34 / 0 | 2 / 10 / 3 |
| B V | 58,0 / 24,0 / 14,9 / 50,5 / 47,1 | 0 / 3 | 0 / 8 / 14 | 36,3 | 378 / 36 / 0 | 4 / 8 / 3 |
| A VI | 57,6 / 18,1 / 21,4 / 57,9 / 62,4 | 0 / 12 | 2 / 6 / 16 | 34,2 | 516 / 39 / 0 | 5 / 9 / 0 |
| B VI | 58,9 / 26,2 / 12,0 / 44,9 / 53,4 | 0 / 4 | 2 / 6 / 16 | 40,5 | 520 / 47 / 0 | 1 / 8 / 2 |

#### Świeża próba LH

| Grupa | S/T/K/ZT/ZK % | R3 / ABAB | Dokł. / rozp. / okazje | hints % | Pozycje / potencj. zbędne / zmiany palca | P5 / P8 / starcia |
| --- | --- | --- | --- | --- | --- | --- |
| B I | 58,0 / 31,7 / 0,0 / 58,2 / — | 2 / 6 | 1 / 6 / 20 | 16,6 | 0 / 0 / 0 | 0 / 1 / 0 |
| B II | 60,2 / 30,9 / 0,0 / 43,3 / — | 0 / 3 | 0 / 6 / 15 | 40,6 | 115 / 3 / 0 | 6 / 2 / 0 |
| B III | 56,6 / 30,1 / 10,7 / 41,0 / 66,7 | 0 / 5 | 0 / 6 / 15 | 43,9 | 138 / 16 / 0 | 0 / 2 / 4 |
| B IV | 59,2 / 26,0 / 12,2 / 58,3 / 63,6 | 0 / 3 | 2 / 7 / 15 | 37,5 | 237 / 23 / 0 | 0 / 5 / 3 |
| B V | 65,3 / 22,2 / 10,7 / 58,1 / 72,5 | 0 / 3 | 0 / 6 / 14 | 34,0 | 314 / 17 / 0 | 0 / 4 / 1 |
| B VI | 53,7 / 25,7 / 18,4 / 43,9 / 62,4 | 0 / 4 | 0 / 5 / 16 | 35,4 | 422 / 23 / 0 | 1 / 6 / 0 |

| Grupa | S/T/K/ZT/ZK % | R3 / ABAB | Legato / hints % | Pozycje / potencj. zbędne / zmiany palca / ryzyko | Łuki krótkie / długie | Nuty z liniami / nuty |
| --- | --- | --- | --- | --- | --- | --- |
| A accomp RH | 57,5 / 23,1 / 13,9 / 59,3 / 63,1 | 7 / 66 | 82,0 / 24,7 | 448 / 59 / 1 / 0 | 467 / 0 | 172 / 2807 |
| A accomp LH | 13,7 / 37,5 / 35,4 / 53,9 / 72,0 | 26 / 13 | 0,0 / 39,2 | 962 / 49 / 0 / 6 | 0 / 0 | 67 / 2620 |
| B accomp RH | 59,5 / 28,3 / 8,3 / 48,3 / 55,6 | 0 / 26 | 83,3 / 35,8 | 447 / 73 / 0 / 0 | 339 / 61 | 126 / 2802 |
| B accomp LH | 13,8 / 38,1 / 35,1 / 54,3 / 72,2 | 27 / 10 | 0,0 / 39,9 | 1008 / 51 / 0 / 4 | 0 / 0 | 70 / 2648 |
| A mixed RH | 47,1 / 27,0 / 19,0 / 53,6 / 65,3 | 4 / 38 | 81,7 / 32,0 | 446 / 37 / 6 / 1 | 409 / 0 | 119 / 2184 |
| A mixed LH | 20,6 / 36,7 / 32,1 / 52,5 / 71,3 | 14 / 18 | 19,7 / 40,0 | 717 / 39 / 0 / 4 | 117 / 0 | 47 / 2086 |
| B mixed RH | 47,1 / 27,0 / 19,0 / 53,6 / 65,3 | 4 / 38 | 81,7 / 41,0 | 435 / 32 / 4 / 0 | 409 / 0 | 119 / 2184 |
| B mixed LH | 20,6 / 36,8 / 32,1 / 52,9 / 71,4 | 14 / 18 | 19,7 / 43,2 | 715 / 40 / 2 / 3 | 117 / 0 | 46 / 2086 |
| A dialogue RH | 25,9 / 40,2 / 28,5 / 58,7 / 66,2 | 2 / 25 | 84,9 / 40,2 | 291 / 7 / 3 / 2 | 314 / 0 | 102 / 1450 |
| A dialogue LH | 28,9 / 37,4 / 28,3 / 60,9 / 69,7 | 5 / 21 | 67,7 / 38,4 | 265 / 6 / 0 / 1 | 261 / 0 | 13 / 1438 |
| B dialogue RH | 25,9 / 40,2 / 28,5 / 58,7 / 66,2 | 2 / 25 | 84,9 / 47,1 | 290 / 5 / 3 / 0 | 314 / 0 | 102 / 1450 |
| B dialogue LH | 28,9 / 37,4 / 28,3 / 60,9 / 69,7 | 5 / 21 | 67,7 / 47,8 | 258 / 4 / 1 / 1 | 261 / 0 | 13 / 1438 |
| B świeża LH RH | 11,3 / 37,6 / 39,2 / 60,3 / 78,4 | 17 / 12 | 0,0 / 35,5 | 785 / 23 / 0 / 2 | 0 / 0 | 42 / 2583 |
| B świeża LH LH | 59,0 / 27,3 / 9,2 / 50,5 / 65,7 | 2 / 24 | 85,6 / 34,6 | 441 / 59 / 0 / 0 | 350 / 64 | 113 / 2846 |

#### Akompaniament według klasy i ręki

| Grupa | S/T/K/ZT/ZK % | R3 / ABAB | Legato / hints % | Pozycje / potencj. zbędne / zmiany palca / ryzyko | Łuki krótkie / długie | Nuty z liniami / nuty |
| --- | --- | --- | --- | --- | --- | --- |
| A I RH | 60,3 / 27,7 / 0,0 / 59,7 / — | 5 / 10 | 85,8 / 8,8 | 0 / 0 / 0 / 0 | 72 / 0 | 2 / 340 |
| B I RH | 60,6 / 31,3 / 0,0 / 51,2 / — | 0 / 5 | 85,8 / 21,2 | 0 / 0 / 0 / 0 | 72 / 0 | 3 / 340 |
| A I LH | 9,3 / 0,0 / 66,7 / — / 54,9 | 0 / 4 | 0,0 / 10,4 | 0 / 0 / 0 / 0 | 0 / 0 | 0 / 144 |
| B I LH | 9,3 / 0,0 / 66,7 / — / 54,9 | 0 / 4 | 0,0 / 10,4 | 0 / 0 / 0 / 0 | 0 / 0 | 0 / 144 |
| A II RH | 61,4 / 27,3 / 0,0 / 55,6 / — | 2 / 13 | 80,6 / 12,0 | 16 / 1 / 0 / 0 | 77 / 0 | 22 / 458 |
| B II RH | 59,2 / 34,8 / 0,0 / 48,9 / — | 0 / 5 | 75,1 / 28,4 | 27 / 0 / 0 / 0 | 78 / 0 | 16 / 458 |
| A II LH | 14,3 / 7,1 / 47,6 / 58,3 / 39,7 | 8 / 2 | 0,0 / 54,7 | 78 / 0 / 0 / 0 | 0 / 0 | 13 / 296 |
| B II LH | 19,0 / 7,7 / 42,9 / 61,5 / 38,3 | 7 / 3 | 0,0 / 54,7 | 80 / 0 / 0 / 0 | 0 / 0 | 14 / 296 |
| A III RH | 60,1 / 22,9 / 14,2 / 58,3 / 70,0 | 0 / 11 | 80,3 / 28,0 | 69 / 10 / 1 / 0 | 80 / 0 | 22 / 446 |
| B III RH | 62,6 / 29,9 / 5,2 / 38,7 / 78,6 | 0 / 4 | 83,8 / 33,2 | 58 / 7 / 0 / 0 | 53 / 14 | 10 / 446 |
| A III LH | 24,7 / 32,7 / 19,8 / 41,9 / 53,2 | 6 / 2 | 0,0 / 52,8 | 131 / 2 / 0 / 0 | 0 / 0 | 10 / 405 |
| B III LH | 23,9 / 30,5 / 23,9 / 44,6 / 56,9 | 8 / 1 | 0,0 / 55,8 | 145 / 5 / 0 / 0 | 0 / 0 | 11 / 405 |
| A IV RH | 52,3 / 23,3 / 20,7 / 59,4 / 58,1 | 0 / 10 | 82,5 / 27,9 | 96 / 11 / 0 / 0 | 77 / 0 | 14 / 458 |
| B IV RH | 58,5 / 25,8 / 12,7 / 57,4 / 63,0 | 0 / 5 | 84,1 / 39,7 | 100 / 21 / 0 / 0 | 41 / 17 | 4 / 458 |
| A IV LH | 19,0 / 39,4 / 25,1 / 47,5 / 63,9 | 5 / 3 | 0,0 / 38,6 | 142 / 11 / 0 / 2 | 0 / 0 | 13 / 497 |
| B IV LH | 17,9 / 40,8 / 24,3 / 47,9 / 67,9 | 6 / 1 | 0,0 / 40,2 | 147 / 8 / 0 / 1 | 0 / 0 | 13 / 497 |
| A V RH | 55,1 / 22,0 / 19,8 / 64,8 / 64,8 | 0 / 10 | 75,6 / 32,5 | 136 / 17 / 0 / 0 | 76 / 0 | 30 / 535 |
| B V RH | 58,0 / 24,0 / 14,9 / 50,5 / 47,1 | 0 / 3 | 83,8 / 42,5 | 131 / 18 / 0 / 0 | 56 / 8 | 35 / 530 |
| A V LH | 10,9 / 40,5 / 41,7 / 67,6 / 88,8 | 4 / 0 | 0,0 / 33,1 | 226 / 17 / 0 / 3 | 0 / 0 | 28 / 595 |
| B V LH | 10,2 / 42,9 / 40,0 / 65,8 / 87,4 | 3 / 0 | 0,0 / 31,1 | 247 / 18 / 0 / 3 | 0 / 0 | 26 / 623 |
| A VI RH | 57,6 / 18,1 / 21,4 / 57,9 / 62,4 | 0 / 12 | 87,6 / 31,6 | 131 / 20 / 0 / 0 | 85 / 0 | 82 / 570 |
| B VI RH | 58,9 / 26,2 / 12,0 / 44,9 / 53,4 | 0 / 4 | 86,9 / 43,3 | 131 / 27 / 0 / 0 | 39 / 22 | 58 / 570 |
| A VI LH | 8,9 / 52,7 / 33,1 / 51,0 / 80,0 | 3 / 2 | 0,0 / 36,3 | 385 / 19 / 0 / 1 | 0 / 0 | 3 / 683 |
| B VI LH | 9,4 / 52,3 / 33,2 / 51,3 / 79,3 | 3 / 1 | 0,0 / 38,1 | 389 / 20 / 0 / 0 | 0 / 0 | 6 / 683 |

#### Świeża próba LH według klasy i ręki

| Grupa | S/T/K/ZT/ZK % | R3 / ABAB | Legato / hints % | Pozycje / potencj. zbędne / zmiany palca / ryzyko | Łuki krótkie / długie | Nuty z liniami / nuty |
| --- | --- | --- | --- | --- | --- | --- |
| B I RH | 22,4 / 30,9 / 12,7 / 52,6 / 61,9 | 8 / 1 | 0,0 / 8,3 | 0 / 0 / 0 / 0 | 0 / 0 | 6 / 180 |
| B I LH | 58,0 / 31,7 / 0,0 / 58,2 / — | 2 / 6 | 88,7 / 20,0 | 0 / 0 / 0 / 0 | 90 / 0 | 0 / 451 |
| B II RH | 19,5 / 7,7 / 43,8 / 45,5 / 40,3 | 3 / 1 | 0,0 / 53,1 | 75 / 0 / 0 / 0 | 0 / 0 | 1 / 286 |
| B II LH | 60,2 / 30,9 / 0,0 / 43,3 / — | 0 / 3 | 84,0 / 32,2 | 40 / 3 / 0 / 0 | 80 / 0 | 4 / 429 |
| B III RH | 21,7 / 36,5 / 36,0 / 78,4 / 81,8 | 0 / 2 | 0,0 / 48,3 | 65 / 5 / 0 / 0 | 0 / 0 | 3 / 265 |
| B III LH | 56,6 / 30,1 / 10,7 / 41,0 / 66,7 | 0 / 5 | 74,3 / 41,0 | 73 / 11 / 0 / 0 | 49 / 12 | 28 / 395 |
| B IV RH | 10,3 / 52,5 / 32,6 / 64,0 / 85,3 | 1 / 4 | 0,0 / 38,8 | 163 / 11 / 0 / 1 | 0 / 0 | 8 / 541 |
| B IV LH | 59,2 / 26,0 / 12,2 / 58,3 / 63,6 | 0 / 3 | 81,6 / 36,1 | 74 / 12 / 0 / 0 | 48 / 13 | 10 / 474 |
| B V RH | 5,8 / 29,0 / 54,1 / 68,9 / 89,7 | 3 / 3 | 0,0 / 35,8 | 219 / 4 / 0 / 1 | 0 / 0 | 16 / 620 |
| B V LH | 65,3 / 22,2 / 10,7 / 58,1 / 72,5 | 0 / 3 | 93,5 / 32,0 | 95 / 13 / 0 / 0 | 41 / 19 | 31 / 566 |
| B VI RH | 7,1 / 44,7 / 39,1 / 48,6 / 72,2 | 2 / 1 | 0,0 / 27,4 | 263 / 3 / 0 / 0 | 0 / 0 | 8 / 691 |
| B VI LH | 53,7 / 25,7 / 18,4 / 43,9 / 62,4 | 0 / 4 | 88,0 / 46,0 | 159 / 20 / 0 / 0 | 42 / 20 | 40 / 531 |

### Odstępy i linie dodane

Odstępy mierzone są na wszystkich wspólnych odcinkach zdarzeń. Podano minimum, następnie medianę / p90 / p95 / max. Linie liczone są na nutę, także gdy akord współdzieli kreskę. Ostatnie kolumny zawierają sumę linii i maksimum na nutę.

| Grupa | Pary | Półtony | Kroki | RH suma / max | LH suma / max |
| --- | --- | --- | --- | --- | --- |
| A accomp | 3315 | 3 · 21 / 29 / 32 / 41 | 2 · 12 / 17 / 19 / 24 | 172 / 1 | 72 / 2 |
| B accomp | 3329 | 3 · 21 / 29 / 31 / 41 | 2 · 12 / 17 / 18 / 24 | 126 / 1 | 79 / 2 |
| A mixed | 2064 | 4 · 20,0 / 29 / 32 / 39 | 2 · 12,0 / 17 / 19 / 23 | 119 / 1 | 50 / 2 |
| B mixed | 2064 | 4 · 20,0 / 29 / 32 / 39 | 2 · 12,0 / 17 / 19 / 23 | 119 / 1 | 49 / 2 |
| A dialogue | 516 | 3 · 16,5 / 28 / 31 / 36 | 2 · 9,5 / 16 / 18 / 21 | 102 / 1 | 13 / 1 |
| B dialogue | 516 | 3 · 16,5 / 28 / 31 / 36 | 2 · 9,5 / 16 / 18 / 21 | 102 / 1 | 13 / 1 |
| B świeża LH | 3279 | 3 · 17 / 27 / 28 / 35 | 2 · 10 / 16 / 16 / 20 | 42 / 1 | 113 / 1 |
| LH I | 451 | 5 · 19 / 29 / 29 / 31 | 3 · 11 / 17 / 17 / 18 | 6 / 1 | 0 / 0 |
| LH II | 431 | 3 · 17 / 24 / 27 / 28 | 2 · 10 / 14 / 16 / 16 | 1 / 1 | 4 / 1 |
| LH III | 403 | 3 · 17 / 27 / 28 / 32 | 2 · 10 / 16 / 16 / 19 | 3 / 1 | 28 / 1 |
| LH IV | 594 | 3 · 17,0 / 26 / 27 / 35 | 2 · 10,0 / 15 / 16 / 20 | 8 / 1 | 10 / 1 |
| LH V | 659 | 3 · 16 / 24 / 26 / 34 | 2 · 9 / 14 / 15 / 20 | 16 / 1 | 31 / 1 |
| LH VI | 741 | 3 · 16 / 26 / 28 / 33 | 2 · 9 / 15 / 16 / 20 | 8 / 1 | 40 / 1 |

#### Pokrycie świeżej próby

Każda z 30 tonacji występuje trzykrotnie. Parametry dobrano przed generacją. Ustawienie train w dur, w niższych klasach i poza efektywną harmoniczną nie jest żądaniem treningu według kontraktu. Parametr two poza 4/4 jest redukowany przez setEnding do jednej miary. Jest to próba warstwowa, nie pełny iloczyn.

| Parametr | Liczby |
| --- | --- |
| grade | 1 × 15, 2 × 15, 3 × 15, 4 × 15, 5 × 15, 6 × 15 |
| meter | 2/4 × 27, 3/4 × 27, 4/4 × 27, 6/8 × 9 |
| style | 1 × 30, 2 × 30, 0 × 30 |
| minorForm | natural × 13, harmonic × 36, mixed × 13, melodic × 14, auto × 14 |
| gapMode | allow × 26, train × 43, limit × 21 |
| bars | 8 × 22, 12 × 21, 16 × 26, 4 × 21 |
| texture | long × 30, auto × 17, dyads × 12, broken × 15, waltz × 7, alberti × 9 |
| rhythm | pulse × 24, rests × 22, auto × 22, dotted × 15, sync × 7 |
| triad | auto × 36, 531 × 27, 521 × 27 |
| endRest | one × 22, two × 23, vary × 23, False × 22 |
| resolvedTexture | long_root × 35, harmonic_dyads × 12, half_root_fifth × 1, open_fifth × 4, walking_bass × 6, waltz × 8, broken_quarters × 2, alberti × 11, compound × 5, broken_eighths × 6 |

W klasie I powtórzenie jednej nuty trzy razy wystąpiło w 220000303 i 220000312. W klasie II gęstość cyfr wyniosła 40,6%, w III 43,9%. W VI rośnie udział kwart i większych skoków do 18,4%. Najpierw warto ocenić śpiewność linii, potem dołączyć RH. W próbie LH oba niezależne sygnały ryzyka dotyczą prawej ręki poza legato.

## 5. Generalizacja i kontrole rozwojowe

| Grupa | S/T/K/ZT/ZK % | R3 / ABAB | Dokł. / rozp. / okazje | hints % | Pozycje / potencj. zbędne / zmiany palca | P5 / P8 / starcia |
| --- | --- | --- | --- | --- | --- | --- |
| base A accomp | 56,3 / 23,5 / 14,0 / 58,9 / 60,3 | 18 / 213 | 10 / 126 / 355 | 31,4 | 5409 / 461 / 10 | 57 / 181 / 57 |
| base A mixed | 43,9 / 29,8 / 20,7 / 59,8 / 63,6 | 29 / 187 | 4 / 47 / 340 | 35,2 | 3834 / 267 / 13 | 8 / 96 / 43 |
| base A dialogue | 28,1 / 39,8 / 26,7 / 58,4 / 64,4 | 15 / 123 | 18 / 27 / 429 | 42,0 | 1877 / 49 / 5 | 0 / 1 / 0 |
| base B accomp | 57,7 / 27,6 / 10,5 / 49,2 / 60,7 | 2 / 71 | 25 / 160 / 355 | 35,9 | 5379 / 475 / 9 | 43 / 170 / 61 |
| base B mixed | 43,9 / 29,8 / 20,7 / 59,8 / 63,6 | 29 / 187 | 4 / 47 / 340 | 41,0 | 3800 / 255 / 16 | 8 / 98 / 42 |
| base B dialogue | 28,1 / 39,8 / 26,7 / 58,4 / 64,4 | 15 / 123 | 18 / 27 / 429 | 49,5 | 1851 / 41 / 8 | 0 / 1 / 0 |
| stress A accomp | 57,4 / 21,2 / 16,7 / 61,0 / 62,2 | 2 / 79 | 4 / 75 / 200 | 27,5 | 3708 / 309 / 8 | 29 / 67 / 46 |
| stress A mixed | 46,8 / 24,0 / 25,0 / 58,3 / 64,0 | 5 / 80 | 0 / 23 / 176 | 33,2 | 3019 / 209 / 5 | 8 / 54 / 46 |
| stress A dialogue | 25,3 / 32,2 / 38,4 / 60,4 / 67,2 | 4 / 53 | 1 / 8 / 260 | 45,5 | 1631 / 61 / 4 | 0 / 0 / 0 |
| stress B accomp | 59,6 / 24,0 / 13,4 / 48,9 / 62,2 | 0 / 25 | 7 / 92 / 200 | 32,1 | 3834 / 343 / 5 | 9 / 70 / 52 |
| stress B mixed | 46,8 / 24,0 / 25,0 / 58,3 / 64,0 | 5 / 80 | 0 / 23 / 176 | 37,8 | 2998 / 193 / 16 | 8 / 54 / 46 |
| stress B dialogue | 25,3 / 32,2 / 38,4 / 60,4 / 67,2 | 4 / 53 | 1 / 8 / 260 | 53,3 | 1601 / 55 / 8 | 0 / 0 / 0 |

Kierunek w accomp powtarza się na bazie, obciążeniu i holdoucie. W każdej próbie rosną udziały sekund i tercji oraz rozpoznawalność powrotów, spadają kwarty+, długie repetycje i ABAB. Spada także częstość zwrotu po tercji. Nie ma wyraźnego odwrócenia głównych efektów na nowym materiale. To porównanie opisowe, przy 15 ćwiczeniach w komórce nie wyklucza przestrojenia.

Na holdoucie słabszy jest zwrot po większym skoku w klasach V i VI, a w klasie II maleje udział sekund i przybywa przesunięć. W klasie I znika pięć przypadków potrójnej repetycji, przy prawie dwukrotnym udziale hints. Wzrost hints występuje we wszystkich trybach. W accomp liczba P5 i P8 na holdoucie wzrosła, choć P5 malały na obu próbach rozwojowych. Sygnały harmoniczne i łączne przesunięcia nie wskazują zatem na jednolitą poprawę. W mixed i dialogue podstawowe proporcje ruchu melodii pozostały stabilne.

## 6. Wydajność

Node.js v24.22.3, performance.now, czas w ms. W każdym przebiegu danej grupy 12 rozgrzewek. Wersje A–B–A–B–A–B w jednym procesie na tej samej maszynie, osobne konteksty VM. Zmierzono wyłącznie original.generateExercise(params) po ustawieniu seedu, bez walidacji, hashy, JSON ani SVG. Pierwsza tabela łączy obserwacje ze wszystkich trzech przebiegów. Zmiany procentowe dotyczą kolejno mediany, p95 i maksimum. Druga tabela podaje przebiegi osobno. Próby izolowane nie wchodzą do statystyk.

| Grupa | n na przebieg | A med / p95 / max | B med / p95 / max | Zmiana % |
| --- | --- | --- | --- | --- |
| base-accomp | 360 | 3,78 / 18,70 / 35,57 | 4,19 / 19,48 / 38,87 | 11,0 / 4,2 / 9,3 |
| stress-accomp | 100 | 13,89 / 33,34 / 55,59 | 16,14 / 33,25 / 56,17 | 16,2 / -0,3 / 1,0 |
| holdout-accomp | 90 | 3,54 / 21,08 / 35,42 | 4,28 / 20,75 / 33,13 | 20,8 / -1,6 / -6,5 |
| holdout-mixed | 90 | 6,56 / 33,82 / 786,79 | 6,50 / 35,74 / 812,52 | -0,8 / 5,7 / 3,3 |
| holdout-dialogue | 90 | 1,17 / 37,91 / 129,63 | 1,22 / 33,78 / 142,73 | 4,3 / -10,9 / 10,1 |
| base-LH | 360 | — | 2,37 / 8,41 / 16,88 | — |
| stress-LH | 120 | — | 6,98 / 14,20 / 29,68 | — |
| fresh-LH | 90 | — | 2,33 / 7,67 / 13,33 | — |

| Grupa | Wersja | 1 med / p95 / max | 2 med / p95 / max | 3 med / p95 / max |
| --- | --- | --- | --- | --- |
| base-accomp | A | 4,30 / 20,34 / 35,57 | 3,76 / 18,31 / 29,61 | 3,49 / 17,12 / 34,43 |
| base-accomp | B | 4,77 / 20,28 / 37,57 | 3,85 / 18,06 / 30,26 | 4,12 / 19,27 / 38,87 |
| stress-accomp | A | 13,15 / 31,34 / 42,33 | 13,62 / 29,56 / 30,60 | 15,75 / 37,29 / 55,59 |
| stress-accomp | B | 16,20 / 33,36 / 51,09 | 16,19 / 32,70 / 42,55 | 15,62 / 32,09 / 56,17 |
| holdout-accomp | A | 3,55 / 22,00 / 35,42 | 3,55 / 20,54 / 28,64 | 3,47 / 20,00 / 29,11 |
| holdout-accomp | B | 3,99 / 20,42 / 29,86 | 4,32 / 21,36 / 31,05 | 4,34 / 20,75 / 33,13 |
| holdout-mixed | A | 7,05 / 39,72 / 786,79 | 6,48 / 33,82 / 702,96 | 6,54 / 31,92 / 713,06 |
| holdout-mixed | B | 7,24 / 38,97 / 812,52 | 6,00 / 35,71 / 775,17 | 5,83 / 32,90 / 721,83 |
| holdout-dialogue | A | 1,10 / 38,26 / 110,62 | 1,18 / 37,78 / 120,38 | 1,19 / 40,88 / 129,63 |
| holdout-dialogue | B | 1,31 / 39,27 / 142,73 | 1,18 / 33,24 / 118,20 | 1,14 / 32,69 / 120,95 |
| base-LH | B | 2,49 / 8,24 / 14,81 | 2,13 / 8,12 / 12,46 | 2,47 / 8,45 / 16,88 |
| stress-LH | B | 7,43 / 15,87 / 29,68 | 6,75 / 13,31 / 16,20 | 6,61 / 12,82 / 16,48 |
| fresh-LH | B | 2,47 / 7,94 / 10,65 | 2,16 / 6,63 / 10,66 | 2,31 / 7,70 / 13,33 |

**Przekroczenia pierwotne.** Według dodatkowych progów z ETAP-A.md dla accomp baza ma limit 5 / 18 / 50 ms, obciążenie 16 / 33 / 60 ms. W bazie p95 B wyniosło 20,28 / 18,06 / 19,27 ms (3/3 powyżej limitu). Również A przekroczyła p95 w przebiegach 1 i 2. W obciążeniu mediana B przekroczyła limit w przebiegach 1 i 2 (16,20 i 16,19 ms), a p95 w pierwszym (33,36 ms). W A obciążenie przekroczyło p95 w trzecim przebiegu (37,29 ms). Maksima w limitach. Nie można przypisać całego nadmiaru zmianie kodu, zwłaszcza dla p95 bazy. Próg powtarzalności ≥2/3 został osiągnięty dla B. Twardy błąd leap wystarcza do NO-GO również przy traktowaniu progów A jedynie jako kontrolnych.

**LH.** Budżety D1.1 dla mediany / p95 to 10 / 35 ms dla bazy i 25 / 65 ms dla obciążenia. Świeżą próbę zestawiono pomocniczo z bazą. Wszystkie przebiegi mieszczą się w tych granicach. Prób >150 ms było 0/1710. Brak wersji A tego trybu.

**Ogon >250 ms.** Dwa przypadki mixed wystąpiły w każdym przebiegu po obu stronach, łącznie 12 pierwotnych przekroczeń. Powtórzenie osobno po rozgrzewce potwierdza opóźnienie. To ostrzeżenie o czasie reakcji. Na holdoucie nie ustalono osobnego budżetu bezwzględnego.

| Seed | Seria | A przebiegi 1 / 2 / 3 | B przebiegi 1 / 2 / 3 |
| --- | --- | --- | --- |
| 220000107 | pierwotna | 530,78 / 454,02 / 487,29 | 562,53 / 420,22 / 412,55 |
| 220000107 | izolacja | 459,22 / 448,59 / 498,30 | 451,08 / 444,22 / 490,73 |
| 220000134 | pierwotna | 786,79 / 702,96 / 713,06 | 812,52 / 775,17 / 721,83 |
| 220000134 | izolacja | 789,77 / 766,62 / 746,74 | 731,37 / 782,84 / 692,67 |

## 7. Chromium · funkcjonalność i druk

Playwright 1.62.1, Chromium 156.0.8078.79 w trybie headless. Lokalny HTTP 127.0.0.1:3129 z wt-v22, serviceWorkers ustawione na block. W zakończonym przebiegu 0 błędów konsoli i 0 nieobsłużonych wyjątków strony. Wyniki dotyczą wykonanych scenariuszy. Zmiany pól wywoływano przez zdarzenia change na kontrolkach, przyciski przez kliknięcia.

- **W ruchu**. Start uruchomił zegar i rysowanie z niepustą listą nut, pauza zatrzymała stan run.
- **Tonacje**. Wybrano jeden krzyżyk i odsłonięto G-dur i e-moll.
- **Poznaj nuty** przy 667×375. Wyświetlono pięciolinię, wybrano odpowiedź błędną i poprawną oraz potwierdzono przejście do drugiej nuty.
- **Labirynt** przy 390×844 i 320×568. Nowa plansza, obrót zmieniający SVG, nawigacja do następnej nuty ze zmianą indeksu, szerokość planszy 372,39 i 305,19 px w granicach ekranu.
- **Dwie ręce**. Wymuszono nową partyturę we wszystkich czterech wariantach. Sonda wejścia do Studio.generateExercise potwierdziła m.in. dla lh_melody klasę V, C-dur, 4/4, 8 taktów, alberti, dotted, triad 521 i endRest two. Wynik zawierał resolvedTexture alberti i końcową tonikę LH 8/16 plus 8/16 pauzy. W avista-v2 sprawdzono po reload osobno mixed i dialogue z alternate, klasą III i 3/4. W avista-studio-v1 dawny fingers=true został odczytany jako hints z triad 531. Po zapisie i ponownym wczytaniu zachowano lh_melody, alberti, triad 521 i dwie miary pauzy.

W SVG porównano indeksy wszystkich taktów, obie ścieżki kluczy w każdym systemie, slur-rh i slur-lh z danymi oraz sekwencje wszystkich cyfr z fingering. W wydrukach Chromium porównano granice pięciolinii i cyfr z SVG. W PDF każde ćwiczenie zajmuje jedną stronę A4 z 20 liniami pięciolinii i kompletem cyfr w granicach strony. Test interfejsu dotyczył nowych losowań, liczebności są zapisem tej sesji.

| Tryb | Takty | Systemy | Łuki RH / LH | Cyfry RH / LH | Cyfry PDF |
| --- | --- | --- | --- | --- | --- |
| accomp | 8 | 2 | 2 / 0 | 35 / 59 | 94 |
| mixed | 8 | 2 | 4 / 1 | 25 / 42 | 67 |
| dialogue | 8 | 2 | 2 / 2 | 14 / 19 | 33 |
| lh_melody | 8 | 2 | 0 / 3 | 59 / 40 | 99 |

**Audio.** W accomp i lh_melody uruchomiono silnik, zatrzymano i uruchomiono ponownie od początku. Zmieniono tempo w czasie odtwarzania i zweryfikowano tempo zegara. Dla tylko LH, tylko RH i obu rąk po ustaleniu się wzmocnienia odczytano na szynach RH/LH kolejno 0/1, 1/0, 1/1. Po opuszczeniu zakładki brak aktywnych węzłów i nowych wywołań przez 430 ms. Sonda schedulePianoNote sprawdziła w tej sesji 8 i 6 początkowych wywołań przy drugim starcie. Dodatkowo odtworzono wszystkie ataki pięciu utworów na kontrolowanym zegarze DuetPlayer z atrapą silnika przy 96 BPM. Porównano MIDI, start, długość, velocity 0,72 przy wyłączonej dynamice, isLH i roleGain. Dla lh_melody RH/LH wynosi 0,74/1, dla pozostałych 1/0,78. Długość wynika z dur16, tempa i artykulacji (0,44 / 1 / 0,84 / 0,94). Potwierdzono 232/232 wywołań. Badanie parametrów nie pozwala ocenić słuchem balansu.

| Seed B | Tryb | Metrum | Wywołania |
| --- | --- | --- | --- |
| 220000001 | accomp | 3/4 | 23 |
| 220000062 | mixed | 3/4 | 14 |
| 220000234 | dialogue | 2/4 | 9 |
| 220000348 | lh_melody | 4/4 | 126 |
| 220000379 | lh_melody | 6/8 | 60 |

## 8. Arkusz i zakres dalszego sprawdzenia

Samodzielny [arkusz A4](etap-e1-ogrywanie.html) zawiera 16 partytur SVG z engrave właściwej wersji i pełnym palcowaniem. Wydruk Chromium ma 8 stron, 31 systemów i 789 cyfr. Każda strona zawiera dwie całe partytury oraz dwa miejsca na cztery oceny. Parametr pauzy w nagłówku oznacza wynikową liczbę miar, hints oznacza liczbę wskazanych nut w stosunku do wszystkich. Pełny zestaw wejściowy można rozwinąć pod każdą partyturą na ekranie. Dobór służy diagnostyce i nie zmienia próby ilościowej.

| Strona | Wersja | Seed | Klasa | Tryb | Tonacja | Metrum | Takty | Faktura wejściowa lub wynikowa LH | hints / nuty |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | A | 220000001 | I | accomp | G-dur | 3/4 | 8 | long | 3 / 23 |
| 1 | B | 220000001 | I | accomp | G-dur | 3/4 | 8 | long | 5 / 23 |
| 2 | A | 220000097 | III | accomp | h-moll | 4/4 | 8 | dyads | 19 / 58 |
| 2 | B | 220000097 | III | accomp | h-moll | 4/4 | 8 | dyads | 23 / 58 |
| 3 | A | 220000139 | IV | accomp | f-moll | 3/4 | 8 | waltz | 31 / 61 |
| 3 | B | 220000139 | IV | accomp | f-moll | 3/4 | 8 | waltz | 31 / 61 |
| 4 | A | 220000253 | VI | accomp | B-dur | 6/8 | 8 | dyads | 17 / 71 |
| 4 | B | 220000253 | VI | accomp | B-dur | 6/8 | 8 | dyads | 28 / 71 |
| 5 | B | 220000062 | II | mixed | ais-moll | 3/4 | 4 | dyads | 10 / 14 |
| 5 | B | 220000234 | VI | dialogue | gis-moll | 2/4 | 4 | long | 9 / 9 |
| 6 | B | 220000301 | I | lh_melody | G-dur | 2/4 | 8 | long_root | 5 / 23 |
| 6 | B | 220000321 | II | lh_melody | As-dur | 4/4 | 4 | harmonic_dyads | 11 / 27 |
| 7 | B | 220000332 | III | lh_melody | cis-moll | 3/4 | 4 | waltz | 13 / 26 |
| 7 | B | 220000348 | IV | lh_melody | a-moll | 4/4 | 12 | alberti | 47 / 126 |
| 8 | B | 220000374 | V | lh_melody | e-moll | 3/4 | 8 | broken_eighths | 22 / 78 |
| 8 | B | 220000379 | VI | lh_melody | E-dur | 6/8 | 8 | compound | 17 / 60 |

Po rozstrzygnięciu blokad warto sprawdzić przy fortepianie następujące miejsca.

1. W 220000001 i 220000097 porównać, czy uczeń rozpoznaje powrót i czy oscylacja nie przeszkadza w pulsie.
2. W 220000139 i 220000253 zaznaczyć zmianę pozycji pod dłuższym łukiem i ewentualne napięcie.
3. W 220000062 i 220000234 zakreślić tylko cyfry potrzebne podczas pierwszego czytania. Tryb hints wskazuje 10/14 i 9/9 nut.
4. W 220000332, 220000348 i 220000379 sprawdzić, czy walc, figuracja Albertiego i 6/8 zostawiają miejsce dla frazy lewej ręki.

Nie przeprowadzono odsłuchu balansu 0,74, gry na fortepianie, fizycznego wydruku, prób na urządzeniach iOS/Android ani aktualizacji i kontroli cache PWA. Nie zmieniono aplikacji, wersji PWA ani istniejących plików testowych.

## Załącznik · protokół sprzed otwarcia holdoutu

SHA-256 pliku bez końcowego znaku nowego wiersza `ffe3d654f11df9ef2d5c54ed5998427abb9886fc69a718528cb214f1d17bebfd`.

```json
{
  "wersje": "A d7d5547, B 2f74b3b, testy b38e5de, Node 24.22.3, E1.0, holdout blob ea6ce3d99e2efea60871103d7d84ff43711cf0d1",
  "sha256": {
    "source.cjs": "b39e8e088fda53dba3b9a4ec65f25e010773197f3f74e63af16545036549c402",
    "run.cjs": "a94521d6ded2cdc570751aa72da41b3ca75bc2b4725e241c74ad0b4c83a0d856",
    "spacing.cjs": "d275410e471b3e3e69c82f8b9f51e08c9d456144fb237f35b7b1aa5fe3353eb1",
    "run-lh-melody.cjs": "624b7bae0cb51f1c329eb36a099b2191bd5e2379826851945febcd88e91a8769",
    "run-lh-melody-d1.1.cjs": "1c35a6be3190be486b85103ce9aa93e6b942e3bad3356805dfd5baceb230a76c",
    "base.json": "9f721ae7c50cde991ac7179cbdf84ea62450467eae2c81ff88482e64ccbcf993",
    "stress.json": "5ebb800ccf2a8fb450ac25856dd3fc1e32ffc32eaf4bbe909c35cd422efe45c9",
    "lh-melody-corpus-d1.1.json": "75a9ff17c8b1c07e98393b31023802d623804e762b07bce64565ba44e27c4104",
    "fresh.json": "35f64a3a42bd2af30443fc4e4f597427f5279fca363fadd6f644d3d6cb87cf42"
  },
  "doborLH": [
    "const {original:S}=require('./source.cjs'),{dimensions:D}=require('./lh-melody-corpus-d1.1.json').coverage",
    "const out=[]",
    "for(let i=0;i<90;i++){",
    " const j=i%15,g=1+Math.floor(i/15),meters=S.grade[g-1].meters",
    " const meter=meters[j%meters.length]",
    " const tx=D.texture.filter(t=>S.textureAllowed(t,g,meter)),rh=D.rhythm.filter(t=>S.rhythmAllowed(t,g,meter))",
    " const k=Math.floor(j/meters.length),keyId=D.keyId[(7*i+2)%30]",
    " let texture=tx[(j+g+k)%tx.length]",
    " if(g>=3&&meter==='3/4'&&k===0)texture='waltz'",
    " if(g>=4&&meter==='4/4'&&k===0)texture='alberti'",
    " if(g>=4&&meter==='6/8'&&k===0)texture='broken'",
    " let train=g>=3&&keyId.endsWith('moll')&&j%3!==0",
    " let params={grade:g,keyId,meter,rhythm:rh[(j+2*k+g)%rh.length],texture,minorForm:train?'harmonic':D.minorForm[(j+g)%5],gapMode:train?'train':D.gapMode[(j+g+k)%3],bars:D.bars[(j+k+g)%4],style:(j+k+g)%3,triad:D.triad[(j+2*k)%3],endRest:D.endRest[(j+g)%4],handMode:'lh_melody',dialogueKind:'auto',rawLegacy:false,forcedProgression:null}",
    " out.push({seed:220000301+i,params})",
    "}"
  ],
  "korpus": "Holdout w kolejności pliku, A i B, po 90 na tryb. Osobno fresh tylko B. Regresja base, stress i D1.1 na B. Porównanie rozwojowe z A na tych samych wejściach base i stress.",
  "replay": "Mulberry32 source.seed resetowany przed każdą z dwóch osobnych generacji. SHA-256 UTF-8 JSON.stringify(ex) bez odstępów, naturalna kolejność, bez czasu. Porównanie wewnątrz wersji. D1.1 dodatkowo niezmieniony runner i deepEqual expected.",
  "bramki": [
    "run.cjs audit: każdy issues.code twardy. exception = wyjątek generacji, empty = ręka bez ataku, emptyAttack = brak nut, NaN = niefinitywne dane zdarzenia, nonfinite = całe drzewo, sum = suma dur16 != barTicks, ticks = nieciągłe tick lub niedodatnie/niecałkowite dur16, bars = liczba taktów, rest = nuty w pauzie.",
    "pitch = MIDI i stopień vs step i acc, invalidAccidental = niezgodne MIDI lub niedozwolona alteracja według runnera, flags.doubleSharpTonal informacyjnie. range = okno RH z przesunięciem i LH 14..27, issues.lhWindow = węższe okno melodycznej LH od II. five = pozycja i palec I, leap = obie krawędzie, limit melodii 2/2/3/4/5/6 lub basu 4/4/4/4/5/6 na basie i stykach. aboveMelodyLimit informacyjnie.",
    "issues.midiCollision (MIDI ≤0), flags.belowThird (step <2) niezależnie twarde. spacing.cjs na wszystkich półotwartych przecięciach min RH − max LH. finger = liczba, zakres, porządek palców i nut, path = nieskończony moveCost między pauzami, slur = brak brzmienia na końcach. m.risk >0 twarde. Liczymy zdarzenia oraz ćwiczenia. Błąd walidatora blokuje zaliczenie.",
    "LH zamiast okien dawnego trybu: play i wszystkie asercje validate z run-lh-melody.cjs, rhythm wycięte bez zmian z D1.1. range LH to równocześnie lhWindow, RH 27..41. NaN przez finite i pola nut. strain = ryzyko legato. spacing.hard/soft twarde. Dodatkowo role/bar role, params, texture, shape, harmony, span, cross relation, final/inner/upper V7, tonic, ending, pełny slur LH, hairpin, rytm siatki RH i pauza LH. Asercja train sprawdza gap vs reachable.",
    "train niezależnie od issues i trace: efektywne moll harmoniczne od III, gapMode=train. Sukces to dwa przylegające ataki pojedyncze melodii w tej samej ręce, VI–VII w obie strony, 1 krok i 3 półtony, także przez kreskę. Pięć liczb: żądane, dowód braku, sukces, wykonalne nieudane, nierozstrzygnięte.",
    "Stałe okna, rytm, progresja, podział sekcji i rąk. LH: pełny DP reachable D1 na tych danych. Accomp: niezależny DP po stopniu i bicie wystąpienia, mocne punkty akordowe, okno, skoki, tonika końcowa, rozwiązania V7. Mixed/dialogue: szukać świadków w A i motywach D, zachować imitację, okna, skoki, pion i reguły danej roli. Wykluczenie tylko przez wyczerpanie dopuszczalnych stanów lub konieczne warunki (także nadzbiór), nigdy przez seed, planer lub samo nieznalezienie. Wątpliwe = nierozstrzygnięte, bez usprawiedliwienia. Porównać braki seed po seedzie z A."
  ],
  "metryki": [
    "M = RH i takty LH melodic jak w A, dla lh_melody tylko LH. Dla każdej ręki także osobny profil wszystkich ataków, dolna nuta wielodźwięku. Pauza lub koniec roli przerywa serię. Sekundy, tercje, kwarty+ to |Δstep| = 1, 2, ≥3 przez wszystkie przejścia łącznie z repetycjami. Zwrot = kolejny krok przeciwnego znaku po 2 lub ≥3, wśród mających następnik. Najdłuższe serie MIDI AAA (również liczba ćwiczeń ≥3) i ABAB (od 4, różne A/B) w nutach. Otwarcie M wg pierwszego ataku, remis RH, stopień I/III/V/inne.",
    "Motyw: porównać takty 0..1 z 4..5 (8), 8..9 (12), 4..5 oraz 12..13 (16), dla 4 brak. Po jednej okazji na parę i rękę melodyczną w obu odcinkach z atakami. Dokładny = identyczny ciąg pozycji, pauz, dur16 i MIDI. Rozpoznawalny = ≥3 kolejne zgodne MIDI na odpowiadających indeksach zdarzeń w taktach, reset na pauzie, akordzie, braku lub różnicy (C), także dokładny. Okna B, operacjonalizacja E1 z uwagi na brak historycznego progu.",
    "Obie ręce: przejścia kolejnych ataków bez pauzy. Legato gdy poprzedni legato i nie phraseEnd ani staccato. Ryzyko niezależne = dwie pojedyncze nuty, oba palce >1 i ruch przeciwny do kierunku palców lub sąsiednie palce przy >4 półtonach. Ryzyko legato = przecięcie. Zmiana pozycji = różna liczebność lub choć jeden Δstep różny od zorientowanego Δpalca. Potencjalnie zbędne (przybliżenie E1) = takie przesunięcie między pojedynczymi nutami w obrębie sekundy lub powtórzenia, bez phraseEnd/staccato, gdy zachowanie pozycji daje palec 1..5. Zmiana palca na tym samym MIDI bez pauzy, pojedyncze. Hints = nuty w atakach z truthy finger przez wszystkie nuty. Łuki wg endBar-startBar+1, 1–2 / 3–4 / inne.",
    "Linie dodane na nutę = floor(max(0, |step−środek|−4)/2), środki 34 i 22, liczba nut z liniami, suma i maksimum. Odstępy w półtonach i krokach na przecięciach jak spacing. Sygnały wg A: t=0 oraz 8 w 4/4 lub 6 w 6/8. Ruch zgodny skrajnych głosów między kolejnymi obsadzonymi punktami przy stałej klasie 7 lub 0 mod 12 = P5/P8. Clash raz na punkt przy klasie 1,2,6,10,11 górnej RH z dowolną LH przez ≥4 ticks od punktu. Pauza resetuje. Nie są błędami.",
    "Rozkłady po ćwiczeniach: mediana klasyczna, p90 i p95 nearest rank ceil(p*n), max. Pusty mianownik pomijany. Procent zbiorczy = iloraz sum. Liczby otwarć, łuków, powrotów i sygnałów sumowane. Oddzielnie tryby, klasy, ręce."
  ],
  "czas": "Node performance.now wyłącznie original.generateExercise(params), seed przed zegarem. Każda grupa 3 przebiegi po 12 rozgrzewkach (pierwsze 12), kolejność pliku, A B A B A B dla każdego trybu holdout i accomp base/stress, osobno B LH base/stress/fresh. Łącznie i per przebieg mediana/p95/max, zmiana 100*(B/A−1). Budżet A dla accomp baza 5/18/50, stress 16/33/60. D1.1 mediana/p95 LH 10/35 baza, 25/65 stress, 150 max również fresh. Fresh bez osobnego progu mediany/p95, odniesienie baza. Holdout porównanie względne. Powtarzalne = ≥2/3 dla mediany/p95, max potwierdzić w izolacji po rozgrzewce. Zachować pierwotne przekroczenia i każdy >250 ms z porównaniem.",
  "testy": "Integralność 12 skryptów, pięć sekcji i PDF bajtowo. Chromium SW block, pięć zakładek, parametry, audio i wyciszenia, SVG, druk A4, preferencje. E2 cztery pary, dwa gęste hints, sześć LH zgodnie ze zleceniem. Werdykt wg bramek zlecenia. Brak strojenia lub zmiany kryteriów."
}
```
