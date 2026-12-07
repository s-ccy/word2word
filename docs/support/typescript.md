# What is TypeScript? (beginner guide)

You do not need to know TypeScript to play Word2Word or to run it. This page explains what it is, why the project uses it, and what you will see in the files.

## The short version

- **JavaScript** is the language web pages are written in. Browsers understand it directly.
- **TypeScript** is JavaScript with extra labels added. The labels say what kind of value each piece of data is: text, a number, a list, and so on.
- The labels are checked **before** the game runs. A mistake, such as using a number where a word is expected, is reported straight away instead of appearing as a bug while someone plays.
- When the game is built, the labels are removed. The result is ordinary JavaScript, so the browser runs the same game as before. See [compiling-typescript.md](./compiling-typescript.md) for that step.

## An everyday comparison

Think of a form with labelled boxes. "Date of birth" should only accept dates. TypeScript is like that label: it says what belongs in the box, and it warns you when someone writes the wrong thing in it.

## What the code looks like

A small example from this project's shared types (see [src/types.ts](../../src/types.ts)):

```ts
export interface Player {
  // ...the fields a player has
}
```

Some common labels:

| Label | Meaning | Example |
| --- | --- | --- |
| `string` | text | a word such as `cat` |
| `number` | a number | `6` steps |
| `boolean` | yes or no | sound on or off |
| `'human' \| 'computer'` | one of a fixed list of choices | the kind of player |
| `interface` or `type` | a named shape for a group of values | a player, the game state |

## Reading the file names

| Ending | Meaning |
| --- | --- |
| `.ts` | TypeScript code with no screens (rules, services, tests) |
| `.tsx` | TypeScript code that also contains screen markup (components) |
| `.d.ts` | label-only files that describe a library |
| `.json` in `tsconfig*.json` | settings for the TypeScript compiler |

Old names such as `.js` and `.jsx` have been replaced by `.ts` and `.tsx`. Every file in `src/` now uses the new names.

## Do I need to change anything?

- **To play:** no. Follow [build-test-run.md](../build-test-run.md).
- **To change the game:** edit the `.ts` or `.tsx` file. Save it, then run `npm run typecheck`. If it prints nothing, the labels agree.
- **If you see a type error:** read the message. It names the file and line, and says what it expected. See [troubleshooting.md](./troubleshooting.md#typescript-errors-such-as-error-ts2307-or-error-ts2345-during-build-or-typecheck).

## Good to know

- TypeScript does not make the game faster or slower in the browser. Its value is catching mistakes early.
- Because the labels are removed at build time, a value that is wrong at run time (for example, data from a file that does not match its label) is not caught by TypeScript. The game guards against this for saved settings by checking each field when it loads.
- You can read the project's TypeScript as plain English: each `interface` is a checklist of what a thing must contain.

## Where to go next

- [compiling-typescript.md](./compiling-typescript.md): how the labels are checked and removed, and which tools are involved.
- Platform setup: [Windows](../platforms/windows.md), [macOS](../platforms/macos.md), [Linux](../platforms/linux.md).
- Official learning material, if you want more: [typescriptlang.org/docs](https://www.typescriptlang.org/docs/).
