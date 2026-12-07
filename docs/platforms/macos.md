# macOS guide

Works on Intel and Apple Silicon (M1, M2, M3, and later) Macs.

## 1. Install Node.js

Pick one way:

- **Installer (simplest):** go to [nodejs.org](https://nodejs.org), download the **LTS** version for macOS (`.pkg`), and run it.
- **Homebrew:** if you already use [Homebrew](https://brew.sh), run `brew install node`.

Open a **new** Terminal window (Applications → Utilities → Terminal), then check:

```bash
node --version
npm --version
```

Details are in [support/install-node-and-npm.md](../support/install-node-and-npm.md).

## 2. Open a terminal in the project folder

Open Terminal, type `cd ` (with a space), drag the `word2word` folder into the window, and press Enter.

## 3. Run the project

```bash
npm install
npm run dev
```

Open `http://localhost:5173/` in your browser. Press **Control + C** to stop the server.

Other commands: `npm test`, `npm run build`, `npm run preview`. See [build-test-run.md](../build-test-run.md).

## macOS-specific problems

### "command not found: npm"

The Node.js installer did not update your shell. Close Terminal completely and open it again. If it still fails, run `which node`. If nothing appears, reinstall Node.js from nodejs.org.

### "EACCES: permission denied" during npm install

Do **not** use `sudo npm install`. It causes ownership problems later. Instead, install Node.js with the official installer or Homebrew, which set up permissions correctly. If the error mentions a folder under `/usr/local`, fix its ownership with Homebrew's instructions (`brew doctor` explains the steps).

### Apple Silicon and Rosetta

Node.js has native builds for Apple Silicon. You do not need Rosetta. If you installed an Intel build of Node by mistake, reinstall the current LTS from nodejs.org.

### "Operation not permitted" in a folder

macOS may block Terminal from reading folders such as Desktop or Documents. Open System Settings → Privacy & Security → Full Disk Access (or Files and Folders), and allow Terminal. Restart Terminal afterwards.

### Port 5173 already in use

Run `npm run dev -- --port 5174` and open `http://localhost:5174/`.
