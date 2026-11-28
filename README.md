# Letterbound

A two-stage themed word puzzle game built with vanilla HTML, CSS and JavaScript.

## The actual puzzle format

1. Each chapter gives a theme and a letter grid (6×6 on easy chapters, up to 8×8 on hard ones).
2. Find the five theme words by tracing a continuous chain of neighbouring letters. Horizontal, vertical and diagonal steps are allowed, and a cell cannot be reused within one word. **Any** valid chain that spells the word counts. Drag along it, or tap its tiles in any order.
3. The answer slots show each word's length.
4. Find those same five words again in the larger word-search grid. Easy chapters use across, down and one diagonal. Medium adds reversed and upward words. Hard uses all eight directions.
5. Once the five words are found, a clue appears. Find the hidden **bridge word** that fits it to finish the chapter. Each bridge word leads into the next chapter's theme.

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

```bash
npm test   # or: node tests/validate.mjs
```

Every chapter is generated from a fixed seed, so it is identical on every device and on every replay. Before a puzzle is shown it is validated:

- every theme word has a valid trace through touching tiles;
- every word-search word, including the bridge word, appears **exactly once** in a straight line (filler letters are redrawn if they spell a word a second time);
- every recorded path spells its word.

The test generates all 40 chapters plus a year of daily puzzles (406 puzzles) and runs the same checks the game uses to accept an answer.

## Scoring

Score combines accuracy (wrong guesses count against it), time and hints, with a ×1.5 or ×2 multiplier for two- and three-star chapters. Accuracy is the share of correct finds out of all finds plus wrong guesses.

## Saving

Progress, settings and an unfinished chapter are stored in `localStorage`. Leave a chapter mid-way and **Continue** resumes it where you left off. Dark mode follows your device until you pick one.

No backend or third-party JavaScript dependencies are required.
