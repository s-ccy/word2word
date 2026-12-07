# Node.js (beginner guide)

## What is Node.js?

Node.js is a program that runs **JavaScript outside a web browser**. JavaScript is the language websites are written in. A browser normally runs it, but Node.js lets your computer run it too.

Why does a game project need it? Word2Word is built with tools that are themselves written in JavaScript. For example:

- a **build tool** that turns the project's source files into the files a website needs,
- a **test runner** that checks the game's rules automatically,
- a **type checker** that finds mistakes in the TypeScript code.

Node.js is the engine those tools run on.

**Important:** Node.js is only needed to *develop, build, and test* the game. Players never need Node.js. They just open the website in their browser.

## Key terms

| Term | Plain meaning |
| --- | --- |
| **Runtime** | The program that actually runs code. Node.js is a runtime. |
| **Browser** | The program you use to view websites (Chrome, Edge, Firefox, Safari). |
| **Terminal** | A window where you type commands. See [install-node-and-npm.md](./install-node-and-npm.md#what-is-a-terminal). |
| **Version** | A number such as `22.14.0` that identifies a release. Newer is not always better: use an **LTS** (Long-Term Support) release for stability. |
| **Module** | A file of code that can be loaded by another file. |
| **package** | A bundle of modules published for others to reuse. Installed with npm. |
| **Server-side** | Code that runs on a computer rather than in a browser. Node.js is often used for this, but Word2Word does not run any server code. |

## What Node.js does in this project

| When you... | Node.js is used to... |
| --- | --- |
| run `npm run dev` | start a local development server (Vite) so you can open the game at `http://localhost:5173` |
| run `npm run build` | compile TypeScript and bundle the game into the `dist/` folder |
| run `npm test` | run the automated tests (Vitest) |
| run `npm run typecheck` | check the TypeScript code for mistakes without building |

Each of these commands starts a Node.js program. Node reads the instructions in `package.json` (see [npm](./npm.md)) and runs the matching tool.

## How it works, in more detail

1. You type a command in the terminal, for example `node --version`.
2. The operating system finds the `node` program on your computer's **PATH** (a list of folders the terminal searches for programs).
3. Node.js reads the JavaScript file it was given and executes it, one instruction after another.
4. When it finishes, it returns to the terminal, showing its output or any error message.

Node.js does this on every operating system. The commands are the same on Windows, macOS, and Linux. Only the installer and some folder paths differ. See the platform guides: [Windows](../platforms/windows.md), [macOS](../platforms/macos.md), [Linux](../platforms/linux.md).

### Node.js versus JavaScript in the browser

| | In a browser | In Node.js |
| --- | --- | --- |
| Runs | The game and its screens | Build tools, tests, and scripts |
| Can access | The page and the user's screen | Files and the terminal on your computer |
| Used by players | Yes | No |

### Versions and compatibility

The project's automated publishing setup uses **Node.js 22**, and the install guide asks for any LTS version from 22 upwards. If you install a much older version, commands can fail with confusing errors. Check your version with:

```bash
node --version
```

## Checking that it works

```bash
node --version
npm --version
```

Both commands should print version numbers. If they do not, follow [install-node-and-npm.md](./install-node-and-npm.md) and then [troubleshooting.md](./troubleshooting.md#node-or-npm-is-not-recognized).

## Where to go next

- [npm](./npm.md): how Node.js packages are installed and how the project's commands are run.
- [React](./react.md): the library used to draw the game screens.
- [Install Node.js and npm](./install-node-and-npm.md): step-by-step installation.
