# Letterbound

A two-stage themed word puzzle game built with vanilla HTML, CSS and JavaScript.

## The actual puzzle format

1. Each chapter gives a theme and a letter grid (5×5 on one-star chapters, up to 7×7 on three-star ones).
2. Find the five theme words by tracing a continuous chain of neighbouring letters. Horizontal, vertical and diagonal steps are allowed, and a cell cannot be reused within one word. **Any** valid chain that spells the word counts. Drag along it, or tap its tiles in any order.
3. The answer slots show each word's length.
4. Find those same five words again in the larger word-search grid (8×8 to 10×10). Easy chapters use across, down and one diagonal. Medium adds reversed and upward words. Hard uses all eight directions. Any straight line that spells a listed word counts, so a short word that also sits inside a longer one (BEE inside BEETLE) can be taken from either place.
5. Once the five words are found, a clue appears. Find the hidden **key word** that fits it, also in the word search, to finish the chapter.

## Other modes

- **Daily challenge** — seven words in one mixed word search, the same for everyone that day. Difficulty varies by day. Past days can be played or replayed from the **Daily archive**.
- **Quick challenges** — three timed word searches with target times.
- **Puzzle maker** — build a word search from your own 4–10 words and share it as a short code.
- **Achievements** — milestones for chapters, dailies, streaks, hint-free and mistake-free solves.

Daily, quick-challenge and custom results are saved separately and never change campaign points.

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
- `js/chapterText.js` — chapter names, story lines, word meanings and epilogues
- `js/rewards.js` — stars, streak rules, ranks and achievements
- `js/fx.js` — trace lines, highlighter strokes, confetti and collection line art
- `js/coach.js` — first-time walkthrough cards
- `js/audio.js` — synthesised sound effects and vibration

## Validation

```bash
npm test   # or: node tests/validate.mjs
```

Every chapter is generated from a fixed seed, so it is identical on every device and on every replay. Before a puzzle is shown it is validated:

- every theme word has a valid trace through touching tiles;
- every word-search word, including the key word, appears **exactly once** in a straight line (filler letters are redrawn if they spell a word a second time), apart from where a short word sits inside a longer listed word;
- every recorded path spells its word.

The test generates all 50 chapters plus a year of daily puzzles (419 puzzles) and runs the same checks the game uses to accept an answer.

## Releasing a change

Browsers cache the game files, so every file is loaded with a `?v=` tag. After changing anything in `css/` or `js/`, run:

```bash
npm run bump        # updates every ?v= tag in index.html and the module imports at once
npm test
```

Then commit and push as usual.

## Hints, stars and rewards

- **Hints** — tap a word's answer boxes (or a listed word) to choose it, then press **Hint**. Each press reveals a little more and shows its cost first. Theme words: meaning (−25), first letter (−50), last letter (−75), full route (−100). Word search: first tile and direction (−50), whole word (−100). Hidden word: first letter (−25), first tile (−50), whole word (−100).
- **Streaks** — finding words within 20 seconds of each other adds +10, +20, +30… (up to +50 per find). A wrong guess or a hint ends the streak.
- **Score** — 600 base + accuracy (up to +400) + time bonus (up to +300) + streak bonus − hint costs, then ×1.5 or ×2 on two- and three-star chapters.
- **Stars** — every finished chapter earns 1–3 stars: two for light hints (≤50 points) and 75% accuracy, three for no hints, 90% accuracy and a finish inside the target time (2:30, 3:30 or 4:30 by difficulty). Chapter difficulty is shown as dots so it isn't confused with earned stars.
- **Ranks** — account score lifts you from Newcomer through Reader, Word Finder, Wordsmith, Puzzler and Lexicon to Loremaster.
- **Achievements** — 20 milestones, unlocked on the results screen. Finishing a collection shows its epilogue.

Chapter names, story lines and word meanings live in `js/chapterText.js`; the test checks every theme word has a meaning that doesn't give the word away.

## Sound

Sounds are synthesised with Web Audio (`js/audio.js`), so there are no audio files: a rising note for each tile while dragging, a chime for a found word, a soft bump for a miss, and short fanfares for stages, stars and the finish. Volume and phone vibration are in Settings.

## Saving

Progress, settings and an unfinished chapter are stored in `localStorage`. Leave a chapter mid-way and **Continue** resumes it where you left off. Dark mode follows your device until you pick one.

No backend or third-party JavaScript dependencies are required.

## Resetting every player's progress

Saves live in each player's browser, so there is no server to clear. Change `SAVE_EPOCH` in `js/progress.js`: the next time anyone opens the game their campaign, scores, history and dailies start fresh. Theme, sound and text-size preferences are kept, and the first-time tour shows again.
