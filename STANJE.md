# Stanje

Ažurirano: 28. 12. 2026. (Claude)

- **U tijeku, nije objavljeno:** grana `redizajn-sest-nacela` – novi izgled po `docs/DESIGN.md` (početna, turnir, utakmica, momčad, raspored, tablice; ostali ekrani samo razmaci i slova). Baza, pravila i server nisu mijenjani. Čeka Markov „da” za spajanje u `main`.
- **Kod:** GitHub `Klubapp-hr/Cataleya` (stara adresa `brazzadevelopment/cataleya` samo preusmjerava), grana `main` (= `cataleya-hub`).
- **Uživo:** https://cataleya.klubapp.hr – svijetli izgled, otvara se u svakom pregledniku, bez trake „Dodaj na početni zaslon” (aplikacija kasnije ide u App Store i Google Play). Ključić za prijavu u „Više”.
  Stara adresa cataleya-seven.vercel.app više ne radi.
- **Cilj:** jedna besplatna aplikacija za sve turnire Cataleya Cupa (Indoor, Proljeće, Jesen) – `docs/PRD.md`.
- **Dizajn:** Figma „Cataleya Cup – dizajn” (https://www.figma.com/design/xY9r320cnDXr9Jt8VR8xrs): osnove, dijelovi, ekrani Turnir uživo i Ždrijeb uživo (preneseni u aplikaciju 15. 12.), Indoor objave i QR plakat.
- **Gotovo 15.–20. 12.:** novi prvi ekran turnira (uživo i sljedeće), ždrijeb uživo računa i utakmice u tijeku, traka sponzora iznad izbornika,
  grbovi u karticama/ždrijebu/tablicama, slike za Instagram (Uređivanje → Instagram: rezultati dana po danu i godištu, karusel po 7; svaka utakmica, finale s pobjednikom; gumb na stranici utakmice; `src/lib/shareImage.ts`).
- **Indoor 2027 u bazi (probno):** 15.–31. 1. 2027., Školska dvorana Sv. Filip i Jakov, po godištima 2014./15., 2016./17., 2018./19. (potvrdio Marko 20. 12.),
  72 ekipe iz 30 klubova Zadarske županije s grbovima; format prema Indooru 2026 (023.hr). Grbova nema za NŠK Podgradina i NK Zrmanja. Proljeće 2027 ima izmišljene momčadi.
- **Sljedeće:** struktura vikend/lokacija/teren/polovica, sponzori po turniru, engleski jezik, QR na teren, Tablice/Raspored/Moje u novom izgledu.
- **Čeka Marka:** Grokov odgovor, prave prijave za Indoor, zapisničar po polovici ili terenu, pravila turnira (ispadanje), sponzori i logotipi, grbovi Podgradine i Zrmanje.
