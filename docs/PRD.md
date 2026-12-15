# Cataleya Cup – što gradimo (PRD)

Ažurirano: 14. 12. 2026. (Claude, prema Markovim odgovorima). Rasprava i mišljenja Codexa i Geminija: Google Disk
`CLAUDE/Pregledi/cataleya-plan-2026-12-14/` (plan, `odgovor-codex.md`, `odgovor-gemini.md`).

## Za koga i zašto
Službena **besplatna** aplikacija Cataleya Cupa – tradicionalnih dječjih nogometnih turnira koji se ponavljaju svake godine.
Roditelj ili navijač skenira QR kod uz teren i bez prijave odmah vidi raspored, rezultate uživo, tablice i ždrijeb uživo.
Organizacija upisuje turnire i sadržaj, zapisničari rezultate (PIN). Sponzori moraju biti vidljivi – oni financiraju turnir.

## Turniri (2027.)
| Turnir | Kada / gdje | Kako se igra |
|---|---|---|
| **Indoor, dvorana Sveti Filip i Jakov** | početak 2027., prvi turnir | vjerojatno 3 vikenda, **jedan teren**, svaki vikend druge kategorije (vikendi i kategorije: čeka se); **svoji sponzori** |
| **Proljeće** i **Jesen** | Zadar i okolica | tereni **HNK Zadar**, **NK Sabunjar (Privlaka)**, **NK BCD (Murvica)**, **Banine** (Zadar Nova, ponekad BCD); teren podijeljen na **dvije polovice**, 2 utakmice istodobno |

## Glavne funkcije
1. Raspored, rezultati uživo, tablice i **ždrijeb uživo po pravilima** (privremeno stanje računa i utakmice u tijeku, jasno označeno; službeno tek nakon kraja).
2. Struktura: turnir → godina → vikend s kategorijama; lokacija → teren → igraća površina (cijeli ili polovica A/B).
   **Zapisničar po polovici ili po terenu** – još se provjerava, aplikacija mora podržati oboje (PIN pokriva jednu ili više površina).
3. **Pravila turnira** upisuje organizator (bodovi, kriteriji, tko prolazi). Pravila još nemamo – ne izmišljati, pitati organizatore.
4. **Sponzori**: zajednički za sve turnire **i** po turniru; vrte se cijeli logotipi na svim ekranima turnira.
5. **YouTube**: prenosi se samo završnica, jedna osoba → jedan link prijenosa po turniru/utakmici, gleda se u aplikaciji ili na YouTubeu.
6. Društvene mreže (poveznice, dijeljenje rezultata), vijesti, galerija, O nama, impresum, kontakt.
7. **Hrvatski i engleski** (strani klubovi).
8. Izgled: moderan, sportski, svaki turnir svoja naglasna boja i fotografija; nije „AI predložak”.

## Što NIJE u planu
- Imena strijelaca i drugi podaci o djeci (ne pišu se nigdje).
- Računi i prijava za roditelje.
- App Store i Google Play – kasnije („svoja aplikacija”), nakon prvih turnira na webu.

## Adresa i tehnika
Ostaje **https://cataleya.klubapp.hr**. Postojeća aplikacija (React, vlastiti Supabase na serveru klubapp.hr) se nadograđuje.

## Odluke (Marko, 15. 12. 2026.)
- **Sada web aplikacija, otvara se u svakom pregledniku** (QR iz kamere, WhatsApp, Safari). Chrome se samo preporučuje trakom
  (za obavijesti i ikonu). Kasnije App Store i Google Play (svoja aplikacija).
- Kartice **Indoor / Proljeće / Jesen** ostaju u donjem izborniku.
- Ključić za prijavu ide u **Više → Za organizatore** (i dno stranice turnira).
- **Svijetli izgled:** svijetla podloga, bijele kartice, tamnozeleni tekst; zelena s grba u zaglavlju, tanka crta u bojama cvijeta.
- Čeka: Grokovo mišljenje, vikendi i kategorije Indoora, zapisničar po polovici ili terenu, pravila turnira, sponzori Indoora.

## Kako znamo da radi
Na prvom vikendu Indoora: roditelj sa skeniranim QR kodom za 10 s vidi utakmicu svoje momčadi; zapisničar upisuje i bez signala;
server izdrži navalu (proba s 3.000 gledatelja prije turnira); sponzori vidljivi na svakom ekranu turnira.
