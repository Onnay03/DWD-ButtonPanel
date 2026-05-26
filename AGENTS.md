# Projectafspraken — DWD Button Panel

Dit document beschrijft hoe dit Dynamic Web Development-project wordt opgebouwd en onderhouden. Volg deze richtlijnen bij elke wijziging.

## Technologie

- Gebruik **vanilla HTML, CSS en JavaScript** — geen frameworks, geen Bootstrap en geen build-tools tenzij expliciet gevraagd.
- Respecteer **best practices uit een basis JavaScript-cursus**: duidelijke variabelenamen, eenvoudige functies, voorspelbare structuur.
- Maak **geen complexe code** die moeilijk uit te leggen is. Liever een extra regel met commentaar dan een slimme one-liner.

## Bestandsstructuur

Splits HTML, CSS en JavaScript correct op:

| Bestand | Rol |
|---------|-----|
| `index.html` | Structuur en semantische markup |
| `css/style.css` | Alle visuele opmaak |
| `js/script.js` | Gedrag, events en data-opvraging |

- Geen inline styles of grote `<script>`-blokken in HTML, behalve de koppeling naar `js/script.js`.
- Houd de mapstructuur eenvoudig: `css/` en `js/` naast `index.html`.

## JavaScript

- Gebruik **`document.querySelector`** en **`document.querySelectorAll`** om elementen te selecteren.
- Gebruik de **Fetch API** met **`async`/`await`** voor HTTP-verzoeken — geen jQuery of andere libraries.
- Werk **stap voor stap**: eerst structuur, dan styling, dan interactie. Test elke stap voordat je verder gaat.
- Houd code **eenvoudig en leesbaar**: korte functies, weinig nesting, geen onnodige abstracties.

Voorbeeld van de gewenste stijl:

```javascript
// Element ophalen uit de DOM
const app = document.querySelector("#app");

// Data ophalen met fetch en async/await
async function dataOphalen() {
  const response = await fetch("/api/voorbeeld");
  const data = await response.json();
  return data;
}
```

## HTML en CSS

- Gebruik een **correcte HTML5-structuur** (`<!DOCTYPE html>`, `lang`, semantische tags zoals `header`, `main`).
- Schrijf **toegankelijke markup**: betekenisvolle titels, logische koppenvolgorde, duidelijke `id`/`class`-namen.
- CSS: begin met een eenvoudige basis (reset, typografie, layout) en breid geleidelijk uit.

## Comments en documentatie

- Voeg **duidelijke comments** toe bij niet-vanzelfsprekende keuzes, zodat je de code kunt uitleggen tijdens presentatie of beoordeling.
- Comments in het **Nederlands** zijn prima voor dit project.
- Vermijd overbodige comments bij triviale regels; leg uit *waarom*, niet alleen *wat*.

## Werkwijze

1. Bepaal wat de volgende kleine stap is.
2. Pas één laag tegelijk aan (HTML, CSS of JS).
3. Controleer in de browser of het nog werkt.
4. Voeg pas daarna de volgende functie toe.

## Scope

- De huidige versie richt zich op **basisstructuur en geleidelijke uitbreiding**.
- Bouw geen volledige applicatie in één keer; voeg features toe wanneer de basis stabiel is.
- Bij twijfel: kies de **eenvoudigste werkende oplossing**.
