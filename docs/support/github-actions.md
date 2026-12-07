# GitHub Actions (beginner guide)

## What is GitHub Actions?

**GitHub Actions** is GitHub's automation service. You describe a list of steps in a file, and GitHub runs them for you on its own computers whenever something happens, such as a change being pushed.

A simple way to think about it: it is a robot that follows a checklist every time you save your work to GitHub. "Install the tools, build the game, publish it" is one such checklist.

## Key terms

| Term | Plain meaning |
| --- | --- |
| **Workflow** | One automation, written as a YAML file in `.github/workflows/`. |
| **YAML** | A plain-text format for settings and lists. It uses indentation to show structure. |
| **Trigger** | The event that starts a workflow, such as a push to `main`. |
| **Job** | A group of steps that runs on one computer. A workflow can have several jobs. |
| **Step** | One action in a job, either a command to run or a ready-made action to use. |
| **Action** | A reusable step published by someone else, such as `actions/checkout`. Referred to as `owner/name@version`. |
| **Runner** | The computer that runs a job. GitHub provides them (here `ubuntu-latest`, a Linux machine). |
| **Artifact** | Files a job produces and passes to another job or to GitHub Pages. |
| **Permissions** | What the workflow is allowed to change. This project gives it only what Pages needs. |
| **Concurrency** | A rule that stops two publishes from running at once. |
| **Secret** | A private value stored by GitHub and given to workflows safely. Word2Word needs none. |

## How it works, in more detail

### Triggers

A workflow starts only when its trigger happens. Word2Word's workflow (`.github/workflows/deploy.yml`) runs when:

- `push` to the `main` branch: every time changes are sent to `main`,
- `workflow_dispatch`: when someone presses **Run workflow** in the **Actions** tab on GitHub.

### Jobs and steps

The workflow has two jobs that run one after the other:

| Job | Steps | Purpose |
| --- | --- | --- |
| `build` | Checkout, set up Node 22, `npm ci`, `npm run build`, configure Pages, upload `./dist` | Creates the website files |
| `deploy` | Deploy to GitHub Pages | Publishes the uploaded files (runs only after `build` succeeds, because of `needs: build`) |

Each step has a plain job:

- **Checkout** copies the repository's files onto the runner.
- **Setup Node** installs Node.js version 22 and keeps a cache of downloaded packages to save time.
- **`npm ci`** installs the exact package versions from `package-lock.json` (see [npm](./npm.md)).
- **`npm run build`** type-checks the code and builds `dist/` (see [build-test-run.md](../build-test-run.md)).
- **Upload** packages `dist/` as the Pages artifact.
- **Deploy** publishes that artifact to the live site.

### Permissions and concurrency

- `permissions` lists what the workflow may do. Here it can read the code and publish to Pages, and nothing more.
- `concurrency` with the group `pages` means that if you push twice quickly, the older publish is cancelled and the newer one runs. This avoids the live site being left with an out-of-date version.

### Reading the results

1. Open the repository on GitHub.
2. Click the **Actions** tab.
3. Click the most recent run of **Deploy Word2Word to GitHub Pages**.
4. A green tick means success. A red cross means a step failed. Click the failed job to see its log.

## Relevance to Word2Word

Without this workflow, someone would need to build the game on their own computer and upload it by hand every time. With it:

- Pushing to `main` builds, checks, and publishes the game automatically.
- Problems in the build stop the publish, so a broken version does not go live.
- The build runs in a clean environment, which reduces "it works on my computer" surprises.

## Using it safely

- Only the repository owner should change `.github/workflows/deploy.yml`, because a workflow can run any command it is given.
- Public repositories get free runner time. Private repositories use a monthly allowance, so check GitHub's billing page if you use one.
- Do not put passwords or tokens directly in workflow files. Use GitHub **Secrets** instead.

## Running it on your own computer

GitHub Actions cannot run on your own computer, but the same steps can be run locally:

```bash
npm ci
npm run build
```

If these two commands succeed, the GitHub build will normally succeed too.

## Where to go next

- [GitHub Pages](./github-pages.md): where the published site lives.
- [npm](./npm.md) and [Node.js](./nodejs.md): the tools the workflow installs.
- [Troubleshooting](./troubleshooting.md): common error messages.
