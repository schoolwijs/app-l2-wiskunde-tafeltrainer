# Tafeltrainer

Oefen de maaltafels van 1 tot 10 in korte reeksen, zonder tijdsdruk. Voor het 2de tot 4de leerjaar (7 tot 10 jaar).

![De Tafeltrainer op een Chromebook](screenshot.png)

Dit is een uitgewerkte app van [Schoolwijs](https://www.schoolwijs.be), gebouwd op het hero-sjabloon
[`template-app`](https://github.com/schoolwijs/template-app). De motor van het sjabloon regelt het adaptieve oefenen. Deze repo
levert enkel de leerstof: de tien tafels, de sommen en de uitleg bij fouten.

## Zo oefent een leerling

1. **Kies je tafels**: tik op één of meer tafels en druk op *Start*. De leerkracht kan de tafels, het aantal vragen en het
   startniveau ook vooraf kiezen bij het toewijzen.
2. **Beantwoord de som.** Elke tafel heeft drie niveaus:
   - **Niveau 1**: een rooster van stippen en drie keuzes.
   - **Niveau 2**: hetzelfde rooster, maar de leerling typt het antwoord.
   - **Niveau 3**: een getypt antwoord zonder rooster, ook omgekeerd (3 × 7 bij de tafel van 7).
3. **Fout?** Dan krijgt de leerling eerst een tip, zonder het antwoord. Daarna kan de leerling het nog eens proberen. Pas
   na de tweede poging volgt de uitleg, bv. "Bijna! 7 × 3 = 21. Jij gaf 24. Dat is 8 × 3, de buurtafel." Een foute som komt na drie
   andere vragen terug, en vroeg in de volgende reeks.
4. **Resultaat**: de score, de niveaus per tafel en de mijlpalen.

Een nieuw niveau begint met een uitgewerkt voorbeeld. Een leerling die twee keer juist antwoordt, gaat een niveau omhoog.
Na drie juiste antwoorden op niveau 3 beheerst de leerling de tafel.

Op het digibord (modus `classroom`) is alles groter, geeft de app geen XP en gaat ze niet zelf verder naar de volgende vraag.
Een leerkracht die de app probeert, kan met **Verkennen** een tafel, een niveau en een scherm kiezen.

## Op Schoolwijs

Het manifest staat in [`app/schoolwijs.json`](app/schoolwijs.json).

| Wat | Waarde |
|---|---|
| Vaardigheden | `tafel-1` tot en met `tafel-10`, elk met het onderwijsdoel `lo:l4-2-2-17` |
| Instellingen | `skills` (welke tafels), `aantal` (nieuwe vragen, 5–30), `startNiveau` (1–3) en `voorlezen` |
| Mijlpalen | een hele tafel beheersen, drie tafels beheersen, typen zonder rooster en vijf keer na elkaar juist |

**Fouttypes** (`errorTypes` in het manifest), bepaald door `classifyError` in `app/index.html`:

| Code | Betekenis | Voorbeeld bij 7 × 3 = 21 |
|---|---|---|
| `buurtafel` | het product ernaast: (a ± 1) × b of a × (b ± 1) | 24 (8 × 3) of 28 (7 × 4) |
| `optelling` | opgeteld in plaats van vermenigvuldigd | 10 |
| `omgewisseld` | de cijfers van het juiste antwoord omgewisseld | 12 |
| `andere` | geen gekend patroon | 25 |

Past een antwoord bij meer dan één patroon, dan wint het eerste uit deze lijst.

## Code

```
app/index.html         de app: deel 3 is de Tafeltrainer, de rest is de motor van het sjabloon
app/schoolwijs.json    het manifest
app/cover.svg          de afbeelding op de kaart in de bibliotheek
tests/                 node --test, op de code van deel 3
tools/                 de controles en de upgrade van de motor, van het sjabloon
docs/glossary.md       de Nederlandse woorden met hun namen in de code
```

`app/index.html` heeft vier delen, zoals het sjabloon: de stijl van Schoolwijs, de lay-out, de leerstof (`EXERCISE`) en de
motor. Pas enkel de leerstof en de eigen stijl (blok 2b) aan. Is iets een verbetering voor elke app, stel het dan voor in
`template-app`.

## Controleren

Je hebt Node 22 of later en Google Chrome nodig.

```sh
node --test                           # de tests van de leerstof
node tools/check_app.mjs app          # check.mjs van Schoolwijs en de test van elk scherm in Chrome
```

Bij elke push controleert en publiceert de workflow in `.github/workflows/schoolwijs.yml` de app. Schoolwijs vertrouwt deze
repository: een nieuwe release gaat meteen live.

## Een nieuwe versie van het sjabloon

```sh
git clone https://github.com/schoolwijs/template-app ../template-app
node tools/upgrade_motor.mjs ../template-app/app app
```

Het script vervangt de motor en de componenten. De leerstof blijft zoals ze was. Draai daarna de controles.

## Licentie

[CC BY-NC 4.0](LICENSE), © Schoolwijs.
