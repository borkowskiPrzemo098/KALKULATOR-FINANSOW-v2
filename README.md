# Kalkulator Finansów Rodzinnych v2

Aplikacja webowa do zarządzania budżetem domowym — dostęp z dowolnego
urządzenia (telefon, tablet, komputer), zbudowana od nowa z naciskiem na
**natychmiastową reakcję na dotyk na telefonie**. Logowanie samym loginem i
hasłem (bez e-maila, bez numeru telefonu). Dane każdego użytkownika są od
siebie odizolowane. Konta zakłada się samodzielnie przez `/signup`;
administrator zarządza użytkownikami (reset hasła, usuwanie kont) w panelu
`/admin/users`.

## Wydajność — zero opóźnienia po kliknięciu/tapnięciu

To była jedyna twarda wada poprzedniej wersji i priorytet tego rebuildu:

1. **Warstwa systemowa** — `viewport` ustawiony poprawnie
   (`width=device-width`) usuwa starą 300ms zwłokę przeglądarki mobilnej na
   tap (czekanie na ewentualny podwójny tap do zoomu), `touch-action:
   manipulation` na każdym przycisku/linku dobija resztki tego opóźnienia
   tam, gdzie przeglądarka i tak by je stosowała.
2. **Warstwa wizualna** — każdy przycisk ma czysto-CSS-owy stan `:active`
   (natychmiastowe, 80ms free od JS, zanim jakikolwiek handler zdąży się
   wykonać) — palec/kursor od razu "czuje", że coś się kliknęło.
3. **Warstwa danych — to była prawdziwa przyczyna odczuwalnego lagu.**
   Poprzednia wersja po każdym dodaniu/edycji/usunięciu wołała
   `router.refresh()`, czyli pełny round-trip do serwera (Server Component
   render) zanim UI się zmieniło — na wolniejszym łączu komórkowym to było
   wyraźnie odczuwalne opóźnienie. Tutaj każda lista (transakcje, kategorie,
   reguły cykliczne, użytkownicy) trzyma stan lokalnie w komponencie
   klienckim i aktualizuje się **optymistycznie, w tej samej klatce co
   kliknięcie** — zapytanie do API leci w tle i tylko cofa zmianę, jeśli
   naprawdę się nie powiedzie. Zobacz `dashboard-panel.tsx`,
   `categories-panel.tsx`, `recurring-panel.tsx`, `users-panel.tsx`.

## Stack

- [Next.js](https://nextjs.org/) (App Router, TypeScript, Tailwind CSS)
- [Prisma](https://www.prisma.io/) + PostgreSQL
- Autoryzacja własna: hasła haszowane `bcrypt`, sesja w bezpiecznym
  ciasteczku (httpOnly, JWT).

## Funkcje

- Rejestracja i logowanie samym loginem/hasłem, bez maila.
- Dodawanie/edycja/usuwanie transakcji (przychód/wydatek), z opisem,
  kategorią i datą.
- Filtrowanie okresu: dzień / tydzień / miesiąc / rok, z nawigacją wstecz i
  wprzód.
- Podsumowanie przychodów, wydatków i bilansu za wybrany okres.
- Kategorie własne: nazwa, ikona, kolor, opcjonalny miesięczny limit
  budżetu (pasek postępu na dashboardzie, licznie zawsze od bieżącego
  miesiąca kalendarzowego).
- Wykres kołowy (donut) wydatków wg kategorii — przeciągalny, z panelem
  szczegółów po kliknięciu wycinka.
- Transakcje cykliczne (np. czynsz, wypłata) — reguła "co miesiąc, dnia X",
  materializuje się automatycznie jako zwykła transakcja.
- Motyw jasny/ciemny.
- Panel admina (`/admin/users`): reset hasła dowolnego użytkownika,
  usuwanie kont.

## Bezpieczeństwo

- Hasła nigdy nie są przechowywane jawnie — tylko jako hash `bcrypt`
  (12 rund).
- Sesja logowania żyje w ciasteczku `httpOnly` — niedostępnym dla
  JavaScriptu w przeglądarce (ochrona przed XSS).
- Każde zapytanie do bazy filtruje dane po `userId` zalogowanej osoby —
  jeden użytkownik nie może odczytać ani usunąć transakcji innego.
- Brak automatycznego resetu hasła e-mailem (aplikacja świadomie nie
  zbiera e-maili ani telefonów) — hasło może zresetować wyłącznie
  administrator, przez panel `/admin/users`.
- Repozytorium jest publiczne, ale zawiera wyłącznie **kod aplikacji**.
  Żadne hasła ani dane finansowe użytkowników nigdy tu nie trafiają —
  żyją wyłącznie w bazie danych.

## Uruchomienie lokalnie

1. Zainstaluj zależności:

   ```bash
   npm install
   ```

2. Skopiuj `.env.example` do `.env` i uzupełnij `DATABASE_URL` (Postgres)
   oraz `JWT_SECRET` (losowy ciąg, np. `openssl rand -hex 32`):

   ```bash
   cp .env.example .env
   ```

3. Utwórz tabele w bazie:

   ```bash
   npm run db:push
   ```

4. Uruchom serwer developerski:

   ```bash
   npm run dev
   ```

   Aplikacja będzie dostępna pod `http://localhost:3000`.

5. Zarejestruj pierwsze konto na `/signup`, a następnie nadaj mu
   uprawnienia administratora (potrzebne do zarządzania użytkownikami):

   ```bash
   npm run set-admin -- twoj-login
   ```

## Wdrożenie (żeby mieć dostęp z każdego urządzenia)

Najprościej wdrożyć na [Vercel](https://vercel.com/) (darmowy plan
wystarczy na start):

1. Zaimportuj to repozytorium z GitHuba na Vercel.
2. W kreatorze importu dodaj bazę danych: zakładka **Storage → Create
   Database → Postgres** — `DATABASE_URL` doda się do projektu
   automatycznie.
3. Dodaj zmienną środowiskową `JWT_SECRET` (losowy długi ciąg).
4. Deploy — aplikacja dostanie publiczny adres
   `https://twoja-nazwa.vercel.app`, dostępny z telefonu, tabletu i
   komputera.
5. Po pierwszym wdrożeniu nadaj sobie uprawnienia admina poleceniem
   `npm run set-admin -- twoj-login` uruchomionym lokalnie z tym samym
   `DATABASE_URL` co produkcja.

## Struktura projektu

```
src/app/                  strony (App Router)
  page.tsx                strona główna
  login/, signup/          logowanie i rejestracja (login + hasło)
  (app)/dashboard/         panel po zalogowaniu (chroniony) + dashboard-panel.tsx (stan optymistyczny)
  (app)/categories/        kategorie + categories-panel.tsx
  (app)/recurring/         transakcje cykliczne + recurring-panel.tsx
  admin/users/             panel admina + users-panel.tsx
  api/auth/                logowanie, rejestracja, wylogowanie
  api/admin/users/         reset hasła, usuwanie kont (tylko admin)
src/lib/auth.ts            sesja JWT w ciasteczku httpOnly
src/lib/prisma.ts          klient Prisma
src/lib/recurring.ts       materializacja reguł cyklicznych w transakcje
prisma/schema.prisma       schemat bazy danych
scripts/set-admin.ts       nadanie uprawnień admina (lokalnie, poza appką)
```
