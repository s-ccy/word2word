# npm (beginner guide)

## What is npm?

**npm** stands for **Node Package Manager**. It is installed together with Node.js and does two main jobs:

1. **Downloads the extra pieces a project needs.** Projects reuse code written by others. These reusable bundles are called **packages**. Word2Word uses packages for React (the screens), Vite (the build tool), TypeScript (the language checker), and Vitest (the tests).
2. **Runs the project's commands.** npm reads a list of named commands from the project and runs them for you.

Think of npm as a shopping and kitchen assistant: it fetches the ingredients (packages) and follows the recipe cards (scripts) you ask for.

## Key terms

| Term | Plain meaning |
| --- | --- |
| **Package** | A bundle of ready-made code, published on the npm registry. |
| **Registry** | The online library npm downloads packages from (https://www.npmjs.com). |
| **Dependency** | A package that this project needs in order to work. |
| **Dev dependency** | A package needed only while developing or testing, not by the finished game. |
| **`package.json`** | The project's "shopping list and recipe book". It names the project, its dependencies, and its scripts. |
| **`package-lock.json`** | A precise record of the exact version of every package installed. It makes installs repeatable. |
| **`node_modules/`** | The folder where downloaded packages are stored. It is large and is created by npm. It is never uploaded to GitHub. |
| **Script** | A named command in `package.json`, run with `npm run <name>`. |
| **Semantic version** | Version numbers in the form `major.minor.patch`, such as `19.3.1`. A `^` in `package.json` means "this version or a newer compatible one". |

## The project's `package.json`

The file lists the scripts that you run. Here is what each one does:

| Command | What it does |
| --- | --- |
| `npm install` | Downloads the packages listed in `package.json`, using `package-lock.json` as a guide. |
| `npm ci` | Clean install: deletes `node_modules/` and installs the exact versions in `package-lock.json`. Used by the automated publishing setup. |
| `npm run dev` | Starts the development server, so you can play the game at `http://localhost:5173` while you change it. |
| `npm run build` | Checks the TypeScript and produces the final website in `dist/`. |
| `npm run typecheck` | Checks TypeScript types only, without building. |
| `npm test` | Runs all tests once. |
| `npm run test:watch` | Runs tests again each time a file changes. |
| `npm run preview` | Serves the built `dist/` folder locally, to check the production version. |

The `run` word is needed for scripts. `npm test` is a special shortcut, so it does not need `run`.

## How npm works, in more detail

### Installing

1. You run `npm install` (or `npm ci`).
2. npm reads `package.json` and finds each dependency.
3. It checks `package-lock.json` for the exact version to use.
4. It downloads each package and any packages *those* packages need. This chain is the **dependency tree**.
5. Everything is placed in `node_modules/`.

### Running a script

1. You run `npm run build`.
2. npm looks up `"build"` in the `scripts` section of `package.json`.
3. It runs the command written there, here `tsc -b && vite build`.
4. Packages in `node_modules/` are found automatically, so you never need to point to them.

### Why the lock file matters

Without `package-lock.json`, two people could install different versions of a package on different days and get different behaviour. The lock file makes every install identical. Commit it to GitHub; do not edit it by hand.

## Common situations

| You want to... | Command |
| --- | --- |
| Set up the project for the first time | `npm install` |
| Remove and reinstall everything | `npm ci` |
| Add a new package for development | `npm install --save-dev <package-name>` |
| See which packages are outdated | `npm outdated` |

Adding a package changes `package.json` and `package-lock.json`. Check with the project owner first, because every new package is something else to maintain and check for security problems.

## Relevance to Word2Word

- The game's code cannot run until `npm install` has downloaded its packages.
- The publishing setup runs `npm ci` and then `npm run build` on a GitHub server. See [GitHub Actions](./github-actions.md).
- Problems such as "a command is not recognized" or "module not found" are almost always fixed by running `npm install` again. See [troubleshooting.md](./troubleshooting.md).

## Where to go next

- [Node.js](./nodejs.md): the engine that npm runs on.
- [Build, test, and run](../build-test-run.md): how these commands fit into your daily work.
