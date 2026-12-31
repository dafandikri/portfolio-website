# Erdafa Andikri’s portfolio

[Visit the portfolio](https://www.dafandikri.dev/) · [Play Jakarta Climb](https://www.dafandikri.dev/climb)

The portfolio runs on React 19, TypeScript and Vite. Three.js draws the climbing holds and cannon-es simulates their fall. The footer game at `/#climb`, the standalone game at `/climb` and the 404 page share a leaderboard. The [data mining study hub](public/datmin/index.html) lives separately at `/datmin/`.

## Run locally

Use Node.js 22.13+ and pnpm 10.30.3. Both Vite servers use local SQLite for scores, so you can develop without credentials.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Run the same checks as [CI](.github/workflows/ci.yml) before shipping.

```sh
pnpm lint && pnpm typecheck && pnpm validate-data
pnpm test:cov && pnpm build
pnpm preview
```

To test offline play, visit the preview on localhost, let the game worker install, go offline and reload `/climb`. The worker caches the game and its assets. Offline scores stay local.

## Share a detail

Open a project, expand a role or award, or choose Play in the footer. Copy the URL from the address bar. [Monara](https://www.dafandikri.dev/#projects/monara) opens its demo, [InterBio](https://www.dafandikri.dev/#experience/interbio-2026) opens the 2026 internship and [Best Presentation](https://www.dafandikri.dev/#awards/best-presentation) opens the team credits. The [link helpers](src/links.ts) build these fragments from titles and employer names. Keep published links working when editing those labels.

## Update the site

- **Content.** Edit [the typed data](src/data/). The build regenerates `public/llms.txt`, `public/sitemap.xml` and the JSON-LD in `index.html`. Run `pnpm generate-llms` to refresh just those files.
- **Work.** Each [project](src/data/projects.ts) has a short description and illustrated highlights. Choose an icon from [ProjectFeatures](src/components/ProjectFeatures.tsx) for each highlight. Awards match projects by title.
- **Media.** Match each project’s `image` key to [its media](src/components/projectMedia.ts). Use a `*_landscape.webp` or the preview’s first frame as the poster. Cards play silent previews on hover. Full recordings play inside the dialog, including Praya’s original Monara upload through YouTube.
- **Photos.** Update `public/montage.mp4` and `public/portrait.webp` together. [About](src/components/About.tsx) pairs three Live Photos with silent H.264 clips. Keep each `about-*.webp` and `about-*.mp4` pair in `src/assets/img/` aligned. Only the front photo plays, once per appearance.
- **Motion.** [Scroll timing](src/scrollMotion.ts) drives the same CSS keyframes in Safari and other browsers. Check that the [tool icons](src/components/Toolbox.tsx) drift at rest, speed up on downward scroll and reverse on upward scroll. With reduced motion enabled, the wave stops and About uses stills.
- **Audio.** The header speaker controls effects. Tapping a hold or starting a climb enables them unless the visitor muted them. Music has its own toggle and pauses with the game. See [asset credits](docs/ATTRIBUTIONS.md) for the audio files and their sources.

## Deploy

Vercel deploys `main` to production. Its `/api/scores` function uses Upstash Redis. See [score setup and player controls](docs/SCORES.md) for credentials, sharing and deletion.

[MIT license](LICENSE)
