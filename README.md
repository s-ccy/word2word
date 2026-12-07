# Word2Word

A browser word game built with React, TypeScript, and Vite. Players change one letter at a time to turn a starting word into a target word. Computer players take turns alongside humans.

**New here?** Read the [documentation index](./docs/README.md). To install Node.js and npm for the first time, start with [docs/support/install-node-and-npm.md](./docs/support/install-node-and-npm.md). New to TypeScript? See [docs/support/typescript.md](./docs/support/typescript.md).

## Quick start

You need Node.js 22 (LTS) or newer, which includes npm.

```bash
npm install         # install the libraries (once)
npm run dev         # play in development mode at http://localhost:5173/
npm run typecheck   # check the TypeScript types (no output files)
npm test            # run the automated tests
npm run build       # type-check, then create the release copy in dist/
npm run preview     # check the release copy at http://localhost:4173/
```

`npm run build` runs `tsc -b` (type-check) before `vite build` (bundle), so a type error stops the build. See [docs/support/compiling-typescript.md](./docs/support/compiling-typescript.md) for why.

Platform-specific steps for [Windows](./docs/platforms/windows.md), [macOS](./docs/platforms/macos.md), and [Linux](./docs/platforms/linux.md) are in the docs.

## How to play

1. Choose **Start game**, then set up the players. A game needs 2 to 8 players, with at least one human. Human names can be up to 20 characters. Computers are named "Computer 1", "Computer 2", and so on.
2. Choose the turn order: random, or custom (use the move up/down buttons).
3. Choose a word length from 3 to 16 letters. The game board then appears with the status panel, but no current player is shown and nobody can play yet. Choose **Start game** on the board to begin. The first turn and the clock start then.
4. On your turn, change exactly one letter of the current word and submit. The new word must be in the dictionary, must differ from the current word by one letter, and must have the same length.
5. Scoring:
   - A new word scores 3 points plus the current points pool, and empties the pool.
   - A repeated word scores 1 point and adds 1 point to the pool.
   - Skipping scores 0 points and adds 2 points to the pool.
6. Reaching the target word scores like any other new word and ends the game.
7. After each move, press **Next player** to pass the turn. Computer turns advance the same way.
8. When the game ends, the results show the ranking, the winner (or a tie), each player's total time, and a suggested shortest path from the starting word to the target. You can play again, change the word length, or return to the menu.

The starting word counts as used, so moving back to it scores as a repeat. Each player's time is counted only during their own turns.

**Word length 16:** the 16-letter word list is very sparse, so a pair at the default minimum of 6 steps cannot be found. To keep 16-letter games playable, the game caps the minimum steps at 2 for that length. The cap is applied when a game starts, so the value you saved in Options is unchanged. Shorter lengths use your setting as entered.

## Options

- **Dictionary:** which bundled word list the game uses. Common words (default) or the full word list. The choice applies to the next game you start.
- **Sound:** short tones for moves, repeats, skips, errors, and the finish. They are synthesised in the browser, so no audio files are needed.
- **Minimum steps:** the fewest one-letter changes between the starting and target words (default 6, whole numbers of 1 or more only).
- **Computer thinking delay:** off, fast (200–500 ms), or normal (500–1200 ms).

Settings are saved in the browser's `localStorage` under `word2word.settings`. Invalid saved values fall back to defaults.

## Dictionary

Each dictionary is a text file in the project root with one word per line. The list of available dictionaries is in `src/services/dictionaryCatalog.ts` (`DICTIONARIES`):

| Option | File | Default |
| --- | --- | --- |
| Common words | `words_common.txt` | yes |
| Full word list | `words_alpha.txt` | no |

In development, Vite serves each file at `/<file name>`. The production build copies every listed file into `dist/`. To add a dictionary, put the file in the project root and add one entry to `DICTIONARIES`. The key type, the Options choice, and the build pick it up automatically. The Options screen and the word-loading code do not need other changes.

## Project layout

```
src/
  components/      screens and UI pieces
  hooks/           React hooks that connect components to game state and services
  game/            game rules: validation, scoring, word-pair generation, players, reducer
  services/        dictionary catalog and loader, word graph and pathfinding, computer player, storage, sound
  styles/          CSS
  test/            test setup
docs/              documentation
dictionaries/      dictionary files
  words_common.txt the common-words dictionary (default)
  words_alpha.txt  the full word list
```

The source is TypeScript (`.ts` and `.tsx` files). Shared types are in `src/types.ts`.

Game state changes only go through `gameReducer` (`src/game/gameReducer.ts`). See [docs/architecture.md](./docs/architecture.md) for the full design.

## Tests

Tests are written in TypeScript (`*.test.ts` and `*.test.tsx`) and use Vitest with jsdom and Testing Library. They cover the game reducer, word validation, scoring, the computer player, word-pair generation against the real dictionary, settings storage (including the dictionary choice), dictionary loading and switching, the minimum-steps input, the results page's suggested path, and a full UI journey.

```bash
npm test
```

The Vitest configuration runs test files one at a time (`fileParallelism: false` in `vite.config.ts`). This avoids worker start-up timeouts on slower machines.

## Deployment

`npm run build` creates a static `dist/` folder that any web host can serve. See [docs/production.md](./docs/production.md).
