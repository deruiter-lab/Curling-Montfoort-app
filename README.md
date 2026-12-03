# Curling Montfoort app

Web-app voor Curling Montfoort (twee banen bij Boer Hans): een virtuele spelleider die groepen op weg helpt.

- **Speluitleg**: snelstart-regels (5 kaartjes) en complete spelregels met geanimeerde telvoorbeelden en roller-animaties.
- **Toernooi starten**: teamindeling, toernooischema (iedereen tegen iedereen, poules per baan met finales, husselvorm), scorehulp per wedstrijd en automatische stand.

## Gebruik

Open `index.html` in een browser. Alles werkt zonder server; gegevens worden alleen in de browser van het apparaat bewaard.

Via GitHub Pages (Settings → Pages → branch `main`, map `/`) krijgt de app een eigen webadres, handig voor een QR-code bij de banen.

## Opbouw

- `index.html` – de gebouwde app (één bestand, plus de afbeeldingen in `img/`).
- `src/` – de bronbestanden:
  - `template.html` – opmaak, opzet/teams/schema/stand en navigatie
  - `engine.js` – rekenkern: varianten, schema's en stand
  - `spelen.*` – introductiescherm, snelstart-regels en scorehulp
  - `regels.*` – complete spelregels met animaties
  - `build.py` – voegt alles samen tot `index.html` (`cd src && python3 build.py`)

## Spelregels en toernooiregels (kort)

- Winnende steen 2 punten, elke volgende steen van dezelfde kleur op rij +1 (max. 5).
- Eerste beurt begint geel; daarna de winnaar van de beurt; bij geen punten begint wie deze beurt begon; na een roller begint wie de roller gooide.
- Roller: beurt stopt, tegenpartij krijgt 2 punten (4 bij de laatste steen).
- Stand: winst 3, gelijk 1, verlies 0; daarna doelsaldo, totaal stenenpunten, onderling resultaat.
