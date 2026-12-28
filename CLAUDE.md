# Cataleya Cup – upute za Claudea

Službena aplikacija dječjih nogometnih turnira Cataleya Cup. Razgovaramo samo na hrvatskom; Marko nije programer.

- **Što gradimo:** `docs/PRD.md`. **Dizajn:** `docs/DESIGN.md`. **Stanje:** `STANJE.md`. Organizator: `UPUTE.md`. Trgovine: `STORE.md`. Pitanja o pravilima: `OTVORENA-PITANJA.md`.
- **Pokretanje:** `npm install`, `npm run dev` (demo, bez baze). **Provjere:** `npx tsc -b --noEmit`, `npx vitest run`, `npm run build`.
- **Objava:** spoji u `main` → `git push origin main` (i `main:cataleya-hub`) → restart Coolify servisa Cataleye
  (`POST https://server.klubapp.hr/api/v1/services/evpg708ww3hi7bfvqlwxgfne/restart`, token iz okoline) → provjeri
  https://cataleya.klubapp.hr. Prije pusha uvijek `npm run build:edge` (api se pokreće iz `supabase/functions/api/` s GitHuba).
- **Baza:** vlastiti Supabase na `baza-cataleya.klubapp.hr`; promjene preko `rpc/sustav_sql` (service ključ iz Coolifyja) i
  uvijek i u `supabase/migrations/`. Nikad ne diraj baze KlubApp klubova.
- **Tajne** (ključevi, PIN-ovi, tokeni) nikad u repozitorij ni u razgovor. Bez imena i podataka djece.
- Nogometna pravila se ne izmišljaju – pitaj i zapiši u `OTVORENA-PITANJA.md`.
- Radi na svojoj grani; na kraju ažuriraj `STANJE.md`.
