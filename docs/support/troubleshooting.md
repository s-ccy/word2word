# Troubleshooting

Find your message below. Each entry explains what it means and what to do.

## Node or npm is not recognized

**Messages:** `'node' is not recognized...`, `'npm' is not recognized...`, `command not found: npm`

**Meaning:** the terminal cannot find Node.js.

**Fix:**
1. Close every terminal window and open a new one.
2. Run `node --version` again.
3. If it still fails, reinstall Node.js from [nodejs.org](https://nodejs.org) (LTS) and restart the computer.

## npm.ps1 cannot be loaded (Windows)

**Message:** `npm.ps1 cannot be loaded because running scripts is disabled on this system`

**Fix:** run `npm.cmd` instead of `npm`, for example `npm.cmd install`. Or see [platforms/windows.md](../platforms/windows.md#npmps1-cannot-be-loaded-because-running-scripts-is-disabled).

## Cannot find module ... npm-prefix.js (Windows)

**Meaning:** the npm program is broken, often after changing Node versions.

**Fix:** reinstall Node.js from nodejs.org. Until then, run npm by its full path, for example `& 'C:\Program Files\nodejs\npm.cmd' install`.

## EACCES or permission denied (macOS or Linux)

**Meaning:** npm is trying to write to a folder that only administrators can change.

**Fix:** do not use `sudo npm install`. Install Node with nvm or the official installer. See [platforms/linux.md](../platforms/linux.md#eacces-permission-denied-during-npm-install) or [platforms/macos.md](../platforms/macos.md#eacces-permission-denied-during-npm-install).

## Port 5173 or 4173 is already in use

**Meaning:** another program, often an earlier `npm run dev`, is using the port.

**Fix:** close the other window, or pick a different port:

```bash
npm run dev -- --port 5174
```

Then open `http://localhost:5174/`.

## "Could not load the dictionary"

**Meaning:** the game could not download the word list you chose (`words_common.txt` by default, or `words_alpha.txt`).

**Fix:**
- Make sure the `.txt` word list files are in the project's main folder (next to `package.json`).
- Make sure you are opening the game through `npm run dev` (or `npm run preview`), not by double-clicking `index.html`.
- Click **Retry** on the loading screen.

## The page is blank

**Fix:** open the browser's developer tools (F12) and read the Console. Usually the error names the missing file or package. Run `npm install` again, then restart `npm run dev`.

## "Could not find a reachable start and target" when starting a game

**Meaning:** the chosen word length cannot produce a pair of words that are at least the minimum number of steps apart.

**Fix:** for 16-letter words the game already limits the minimum to 2 steps, so this message is rare there. If it still appears, choose a shorter word length, or on the **Options** screen lower **Minimum steps**.

## TypeScript errors such as `error TS2307` or `error TS2345` (during build or typecheck)

**Messages:** `error TS2307: Cannot find module './x.js'`, `error TS2345: Argument of type ...`, or similar text ending in `(file, line, column)`.

**Meaning:** the TypeScript compiler found a type mistake. The message names the file and line. The build stops on purpose so that a broken game is never published.

**Fix:**
1. Open the file and line named in the message.
2. Read the message in plain terms. "Argument of type 'number' is not assignable to parameter of type 'string'" means you are passing a number where text is expected.
3. Fix the code, then run `npm run typecheck` until it finishes with no output.

Imports in this project use `.js` endings even for `.ts` and `.tsx` files. This is correct and is not a mistake. See [support/compiling-typescript.md](./compiling-typescript.md#why-imports-end-in-js).

For a general explanation of TypeScript, read [support/typescript.md](./typescript.md).

## Tests fail after changing code

**Fix:** read the name of the failing test and the line it points to. Check your recent change against the rules in [components-and-functions.md](../components-and-functions.md). If you have not changed anything, run `npm install` and then `npm test` again.

## "Cannot find package" or "Cannot find module"

**Fix:** run `npm install` in the project folder. If it still fails, delete the `node_modules` folder and run `npm install` again.

## Settings look wrong or reset

Settings are saved in your browser. If they are corrupt, the game falls back to defaults. To reset them manually, open the browser's developer tools (F12), go to the Console, and run `localStorage.removeItem('word2word.settings')`, then reload the page.

## Still stuck?

Note the exact message, the command you ran, and your operating system and Node version (`node --version`). Share these with the project maintainer.
