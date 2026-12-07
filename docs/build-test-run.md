# Build, test, and run (plain-language guide)

This guide is for anyone, including people who have never used a terminal. It explains what each step does before you run it.

**Before you start:** you need Node.js and npm installed. If you are not sure, read [support/install-node-and-npm.md](./support/install-node-and-npm.md) first. Then open the platform guide for your computer:

- [Windows](./platforms/windows.md)
- [macOS](./platforms/macos.md)
- [Linux](./platforms/linux.md)

## Words used in this guide

- **Terminal**: a text window where you type commands. On Windows this is PowerShell or Command Prompt, on macOS and Linux it is Terminal.
- **Node.js**: a program that runs JavaScript outside a web browser. This project uses it to build and test the game.
- **npm**: a helper that comes with Node.js. It downloads the libraries the project needs.
- **TypeScript**: the language the project is written in. It adds type labels (such as "this is a text value") that are checked before the game runs. Those labels are removed when the game is built. See [support/typescript.md](./support/typescript.md) and [support/compiling-typescript.md](./support/compiling-typescript.md).
- **Project folder**: the folder that contains `package.json` and `README.md`.

## Step 1: open a terminal in the project folder

- **Windows:** open the project folder in File Explorer, click the address bar, type `powershell`, and press Enter.
- **macOS:** open Terminal, type `cd ` (with a space), drag the project folder into the window, and press Enter.
- **Linux:** open a terminal, type `cd ` (with a space), drag the project folder into the window, and press Enter.

To check you are in the right place, type `dir` (Windows) or `ls` (macOS and Linux). You should see `package.json` in the list.

## Step 2: install the libraries (only once, or after the project changes)

```bash
npm install
```

What it does: reads `package.json`, downloads everything the project needs into a `node_modules` folder, and records exact versions in `package-lock.json`. It can take a minute. Nothing outside the project folder is changed.

## Step 3: run the game for development

```bash
npm run dev
```

What it does: starts a local development server. It prints an address, usually `http://localhost:5173/`. Open that address in your web browser to play. The game reloads automatically when you change a source file.

To stop the server, go back to the terminal and press **Ctrl + C** (on macOS, **Control + C**). Answer `Y` if it asks to stop the job.

## Step 4: run the tests

```bash
npm test
```

What it does: runs every automated test once and reports how many passed. A green or "passed" result means the game rules behave as expected. A "failed" result lists the test that broke and why. Tests do not change your files.

If you are developing and want tests to rerun on every save, use `npm run test:watch` instead.

## Step 5: check the TypeScript types (optional, but quick)

```bash
npm run typecheck
```

What it does: asks the TypeScript compiler to read every source file and report type mistakes, such as passing a number where a word is expected. It does not create any files. If it finishes with no output, there are no type errors.

## Step 6: build the game for release

```bash
npm run build
```

What it does, in two parts:

1. It runs the type check (the same as `npm run typecheck`). If that finds an error, the build stops and shows the file and line.
2. It creates an optimised, ready-to-publish copy of the game in a folder called `dist`. This folder contains `index.html`, the program files, and the word list. It is the folder you copy to a web server. Build output can be deleted and recreated at any time.

For more detail on how TypeScript is compiled, see [support/compiling-typescript.md](./support/compiling-typescript.md).

## Step 7: preview the release build locally

```bash
npm run preview
```

What it does: serves the `dist` folder on your computer so you can check the release version, usually at `http://localhost:4173/`. Press Ctrl + C to stop it. This is for checking only; see [production.md](./production.md) for real publishing.

## Quick reference

| You want to | Command | Repeat when |
| --- | --- | --- |
| Install libraries | `npm install` | After first download, or when `package.json` changes |
| Play while developing | `npm run dev` | Each time you work on the project |
| Check the TypeScript types | `npm run typecheck` | After changing code, before running tests |
| Check the rules still work | `npm test` | Before publishing and after changes |
| Make the release copy | `npm run build` | Before each publish |
| Check the release copy | `npm run preview` | After a build |

## If something goes wrong

See [support/troubleshooting.md](./support/troubleshooting.md). It covers the common messages, such as `npm is not recognized` and `port already in use`.
