# pozwolenieTest

Prosta aplikacja przeglądarkowa do próbnego egzaminu i treningu z zakresu
ustawy o broni i amunicji.

Na ekranie startowym można wybrać zestaw pytań:

- `Kolekcja` — dane z `js/data/questions.json`,
- `Sport` — dane z `js/data/questions_sport.json`.

## Uruchomienie

Projekt korzysta z modułów ES oraz `fetch`, dlatego należy uruchomić go przez
lokalny serwer HTTP, na przykład:

```sh
npx http-server .
```

Następnie otwórz `http://localhost:8080/index.html`.

## Testy

```sh
npm test
```

## Konfiguracja egzaminu

Liczba pytań, czas i próg zaliczenia znajdują się w `js/config.js`. Są to reguły
aplikacji szkoleniowej. Przed traktowaniem wyniku jako odpowiadającego
oficjalnemu egzaminowi należy zweryfikować je z aktualnymi wymaganiami właściwej
instytucji.
