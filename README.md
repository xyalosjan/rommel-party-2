# Rømmel Party 2

Et norsk partyspill i nettleseren for 2–8 spillere, inspirert av brettmodus, items og minispill i Pummel Party. Alt (navn, grafikk, lyd, brett, regler) er originalt og laget i kode. Ingen assets er kopiert fra Pummel Party.

## Kjør spillet

Spillet er statisk: ingen bygging og ingen backend.

- **GitHub Pages:** aktiver Pages for repoet (Settings → Pages → Deploy from branch → `main` / root) og åpne lenken.
- **Lokalt:** kjør `python -m http.server 8000` i mappen og gå til `http://localhost:8000`.

Merk: nettlesere blokkerer ES-moduler og `fetch` når `index.html` åpnes direkte som `file://`. Da vises en forklarende feilskjerm.

## Moduser

- **Brettmodus:** 2–8 spillere (mennesker og bots), turbasert terning, forgrenet brett, liv, nøkler, pokaler, items, butikk, kister, farer og minispill-ruter.
- **Minispill-modus:** 1–8 spillere og bots, velg minispill eller tilfeldig.
- **Lokal flerspiller:** flere mennesker på samme enhet (hot-seat).
- **Online flerspiller (begrenset):** lobby med romkode via BroadcastChannel. Fungerer mellom faner/vinduer i samme nettleser. Ekte internett-spill krever PeerJS/WebRTC, som ikke er inkludert fordi alle filer må ligge lokalt i repoet. Eksterne spillere får valg i brettmodus; minispillene deres spilles av bot.

## Regler i korte trekk

- Pokalen står på en gylden rute. Gå dit (passer eller lander) med 3 nøkler for å kjøpe den. Pokalen flytter seg etterpå.
- Flest pokaler når siste runde er ferdig vinner (nøkler og liv avgjør ved likt).
- Null liv: tilbake til start, minus én nøkkel, 60 liv.
- Etter hver runde spilles et minispill: 1. plass 2 nøkler, 2. plass 1 nøkkel.
- Resultatskjermen viser rangering, pokaler, nøkler, skade, vunne minispill og drap.

## Kontroller

- Mus/touch: trykk på knappene i valgpanelet nederst.
- Tastatur: `1`–`9` velger alternativ, `Mellomrom` velger første alternativ.
- Minispill har egne kontroller som forklares i spillet (klikk, mellomrom, piltaster/A/D/dra).

## Alle 15 items

| Item | Effekt |
|---|---|
| 🥊 Boksehanske | Skyter i valgt retning, treffer første spiller innen 6 ruter (25) |
| 💥 Hagle | 45 skade på spiller innen 3 ruter |
| 🩹 Førstehjelpskoffert | +50 liv |
| 🐝 Bikube | Felle på ruta, skader andre som passerer/lander (3 runder) |
| 🧲 Magnet | Stjeler nøkkel eller item |
| 🍆 Aubergine-bombe | Du styrer den (opptil 6 steg) og detonerer: 40 skade, radius 1 |
| 🌀 Bytteportal | Bytter plass med en spiller, du kan ikke kaste etterpå |
| ⚫ Rivningskule | 55 skade på valgt spiller hvor som helst |
| 🚀 Rakettspyd | Nøyaktig 10 ruter fremover, skader spillere i veien |
| 🌵 Kaktus-kostyme | Blokkerer neste skade og Bytteportal, men ingen items mens det er på |
| 🎁 Presang | Tilfeldig belønning eller straff med avsløring |
| 🪄 Mørk tilkallingsstav | Monster jakter motstanderne i 3 runder |
| 🔫 Giga-laser | Sjelden. Advarsel, avliver målet ved rundens slutt |
| ☢️ Atomavfall-tønne | Målet får ingen items og 8 skade i 3 turer |
| 🕹️ Arkade-utfordring | Retro-minispill: vinneren tar en pokal fra taperen (eller 2 nøkler) |

Items er datadrevne i `data/items.json` (ikon, beskrivelse, målvalg, parametre, animasjon, lyd og bot-regel). Effektene ligger i `src/items.js`.

## Minispill

Rømmel-reaksjon, Knappekrig, Pizzakast, Minne-meny, Skattesøk og Støv-sprint. Hvert minispill er en egen modul i `src/minigames/` og registreres i `data/minigames.json`.

## Prosjektstruktur

```
index.html            Inngang (ingen byggesteg)
data/                 items.json, boards.json, minigames.json
src/main.js           Oppstart, moduser, effekter, online-lobby
src/game.js           Spillmotor (turer, liv, nøkler, pokaler, feller, monstre)
src/board.js          Brettgraf, avstander og linjesøk
src/view.js           Isometrisk canvas-visning
src/items.js          Item-effekter
src/bots.js           Bot-logikk
src/dice.js           Terning
src/minigames.js      Runner for minispill
src/minigames/        Ett minispill per modul
src/network.js        Online-lobby (BroadcastChannel)
src/ui.js             Menyer, HUD, valgpanel, resultater
src/audio.js          Lydeffekter og musikk (Web Audio, ingen lydfiler)
src/save.js           Innstillinger og statistikk (LocalStorage)
src/style.css         Responsiv stil
assets/               Plass til egne bilder, lyd og fonter
```

## Testing

Motoren er kjørt headless i Node med bot-kamper (2–8 spillere, alle 15 items brukt, ingen feil). UI, canvas og lyd er ikke testet i en ekte nettleser ennå.

## Videre arbeid

- Flere brett og ruteeffekter
- Ekte online via PeerJS lagt lokalt i repoet
- Egne lydfiler og sprites i `assets/`
- Flere minispill (lagmodus, simultane 8-spillers-spill)

## Lisens

MIT. Se `LICENSE`.
