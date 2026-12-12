# Tafeltrainer

Oefen de maaltafels van 1 tot 10 in korte reeksen, zonder tijdsdruk. Voor het 2de tot 4de leerjaar (7 tot 10 jaar).

![De Tafeltrainer op een Chromebook](screenshot.png)

Dit is een uitgewerkte app van [Schoolwijs](https://www.schoolwijs.be), gebouwd op het hero-sjabloon
[`template-app`](https://github.com/schoolwijs/template-app). De motor van het sjabloon regelt de reeks, het terugbrengen van foute sommen en het leerbewijs. Deze repo
levert de leerstof, de uitleg bij fouten en het uiterlijk: een rustige kaart met een grote som en een toetsenbord.

## Zo oefent een leerling

1. **Kies je tafels**: tik op één of meer tafels en druk op *Start mijn reeks*. De leerkracht kan de tafels en het aantal
   vragen ook vooraf kiezen bij het toewijzen.
2. **Beantwoord de som.** De som staat groot in beeld. De leerling typt het antwoord op het toetsenbord van de app, of op een
   gewoon toetsenbord, en drukt op *Controleer*.
3. **Meteen feedback.** Is het antwoord juist, dan staat er *Helemaal goed!*. Is het fout, dan volgt een vriendelijke uitleg, bv.
   "Bijna! 7 × 3 = 21. Jij gaf 24. Dat is 8 × 3, de buurtafel." Een foute som komt na drie andere vragen één keer terug, in de plaats van een nieuwe som, en vroeg in
   de volgende reeks. Een reeks heeft dus altijd evenveel vragen als je koos.
4. **Resultaat**: de score en de sommen om nog eens te oefenen.

Een tafel is beheerst na drie juiste antwoorden op rij.

Op het digibord (modus `classroom`) staat de som nog groter. De leerkracht toont het antwoord met *Toon antwoord* en gaat
met *Volgende* naar de volgende som.
Een leerkracht die de app probeert, kan met **Verkennen** een tafel en een scherm kiezen.

## Op Schoolwijs

Het manifest staat in [`app/schoolwijs.json`](app/schoolwijs.json).

| Wat | Waarde |
|---|---|
| Vaardigheden | `tafel-1` tot en met `tafel-10`, elk met het onderwijsdoel `lo:l4-2-2-17` |
| Instellingen | `skills` (welke tafels), `aantal` (nieuwe vragen, 5–30) en `voorlezen` |
| Mijlpalen | een hele tafel beheersen, drie tafels beheersen en vijf keer na elkaar juist |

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
