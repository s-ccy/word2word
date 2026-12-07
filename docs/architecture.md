# Architecture

Word2Word is a single-page web app. All game logic runs in the browser. There is no server or database. The only data the app loads is the word list, and the only thing it stores is your settings.

## Layers

The code is organised in four layers. Each layer only depends on the layers below it.

```
components/   Screens and UI pieces (what you see)
   │
hooks/        React glue: connects components to game state and services
   │
game/         Pure game rules (no browser APIs, easy to test)
   │
services/     Browser and data work: dictionary, pathfinding, sound, storage
```

| Layer | Folder | Role | Examples |
| --- | --- | --- | --- |
| Components | `src/components/` | Draw screens and forward user actions | `GameBoard`, `GameResults`, `PlayerSetup` |
| Hooks | `src/hooks/` | Hold React state and call services | `useGame`, `useDictionary`, `useSettings`, `usePlayerTimer` |
| Game rules | `src/game/` | Decide what a valid move is and how points are scored | `gameReducer`, `wordValidation`, `scoring`, `wordPairGenerator`, `players` |
| Services | `src/services/` | Talk to the outside world (files, storage, sound) and run graph algorithms | `dictionaryService`, `pathfindingService`, `computerPlayerService`, `storageService`, `audioService` |

Styles live in `src/styles/`. `src/main.tsx` mounts the app, and `src/App.tsx` decides which screen to show. Shared domain types live in `src/types.ts`, and the compiler settings are in `tsconfig.app.json` (see [support/compiling-typescript.md](./support/compiling-typescript.md)).

## Startup sequence

1. `index.html` loads `src/main.tsx`.
2. `main.tsx` renders `App`.
3. `App` reads saved settings with `useSettings`, then calls `useDictionary(settings.dictionary)`. That fetches the chosen word list (by default `/words_common.txt`) and parses it with `parseDictionaryText`.
4. While the dictionary is loading, `LoadingScreen` is shown. If loading fails, it shows the error and a retry button. Changing the dictionary in Options shows this screen briefly while the new list loads.
5. `useSettings` reads saved settings from `localStorage` through `loadSettings`. Settings without a `dictionary` field get the default.
6. Once the dictionary is ready, the main menu is shown.

## Screen flow

`App` keeps a single `screen` value. The screens are:

```
menu ──► setup (PlayerSetup) ──► length (WordLengthSelection) ──► game (GameBoard) ──► results (GameResults)
 │                                    ▲                                                   │
 ├──► options (GameOptions)           └──────── Change length ────────────────────────────┤
 └──► help (HelpPage)                                                                     └── Play again / Main menu
```

When the game status becomes `finished`, `App` shows `GameResults` instead of `GameBoard`.

## Game state

All game state lives in one reducer, `gameReducer` (`src/game/gameReducer.ts`). Components never change game state directly. They send actions, and the reducer returns the next state. Actions are a TypeScript discriminated union, so the compiler checks that each action has the right payload.

| Action | Meaning |
| --- | --- |
| `START_GAME` | Create a new game with players, starting word, target word, and minimum steps |
| `SUBMIT_MOVE` | A player submits a new word (or a repeated word) |
| `SKIP_TURN` | The current player gives up the turn |
| `NEXT_PLAYER` | Pass the turn to the next player after a move |
| `RESET` | Return to the idle state |

Every move action includes a `gameId` and `turnNumber`. The reducer ignores an action if either does not match the current game, if the wrong player sends it, or if the game is waiting for **Next player**. This protects against double clicks and late computer timers.

## Turn flow

1. A human types a word in `WordInput`. `useGame.submitWord` checks it with `validateMove` (same length, one letter changed, in the dictionary).
2. If valid, the reducer applies `scoreWordMove` or `scoreSkip` and sets `awaitingNext`.
3. The player presses **Next player** (`TurnControls`), which dispatches `NEXT_PLAYER`.
4. If the current player is a computer, `useGame` starts a timer (based on the thinking-delay setting). When it fires, `chooseComputerMove` picks a move or a skip, and the reducer applies it the same way.
5. Reaching the target word ends the game.

## Word graph and pathfinding

`pathfindingService.ts` builds a graph of all words of one length. Two words are connected if they differ by exactly one letter.

To build the graph quickly, each word is indexed under its "wildcard" forms (for example `cat` is stored under `_at`, `c_t` and `ca_`). Two words that share a wildcard are neighbours. This avoids comparing every word with every other word.

The graph is built once per word length and cached. On top of it the app uses:

- **Breadth-first search (BFS)** to find shortest distances. It checks that a word pair is reachable and finds the minimum number of steps.
- **Candidate paths** for the computer player (`findCandidatePaths`).
- **A suggested path** on the results screen (`findShortestPath`).

The search stops after `DEFAULT_MAX_NODES` (200,000) words, so it cannot run forever.

## Word-pair generation

`generateWordPair` (`src/game/wordPairGenerator.ts`) picks a random starting word, runs one BFS from it, and chooses a random target that is at least `minSteps` moves away. Because the BFS only visits reachable words, every chosen pair is connected.

- Random starts are tried first (40 attempts).
- If that fails, the function scans up to 2,000 shuffled starts.
- If nothing is found, it throws a `WordPairError` with code `NO_REACHABLE_PAIR`. `App` shows the message on the length screen.

The default `minSteps` is 6. You can change it on the **Options** screen (see [components-and-functions.md](./components-and-functions.md#options)).

**Limitation and cap:** the 16-letter word list is very sparse. Only about 560 of its roughly 5,200 words have any one-letter neighbour, and the connected groups are tiny. A 6-step pair therefore does not exist at 16 letters. To avoid that dead end, `effectiveMinSteps` (in `wordPairGenerator.ts`) caps the minimum steps at 2 for 16-letter games. `MAX_MIN_STEPS_BY_LENGTH` holds the cap, and `useGame.startGame` applies it when a game starts. The stored setting is not changed. `generateWordPair` itself is unchanged and still reports `NO_REACHABLE_PAIR` if a larger value is passed in.

## Computer player

`chooseComputerMove` (`src/services/computerPlayerService.ts`) works like this:

1. If the target is one change away, it takes the target.
2. Otherwise it looks at up to 5 shortest paths towards the target (`findCandidatePaths`) and scores each possible first step. The score favours steps that get closer to the target and that use the points pool (`POOL_CARRY_WEIGHT` = 0.75).
3. If no valid step exists, it skips.

A repeated word is a legal computer move, just as it is for humans.

## Settings storage

Settings are saved in `localStorage` under the key `word2word.settings`. `sanitizeSettings` checks each field when it is loaded or saved. An invalid field is replaced with its default, so bad data never stops the app from starting. Corrupt JSON is handled the same way and logged with `console.warn`.

Saved fields: `roster`, `orderMode`, `soundEnabled`, `minSteps`, `thinkingDelay`.

## Sound

`audioService.ts` creates short tones with the Web Audio API, so no audio files are needed. Browsers only allow audio after a user action, so `unlockAudio` is called on the first click.

## Tests

Tests live next to the code they check (`*.test.ts` / `*.test.tsx`). They run in Node with a simulated browser (jsdom), and the test files are type-checked by the same `tsc -b` step as the app. See [build-test-run.md](./build-test-run.md).
