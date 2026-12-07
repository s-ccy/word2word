# Linux guide

These steps apply to common distributions such as Ubuntu, Debian, Fedora, and Arch. The project itself was verified on Windows; the Linux commands follow standard Node.js practice.

## 1. Install Node.js

Pick the option that fits your distribution:

- **Official binaries or nvm (recommended, any distribution):** install [nvm](https://github.com/nvm-sh/nvm), then run:

  ```bash
  nvm install --lts
  nvm use --lts
  ```

- **Your distribution's package manager:** works, but versions can be old. Check `node --version` after installing. Ubuntu/Debian example: `sudo apt install nodejs npm`. Fedora example: `sudo dnf install nodejs npm`. Arch example: `sudo pacman -S nodejs npm`.
- **NodeSource or the distribution's official Node repository** if you need a specific current version.

Check the result:

```bash
node --version
npm --version
```

Details are in [support/install-node-and-npm.md](../support/install-node-and-npm.md).

## 2. Open a terminal in the project folder

```bash
cd ~/path/to/word2word
```

Replace the path with the folder where you saved the project.

## 3. Run the project

```bash
npm install
npm run dev
```

Open `http://localhost:5173/` in your browser. Press **Ctrl + C** to stop the server.

Other commands: `npm test`, `npm run build`, `npm run preview`. See [build-test-run.md](../build-test-run.md).

## Linux-specific problems

### "EACCES: permission denied" during npm install

Do **not** use `sudo npm install`. Instead, install Node through nvm (which stores Node in your home folder), or fix npm's global folder:

```bash
mkdir -p ~/.npm-global
npm config set prefix '~/.npm-global'
```

Add `export PATH=~/.npm-global/bin:$PATH` to `~/.bashrc` or `~/.zshrc`, then open a new terminal.

### Node is installed but `node` says "command not found"

On Debian and Ubuntu, the old package was named `nodejs` and sometimes provides a different command name. Install Node through nvm, which always provides `node` and `npm`.

### Node version too old

Vite (the build tool) needs a current LTS version. Run `nvm install --lts` and then `nvm use --lts`, or install a current version from your distribution's official repository.

### File watcher limit (`ENOSPC: System limit for number of file watchers reached`)

This happens on some systems when `npm run dev` watches many files. Increase the limit:

```bash
echo fs.inotify.max_user_watches=524288 | sudo tee -a /etc/sysctl.conf
sudo sysctl -p
```

### Port 5173 already in use

Run `npm run dev -- --port 5174` and open `http://localhost:5174/`.

### Behind a firewall or proxy

If `npm install` cannot download packages, configure npm's proxy with `npm config set proxy http://your-proxy:port`, or ask your IT team for the correct npm registry settings.
