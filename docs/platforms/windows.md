# Windows guide

Works on Windows 10 and Windows 11.

## 1. Install Node.js

Pick one way:

- **Installer (simplest):** go to [nodejs.org](https://nodejs.org), download the **LTS** version for Windows (`.msi`), and run it. Keep the default options. Tick "Automatically install the necessary tools" only if you want extras; it is not needed for this project.
- **winget (command line):** open PowerShell and run `winget install OpenJS.NodeJS.LTS`.

Then **close and reopen** PowerShell, and check:

```powershell
node --version
npm --version
```

Both should print version numbers. Details are in [support/install-node-and-npm.md](../support/install-node-and-npm.md).

## 2. Open a terminal in the project folder

In File Explorer, open the `word2word` folder, click the address bar, type `powershell`, and press Enter.

## 3. Run the project

```powershell
npm install
npm run dev
```

Open `http://localhost:5173/` in your browser. Press **Ctrl + C** to stop the server.

Other commands: `npm test`, `npm run build`, `npm run preview`. See [build-test-run.md](../build-test-run.md).

## Windows-specific problems

### "npm.ps1 cannot be loaded because running scripts is disabled"

PowerShell blocks `npm.ps1` by default. Use the `.cmd` version instead, which works the same way:

```powershell
npm.cmd install
npm.cmd run dev
```

Or allow scripts for your user account once (this is a common and safe setting for developers):

```powershell
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
```

### "npm is not recognized as an internal or external command"

Node.js is not on your `PATH`. Close all terminals, reopen them, and try again. If it still fails, reinstall Node.js from nodejs.org.

### "Cannot find module ... npm-prefix.js"

The `npm` program on your `PATH` is broken, often after switching Node versions. Find a working `npm.cmd` (usually in the same folder as `node.exe`, for example `C:\Program Files\nodejs\npm.cmd`) and run it by its full path:

```powershell
& 'C:\Program Files\nodejs\npm.cmd' install
```

Reinstalling Node.js from nodejs.org normally fixes the problem permanently.

### Port 5173 already in use

Another program is using the port. Stop the other `npm run dev` window, or run `npm run dev -- --port 5174` and open `http://localhost:5174/`.

### Antivirus or Windows Defender slows `npm install`

This is normal on the first install. Wait for it to finish, or add the project folder to your antivirus exclusions if your organisation allows it.

### Long file paths

If `npm install` reports "path too long", enable long paths: run PowerShell as Administrator and execute `New-ItemProperty -Path 'HKLM:\SYSTEM\CurrentControlSet\Control\FileSystem' -Name LongPathsEnabled -Value 1 -PropertyType DWORD -Force`, then restart the computer.
