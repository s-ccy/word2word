# GitHub Pages (beginner guide)

## What is GitHub Pages?

**GitHub Pages** is a free service from GitHub that puts a website on the internet. You upload the finished website files, and GitHub gives them an address that anyone can open in a browser.

Word2Word is a **static site**. That means it is only a set of files: an HTML page, some JavaScript and CSS, and the word lists. Nothing runs on a server while people play. GitHub Pages is a good fit because it only needs to hand those files out. It does not run any code for the game.

The game is published at **https://s-ccy.github.io/word2word/**.

## Key terms

| Term | Plain meaning |
| --- | --- |
| **Repository (repo)** | A project folder stored on GitHub, with its full history of changes. |
| **Static site** | A website made of fixed files. The same files are sent to every visitor. |
| **Dynamic site** | A website that builds its pages on a server for each visit. Word2Word is not this. |
| **Hosting** | Storing the files and serving them to visitors. |
| **URL** | A web address, for example `https://s-ccy.github.io/word2word/`. |
| **Base path** | The folder part of the address that comes after the domain. For Word2Word it is `/word2word/`. |
| **Deploy** | Putting a new version of the site online. |
| **Artifact** | The packaged files produced by a build, ready to be deployed. |
| **Custom domain** | Your own address, such as `www.example.com`, pointed at GitHub Pages. Not used by Word2Word. |
| **HTTPS** | The secure version of web addresses (the padlock in the browser). GitHub Pages provides it. |

## How it works, in more detail

1. **Build.** The project is turned into the final website. The output goes to `dist/`. See [build-test-run.md](../build-test-run.md).
2. **Upload.** The `dist/` files are packaged and uploaded to GitHub. This is done by a [GitHub Actions](./github-actions.md) workflow.
3. **Publish.** GitHub places the files on its servers and makes them available at the Pages address.
4. **Visit.** When someone opens the address, their browser downloads the page, then the scripts and styles it links to.

### Why a base path is needed

GitHub Pages for a project lives at `https://<username>.github.io/<repository-name>/`. Every file link in the website must include `/word2word/` at the start. Otherwise the browser asks for `https://s-ccy.github.io/assets/...`, which does not exist.

Word2Word handles this with one setting in `vite.config.ts`:

```ts
base: '/word2word/',
```

Vite adds that folder to every link it writes during the build. If you ever rename the repository, change this value to match, or the site will show a blank page.

### Why the game still works after loading

The word lists are downloaded by the browser from the same site. They are plain text files stored next to the game files, so GitHub Pages serves them just like the rest of the site. No database or server is involved.

## Setting up Pages for this repository

These steps are done once, by the repository owner, on GitHub:

1. Open the repository on github.com.
2. Go to **Settings** → **Pages**.
3. Under **Build and deployment**, set **Source** to **GitHub Actions**.

With that setting, the publishing workflow in `.github/workflows/deploy.yml` is allowed to publish the site. If you choose "Deploy from a branch" instead, the workflow's output will not be used.

## Relevance to Word2Word

- It is free for public repositories and needs no server to maintain.
- Every change merged into `main` is published automatically (see [GitHub Actions](./github-actions.md)).
- Players need only a web browser. They do not install anything.

## Limits to know about

- Pages serves **static files only**. The game cannot save scores to a server, so each player's settings are kept in their own browser's storage.
- GitHub Pages is intended for small sites. Large amounts of traffic or heavy use can be restricted by GitHub's acceptable-use policy.
- Changes can take a few minutes to appear after a publish. If you do not see a change, try a hard refresh (Ctrl+Shift+R on Windows and Linux, Cmd+Shift+R on macOS).

## Where to go next

- [GitHub Actions](./github-actions.md): the automation that publishes the site.
- [Production](../production.md): other ways to publish the game.
- [Troubleshooting](./troubleshooting.md): common problems.
