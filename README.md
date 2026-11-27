# Letterbound

A two-stage themed word puzzle game built with vanilla HTML, CSS and JavaScript.

## The actual puzzle format

1. Each level gives a theme and a 5×5 letter grid.
2. Find the five theme words by tracing a continuous chain of neighbouring letters. Horizontal, vertical and diagonal steps are allowed, and a cell cannot be reused within one word.
3. The answer slots show each word's length. One outlined position in every word marks the letter that contributes to the final key.
4. Find those same five words again in the large word-search grid. Depending on difficulty, words can run horizontally, vertically, diagonally, forwards or backwards.
5. Complete both stages to reveal the key, earn a score and unlock the next level.

## Run locally

```bash
python3 -m http.server 8000
```

Open http://localhost:8000.

## Project structure

- `index.html` — application shell
- `css/style.css` — responsive light/dark interface
- `js/main.js` — menu, level selection, settings and progress flow
- `js/game.js` — puzzle interactions, timer, hints and scoring
- `js/puzzleGenerator.js` — theme-grid and word-search generation with solution coordinates
- `js/wordSearch.js` — straight-line word-search path helpers
- `js/progress.js` — localStorage persistence
- `js/ui.js` — shared interface helpers

## Validation

The 5×5 generator places every theme word as an adjacent-cell path and validates each letter against its recorded path. The word-search generator records and validates every placed word. All 12 levels were generated and checked at Easy, Medium and Hard settings (36 generated puzzles).

No backend or third-party JavaScript dependencies are required.
