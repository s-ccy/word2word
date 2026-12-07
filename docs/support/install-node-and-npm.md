# Install Node.js and npm (beginner guide)

**What are these?**

- **Node.js** is a program that lets your computer run the tools this project uses. You do not need to know how to code to install it.
- **npm** (Node Package Manager) comes with Node.js. It downloads the extra pieces the project needs.

You only install these once.

## Which version?

Install the **LTS** version (Long-Term Support). It is the stable one. The current LTS is shown on [nodejs.org](https://nodejs.org). Any LTS version from 22 upwards is fine for this project.

## Step 1: download and install

1. Go to [https://nodejs.org](https://nodejs.org).
2. Click the button for the **LTS** version.
3. Run the installer for your system and accept the default options.

| Your computer | Installer to choose |
| --- | --- |
| Windows | `.msi` file |
| macOS | `.pkg` file |
| Linux | Use your package manager or nvm. See [platforms/linux.md](../platforms/linux.md) |

Shortcuts for technical users: `winget install OpenJS.NodeJS.LTS` (Windows) or `brew install node` (macOS).

## Step 2: close and reopen your terminal

A terminal only sees new programs after it is opened again. Close all terminal windows and open a new one.

## Step 3: check that it works

Type these two commands, pressing Enter after each one:

```bash
node --version
npm --version
```

You should see something like `v22.x.x` and `10.x.x` (the exact numbers may differ). If you see numbers, the installation worked.

If you see "not recognized" or "command not found", see [troubleshooting.md](./troubleshooting.md#node-or-npm-is-not-recognized).

## What is a terminal?

A terminal (also called a command prompt or console) is a window where you type commands instead of clicking buttons.

- **Windows:** search the Start menu for **PowerShell**.
- **macOS:** open **Terminal** from Applications → Utilities.
- **Linux:** open your distribution's **Terminal** application.

## What to do next

Go back to the guide for your system:

- [Windows](../platforms/windows.md)
- [macOS](../platforms/macos.md)
- [Linux](../platforms/linux.md)
