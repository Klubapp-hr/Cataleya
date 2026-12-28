# Dizajn

Svijetla aplikacija s jednim noćnim prizorom na vrhu glavnih ekrana. Boje su u `src/index.css` (`@theme`).

1. **Hijerarhija:** jedna velika brojka po ekranu (`--text-t6`, 72–96 px): rezultat, satnica, broj dana do početka, broj utakmica uživo ili mjesto u skupini. Satnica i dvoznamenkasti rezultat su manji (`.vrijeme`) da ne dođu do grbova.
2. **Mreža 8:** razmaci su 8, 16, 24, 32…; 4 samo unutar sitnih dijelova. Čuva `src/lib/mreza.test.ts`.
3. **Slova:** `t1`–`t5` = 12, 14, 16, 20, 28 px i `t6`. Inter za tekst, Barlow Condensed za naslove i brojke.
4. **Slika preko cijele širine:** `Scena` (`src/components/Scena.tsx`) ide ispod zaglavlja. Fotografija turnira (`cover_path`) zamjenjuje nacrtani travnjak.
5. **Staklo:** zaglavlje, donji izbornik i `.staklo` ploče u prizoru. Kartice na svijetloj podlozi ostaju pune bijele.
6. **Svjetlo:** reflektori jači uživo, slabiji nakon kraja (`data-svjetlo`). Boje grbova razlivaju se sa strane, bez grba boje cvijeta; zeleni odsjaj pada na stranicu ispod.

Ostaje od 15. 12. 2026.: svijetla podloga, zeleno zaglavlje s crtom u bojama cvijeta, stalna bijela traka sponzora.
Visinu zaglavlja daje `--zaglavlje` u `Layout.tsx` i `HubLayout.tsx`; mijenja se zajedno s klasama `h-16` i `h-12`.
Plakat (`Poster.tsx`) i slike za Instagram (`shareImage.ts`) imaju svoja pravila za ispis.
