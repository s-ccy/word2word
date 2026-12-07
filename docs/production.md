# Production deployment

This page explains how to publish Word2Word so that other people can play it in their web browsers.

## What you are publishing

Word2Word is a **static site**: a folder of files (HTML, JavaScript, CSS, and the word list) that any web server can deliver. The TypeScript source is compiled during the build, so the published files are plain JavaScript. It does not need a database, a back-end server, environment variables, or secret keys.

Publishing has three steps: build, check, upload.

## 1. Build

On any computer with Node.js and npm installed, in the project folder:

```bash
npm install
npm test
npm run build
```

- `npm test` should report all tests passed. Do not publish if it fails.
- `npm run build` type-checks the TypeScript first, then creates the `dist/` folder. If it reports a type error, the build stops and nothing is published. Upload the **contents** of `dist/` (not the folder itself).

`dist/` should contain:

```
index.html
words_common.txt       (the common-words dictionary, about 25 KB, the default)
words_alpha.txt        (the full word list, about 4 MB)
assets/                (JavaScript and CSS files with version names in them)
```

## 2. Check the release copy

```bash
npm run preview
```

Open the address it prints (usually `http://localhost:4173/`). Play one short game against a computer player, then stop the preview with Ctrl + C.

## 3. Upload to a web host

Any host that can serve static files will work. Choose one of these approaches:

| Option | Best for | How |
| --- | --- | --- |
| Netlify or Vercel | Easiest, free tier, drag-and-drop or connect a Git repository | Set the build command to `npm run build` and the publish folder to `dist` |
| GitHub Pages | Projects already on GitHub | Upload `dist/` through a deployment workflow. Set `base` in `vite.config.ts` to the repository name (for example `/word2word/`) |
| Your own web server (nginx, Apache, IIS) | Organisations with their own servers | Copy the contents of `dist/` into the site's document root |
| Any cloud storage with static hosting (for example an S3 bucket or Azure Storage static site) | Simple hosting at low cost | Upload the contents of `dist/` and enable static website hosting with `index.html` as the index document |

### Notes for every host

- **Serve the root of the site.** The game is served from `/` by default. If you publish under a sub-folder such as `https://example.com/word2word/`, set `base: '/word2word/'` in `vite.config.ts` and rebuild.
- **No URL rewrite rules are needed.** The game has one page and switches screens in memory, so every URL can simply serve `index.html`.
- **Make sure `.txt` files are served.** `words_common.txt` and `words_alpha.txt` must both be downloadable. Most hosts serve them by default. If the game shows "Could not load the dictionary", check this first.
- **Use HTTPS.** Browsers and host platforms default to it, and it protects visitors.
- **Caching.** The files in `assets/` have version names, so browsers can cache them for a long time. `index.html` and the `.txt` dictionary files should be refreshed on each release.

## Updating a live site

1. Change the code, run `npm test`.
2. Run `npm run build`.
3. Replace the old files on the host with the new contents of `dist/`. Delete files that are no longer needed.
4. Open the live site in a private browser window and play a quick game.

## Things to know about the data

- All game data stays in the visitor's browser. The only saved data is settings in `localStorage`.
- The site does not collect personal information or track visitors.

## Troubleshooting a live site

| Symptom | Likely cause |
| --- | --- |
| Blank page | Files uploaded to the wrong folder, or `index.html` not at the site root |
| "Could not load the dictionary" | A dictionary `.txt` file missing from the upload or blocked by the host |
| Assets return 404 after moving to a sub-folder | `base` in `vite.config.ts` does not match the sub-folder |
| Old version still showing | Browser or CDN cache. Hard-refresh (Ctrl + F5, or Cmd + Shift + R on macOS) |
