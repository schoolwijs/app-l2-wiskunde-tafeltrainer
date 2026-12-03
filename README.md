# Tafeltrainer

Oefen de maaltafels van 1 tot 10 in korte reeksen, zonder tijdsdruk. Voor het 2de tot 4de leerjaar (7 tot 10 jaar).

1. **Kies je tafels**: tik op één of meer tafels en druk op *Start mijn reeks*.
2. **Beantwoord de som**: typ je antwoord met het grote cijferklavier (of met je toetsenbord) en druk op
   *Controleer*.
3. **Meteen feedback**: bij een fout legt de app vriendelijk uit wat er waarschijnlijk gebeurde, bv.
   "Bijna! 7 × 3 = 21. Jij gaf 24 — dat is 8 × 3, de buurtafel."
   De som komt na drie andere terug, en ook vroeg in de volgende reeks.
4. **Resultaat**: je score en de sommen die je nog eens kunt oefenen.

Op het digibord (modus `classroom`) toont de app de som heel groot, zonder invoer. De leerkracht klikt op
*Toon antwoord* en *Volgende*.

## Standalone openen

De app is gewone HTML, CSS en JavaScript (ES-modules), zonder build-stap of dependencies. Browsers laden ES-modules
niet vanaf `file://`, dus start een lokale webserver:

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

Standalone gelden de standaardinstellingen: tafels 2, 3, 4 en 5 en reeksen van 10 vragen. De laatst gekozen tafels
worden onthouden in `localStorage`.

## Op Schoolwijs

Deze app is een minisite voor het Schoolwijs-platform (manifest: [`schoolwijs.json`](schoolwijs.json)). Ze laadt de
SDK (`/_sdk/v1.js`) en de UI-kit (`/_sdk/v1/theme.css`) als ze er zijn. Zonder die bestanden werkt alles gewoon,
met een eigen terugvalstijl in `css/style.css`.

| Primitive | Gebruik |
|---|---|
| `Schoolwijs.connect()`, `sw.ready()` | verbinden en het laadscherm van de speler verbergen |
| `context.settings` | `tables` (welke tafels) en `count` (aantal vragen, 5–30) uit de toewijzing |
| `context.assignment` | bij een toewijzing koos de leerkracht de tafels al: de app slaat de tafelkeuze over |
| `context.mode` | `classroom`: digibordweergave zonder invoer en zonder XP |
| `context.learner.alias` | de voornaam op de resultaatkaart |
| `evidence.answer()` | per vraag: item (`7x3`), vaardigheid (`tafel-7`), juist/fout, antwoord, verwacht antwoord, fouttype en bedenktijd |
| `reward.xp` | de XP die de speler toekent, getoond als "+5 XP" (verborgen als het 0 is) |
| `progress()` | "Vraag 3 van 10" in de voortgangsbalk van de speler |
| `evidence.complete()` | einde van de reeks, met score en maximum |
| `storage` | de laatst gekozen tafels en de sommen die fout gingen, via de `localStorage`-shim van de SDK |

**Fouttypes** (`errorTypes` in het manifest), bepaald door `js/errors.js`:

| Code | Betekenis | Voorbeeld bij 7 × 3 = 21 |
|---|---|---|
| `buurtafel` | het product ernaast: (a ± 1) × b of a × (b ± 1) | 24 (8 × 3) of 28 (7 × 4) |
| `optelling` | opgeteld in plaats van vermenigvuldigd | 10 |
| `omgewisseld` | de cijfers van het juiste antwoord omgewisseld | 12 |
| `andere` | geen gekend patroon | 25 |

Past een antwoord bij meer dan één patroon, dan wint het eerste uit deze lijst.

## Code

```
index.html          schermen: tafels kiezen, vraag, feedback, resultaat
css/style.css       terugvalstijl (zelfde tokens als de Schoolwijs UI-kit) en lay-out
js/app.js           schermen, cijferklavier en de koppeling met de SDK
js/quiz.js          reeksen maken (puur, getest)
js/errors.js        fouttypes bepalen (puur, getest)
js/feedback.js      uitleg bij een fout (puur, getest)
tests/              node --test, zonder dependencies
```

Tests draaien:

```bash
node --test
```

## Licentie

[CC BY-NC 4.0](LICENSE), © Schoolwijs.
