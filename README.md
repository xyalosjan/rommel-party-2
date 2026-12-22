# Rømmel Party 2

Et norsk partyspill for 2–4 spillere på samme skjerm. Inspirert av brett- og minispillmodusen i [Pummel Party](https://store.steampowered.com/app/880940/Pummel_Party/), men med egne regler og norsk rømmel-humor.

**Mål:** Først til 15 Rømmelpoeng vinner.

## Spill

Åpne `index.html` i en moderne nettleser. Ingen installasjon eller server trengs.

- Velg 2–4 spillere.
- Kast terningen og flytt rundt brettet.
- Land på item-ruter, bruk items og vinn minispill.
- Først til 15 poeng vinner.

## Regler

### Brettet

Brettet har 24 ruter. Spillerne starter på rute 0 og flytter seg med terning (1–6). Rutene gir poeng, items, bakoverflytting, teleport eller en tilfeldig Rømmel-hendelse.

| Rute | Effekt |
|---|---|
| ➕ Poeng | Gir 1–4 Rømmelpoeng |
| 🎁 Item | Gir et tilfeldig item |
| ↩️ Bakover | Flytter 2–3 ruter tilbake |
| 🌀 Teleport | Sender spilleren til en tilfeldig rute |
| ❓ Rømmel | Poeng, bakover, teleport eller item |

### Items

Hver spiller kan bære ett item om gangen. Et nytt item erstatter det gamle.

| Item | Effekt |
|---|---|
| 🥊 Punching Glove | Slår en motspiller 3 ruter tilbake |
| 🥛 Surmelk | Motspilleren mister neste tur |
| 🐟 Fiskekake | Blokkerer neste negative effekt |
| 🫳 Rømmel-tyveri | Stjeler opptil 3 poeng |
| 🍕 Pizza | Spis og få 2 poeng |

### Minispill

Etter hver fulle runde spilles **Pizzakast**. Alle spillere stopper en oscillerende markør én gang. Jo nærmere midten, jo høyere poeng.

- 1. plass: 5 Rømmelpoeng
- 2. plass: 2 Rømmelpoeng

## Designvalg

- **Korte kamper:** 15 poeng gjør at en runde passer en spillkveld.
- **Ett item om gangen:** Tvinger spilleren til å velge mellom sabotage, forsvar og egne poeng.
- **Minispill etter hver runde:** Gir spillere som ligger bak en reell vei tilbake.
- **Norsk egenart:** Surmelk, fiskekake og rømmel gir spillet en tydelig identitet.
- **Alt synlig:** Ingen skjulte ressurser. Strategien handler om posisjonering og timing.

## Teknisk

Spillet er en selvstendig HTML-fil med innebygd CSS og JavaScript. Ingen rammeverk, byggesteg eller eksterne avhengigheter. Fungerer på desktop og mobil.

## Videre arbeid

- Flere brett og ruteeffekter
- Flere minispill, inkludert lagmodus
- Lyd og animasjoner
- Nettbasert multiplayer
- Lagring av statistikk og achievements

## Lisens

MIT. Se `LICENSE`.
