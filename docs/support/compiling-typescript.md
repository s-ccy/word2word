# Compiling TypeScript (beginner guide)

This page explains what happens between the TypeScript source files and the game a browser runs. It also lists the tools the project depends on. The steps are the same on Windows, macOS, and Linux, except for the terminal commands covered in the platform guides.

## What "compiling" means here

Browsers run JavaScript, not TypeScript. So every `.ts` and `.tsx` file has to be turned into JavaScript. This happens in two separate jobs:

| Job | Tool | What it does | Writes files? |
| --- | --- | --- | --- |
| **Check** | TypeScript compiler (`tsc`) | Reads all the code and reports type mistakes | No (`noEmit` is set) |
| **Build** | Vite | Removes the type labels, bundles the files, and writes `dist/` | Yes, into `dist/` |

Keeping them separate means the check is thorough and the build is fast. Vite removes the labels quickly, but it does not check them. The `tsc` step does the checking.

## What `npm run build` does

```bash
npm run build
```

This runs two commands in order, joined by `&&`:

1. `tsc -b`: type-check the project. If it finds an error, it stops here and nothing is built.
2. `vite build`: create the release copy in `dist/`.

The same check can be run alone with `npm run typecheck`. It prints nothing when the code is correct.

`npm run test` does not run the type check. Vitest only runs the tests. So run `npm run typecheck` as well after editing types.

## The configuration files

| File | Used for |
| --- | --- |
| `tsconfig.json` | The top-level entry. It lists the other two files so `tsc -b` checks them all. It contains no code settings itself |
| `tsconfig.app.json` | The game in `src/`. This is the strictest set: it turns on `strict`, reports unused variables and parameters, and checks that imports match the file's type |
| `tsconfig.node.json` | The build and test configuration files (`vite.config.ts`) |
| `vite.config.ts` | Vite settings, written in TypeScript. It also holds the Vitest settings |

Settings in `tsconfig.app.json` you may see:

- `"strict": true`: the strictest type rules (for example, a value that might be empty must be checked before use).
- `"noEmit": true`: the compiler checks but does not write `.js` files. Vite does the writing.
- `"noUnusedLocals"` and `"noUnusedParameters"`: report code that is never used.
- `"verbatimModuleSyntax"`: keeps imports exactly as written, so the output matches the source.

## The dependencies

Everything is listed in `package.json`. The TypeScript pieces are:

| Package | Kind | Why it is needed |
| --- | --- | --- |
| `typescript` | development | The compiler (`tsc`) and the type checker |
| `@types/react` and `@types/react-dom` | development | Type labels for React, so component props and hooks are checked |
| `@types/node` | development | Type labels for the Node.js features used by the build and tests |
| `vite` (includes `vite/client` types) | development | The build tool. Its type labels describe `import.meta.env` and asset imports |
| `vitest`, `jsdom`, `@testing-library/*` | development | Tests. They are written in TypeScript and checked by the same `tsc -b` run |

"Development" means the package is only needed to build and test. The files in `dist/` do not include them, so visitors download only the game.

Install them all with one command, which works the same on every system:

```bash
npm install
```

Use `npm install` only once after downloading the project, or after `package.json` changes. Do not install TypeScript globally unless you want to use `tsc` outside this project.

## Why imports end in `.js`

Look at an import in a `.ts` file:

```ts
import { loadDictionary } from '../services/dictionaryService.js';
```

The file on disk is `dictionaryService.ts`, but the import ends in `.js`. This is intentional. TypeScript (with the `bundler` setting in `tsconfig.app.json`) expects imports to name the file that will exist after compiling. After compiling, the file is `.js`. So the name in the import is the output name.

If you see `Cannot find module './x.js'`, the compiler cannot find a file matching `x.ts` or `x.tsx` at that location. The usual causes are a typo in the name, a file that was renamed or moved, or a missing file. The import ending itself is correct.

## Compiling step by step (for the curious)

1. The compiler reads `tsconfig.json`, which points to `tsconfig.app.json` and `tsconfig.node.json`.
2. It reads every `.ts` and `.tsx` file in those projects and checks the labels.
3. If there are no errors, the build continues. Vite reads `index.html`, follows its imports to `src/main.tsx`, removes the labels, bundles everything, and writes `dist/`.
4. `dist/` contains plain JavaScript and CSS, which any browser can run.

## Platform notes

- **Windows:** if PowerShell says `npm.ps1 cannot be loaded`, use `npm.cmd` instead, for example `npm.cmd run build`. See [platforms/windows.md](../platforms/windows.md).
- **macOS and Linux:** the commands are the same. If you see a permission error, do not use `sudo`. See [platforms/macos.md](../platforms/macos.md) or [platforms/linux.md](../platforms/linux.md).

## Common questions

**Do I have to install TypeScript separately?** No. It is listed in `package.json`, so `npm install` brings it in.

**Why did the build stop with an error?** The type check found a mistake. The message names the file and line. See [troubleshooting.md](./troubleshooting.md#typescript-errors-such-as-error-ts2307-or-error-ts2345-during-build-or-typecheck).

**Can I skip the check to build faster?** Not in this project. `npm run build` is set to check first on purpose, so a broken type never reaches the release copy.

**How do I update TypeScript?** Run `npm outdated` to see newer versions, then update the version in `package.json` and run `npm install` and `npm run build`. Test the game afterwards.

## See also

- [typescript.md](./typescript.md): what TypeScript is and how to read it.
- [build-test-run.md](../build-test-run.md): the everyday commands.
- [production.md](../production.md): publishing the `dist/` folder.
