# Components and functions reference

This page lists every module in `src/` and what it does. Module names link to the code. The [architecture page](./architecture.md) explains how the pieces fit together.

## Options

Players reach the Options screen from the main menu. The settings it changes are saved automatically.

| Setting | Values | Default |
| --- | --- | --- |
| Dictionary | Common words (default) or Full word list | Common words |
| Play sound effects | on / off | on |
| Minimum steps | whole number, 1 or more | 6 |
| Computer thinking delay | Off, Fast (200–500 ms), Normal (500–1200 ms) | Normal |

**Dictionary** chooses which bundled word list the next game uses. `words_common.txt` is the default. Changing it reloads the word list, and the new list is used from the next game onward. Options is only reachable from the main menu, so a game in progress is never affected.

**Minimum steps** is the fewest one-letter changes that must separate the starting and target words. Values that are not whole numbers of at least 1 (such as an empty box) are ignored. For 16-letter words the game caps the minimum at 2 when a game starts, because the 16-letter word list cannot support larger gaps. Your saved value is kept. Any other value that is too large for the chosen length will produce a "could not find a reachable pair" message on the length screen.

## Entry point and screens (`src/components/`)

| File | Export | What it shows / does |
| --- | --- | --- |
| [main.tsx](../src/main.tsx) | (mounts `App`) | Starts React in the page. Throws a clear error if the page has no `#root` element |
| [App.tsx](../src/App.tsx) | `App` | Chooses which screen is visible (the `Screen` union type); starts games; catches start errors |
| [LoadingScreen.tsx](../src/components/LoadingScreen.tsx) | `LoadingScreen` | Dictionary loading, error, and retry |
| [MainMenu.tsx](../src/components/MainMenu.tsx) | `MainMenu` | Start, Options, and Help buttons |
| [PlayerSetup.tsx](../src/components/PlayerSetup.tsx) | `PlayerSetup` | Add or remove humans and computers, edit names, choose turn order |
| [WordLengthSelection.tsx](../src/components/WordLengthSelection.tsx) | `WordLengthSelection` | Pick 3–16 letters with word counts; shows start errors |
| [GameOptions.tsx](../src/components/GameOptions.tsx) | `GameOptions` | Dictionary, sound, minimum steps, thinking delay |
| [HelpPage.tsx](../src/components/HelpPage.tsx) | `HelpPage` | In-app rules |
| [GameBoard.tsx](../src/components/GameBoard.tsx) | `GameBoard` | The playing screen: current word, target, scoreboard, history, controls |
| [WordInput.tsx](../src/components/WordInput.tsx) | `WordInput` | Text box for a human's word; sends it to `onSubmit` |
| [TurnControls.tsx](../src/components/TurnControls.tsx) | `TurnControls` | Skip and Next player buttons |
| [Scoreboard.tsx](../src/components/Scoreboard.tsx) | `Scoreboard` | Points, turn time, and the current player for each player |
| [WordHistory.tsx](../src/components/WordHistory.tsx) | `WordHistory` | Every word played, by whom, and the points |
| [GameResults.tsx](../src/components/GameResults.tsx) | `GameResults` | Ranking, winner or tie, each player's time, word history, and the **suggested path** (shortest route from the starting word to the target, with the step count) |

## Hooks (`src/hooks/`)

| File | Export | Purpose |
| --- | --- | --- |
| [useDictionary.ts](../src/hooks/useDictionary.ts) | `useDictionary(key)` | Loads the chosen dictionary, reloads it when `key` changes (clearing the path caches), and returns `{ status, error, retry }` |
| [useSettings.ts](../src/hooks/useSettings.ts) | `useSettings()` | Returns `[settings, updateSettings]`; saves on each change |
| [useGame.ts](../src/hooks/useGame.ts) | `useGame({ soundEnabled })` | Owns the game reducer. Returns `startGame`, `submitWord`, `skipTurn`, `nextPlayer`, `resetGame`, and the current player info. `startGame` applies `effectiveMinSteps`. Runs the computer's turn timer |
| [usePlayerTimer.ts](../src/hooks/usePlayerTimer.ts) | `usePlayerTimer(turnStartedAt, active)` | Refreshes every 250 ms so the scoreboard shows live turn time |


## Game rules (`src/game/`)

| File | Exports | Purpose |
| --- | --- | --- |
| [gameReducer.ts](../src/game/gameReducer.ts) | `GAME_STATUS`, `ACTIONS`, `initialGameState`, `getCurrentPlayer`, `gameReducer`, `rankPlayers` | All game state changes. `rankPlayers` sorts by points (highest first), then by name; players with equal points share a rank and are marked `tied` |
| [wordValidation.ts](../src/game/wordValidation.ts) | `MOVE_ERROR_MESSAGES`, `normalizeWord`, `countChangedLetters`, `checkTransformation`, `validateMove` | Checks a proposed word: length, exactly one letter changed, and dictionary membership |
| [scoring.ts](../src/game/scoring.ts) | `NEW_WORD_POINTS` (3), `REPEAT_WORD_POINTS` (1), `REPEAT_POOL_INCREMENT` (1), `SKIP_POOL_INCREMENT` (2), `scoreWordMove`, `scoreSkip` | Points and the shared pool |
| [wordPairGenerator.ts](../src/game/wordPairGenerator.ts) | `WordPairError`, `DEFAULT_MIN_STEPS` (6), `MAX_MIN_STEPS_BY_LENGTH` (16 → 2), `effectiveMinSteps`, `generateWordPair` | Picks a reachable start and target at least `minSteps` apart. `effectiveMinSteps` applies the per-length cap |
| [players.ts](../src/game/players.ts) | `MIN_TOTAL_PLAYERS` (2), `MAX_TOTAL_PLAYERS` (8), `MIN_HUMAN_PLAYERS` (1), `MAX_NAME_LENGTH` (20), `createId`, `createHumanEntry`, `createComputerEntry`, `normalizePlayerName`, `validatePlayerName`, `validateRoster`, `buildGamePlayers`, `orderRoster` | Roster rules, names, and turn order (random or custom) |
| [formatDuration.ts](../src/game/formatDuration.ts) | `formatDuration(ms)` | Turns milliseconds into a readable time: `mm:ss` under an hour, `hh:mm:ss` under a day, and `N days hh:mm` beyond that |

## Services (`src/services/`)

| File | Exports | Purpose |
| --- | --- | --- |
| [dictionaryService.ts](../src/services/dictionaryService.ts) | `MIN_WORD_LENGTH` (3), `MAX_WORD_LENGTH` (16), `DictionaryError`, `parseDictionaryText`, `loadDictionary`, `getDictionaryState`, `subscribeToDictionary`, `isValidWord`, `getWordsByLength`, `getRandomWord`, `getDictionaryStats`, `resetDictionaryForTests` | Loads and indexes the chosen word list by length. Loading another dictionary replaces the current one |
| [dictionaryCatalog.ts](../src/services/dictionaryCatalog.ts) | `DICTIONARIES`, `DictionaryKey`, `DEFAULT_DICTIONARY_KEY` (`common`), `isDictionaryKey`, `getDictionaryOption`, `dictionaryUrl` | The list of bundled dictionaries (key, label, file). Used by the Vite build, the loader, and the Options screen |
| [pathfindingService.ts](../src/services/pathfindingService.ts) | `createWordGraph`, `getWordGraph`, `getDistancesToTarget`, `findCandidatePaths`, `shuffleInPlace`, `clearPathfindingCaches`, `DEFAULT_MAX_NODES`, `MAX_CANDIDATE_PATHS` | Word graph, BFS distances, candidate paths, and the shortest path shown on the results screen |
| [computerPlayerService.ts](../src/services/computerPlayerService.ts) | `POOL_CARRY_WEIGHT`, `chooseComputerMove` | Decides the computer's move or skip |
| [storageService.ts](../src/services/storageService.ts) | `SETTINGS_KEY`, `ORDER_MODES`, `THINKING_DELAYS`, `createDefaultSettings`, `sanitizeSettings`, `loadSettings`, `saveSettings` | Saves and validates settings in `localStorage` |
| [audioService.ts](../src/services/audioService.ts) | `ToneName`, `unlockAudio`, `playSound`, `resetAudioForTests` | Short synthesised sound effects |

Shared types, such as `Player`, `GameState`, and `Settings`, are in [types.ts](../src/types.ts).


## Styles (`src/styles/`)

- `global.css`: base typography, colours, and buttons.
- `components.css`: screen and component styles.
- `responsive.css`: layout for narrow screens.

## Tests

Each `*.test.ts(x)` file sits next to the module it checks. Run them all with `npm test`. See [build-test-run.md](./build-test-run.md).
