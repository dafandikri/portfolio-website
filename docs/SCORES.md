# Climbing game scores

The footer, `/climb` and missing-page game use the same board. It loads alongside the game and refreshes every 30 seconds while visible and active. Polling pauses after two minutes of inactivity and resumes on interaction. The top ten appear publicly. Each player can also see their own best below tenth place.

## Player controls

- **Public scores** starts on. Finishing a climb online posts its score under a random nickname when it beats the player's public record. Starting a climb, pausing and reopening the game do not publish anything. The local record is separate and is never uploaded on its own.
- **Edit name** lets the player rename their public entry without beating the score. The new nickname appears on the board and stays with future updates in the same browser.
- The game shows the confirmed public rank and best after a climb. On compact boards, the list scrolls to the player’s row and the arrow buttons page through the other scores.
- Turning **Public scores** off before playing keeps new results private. Shared entries stay until removed. To remove one, turn the switch off in the same browser before clearing cookies. The browser remembers this preference in local storage and applies it to other open tabs. Re-enabling sharing applies only to future climbs.
- Players can climb offline. Offline results stay local after reconnection. If an online save fails, **Retry** resends that run’s score while the game is open. Refreshing the board checks for a successful save before offering another attempt.
- If removal fails, keep the browser’s cookies and retry after reconnecting. The board will also attempt removal on the next successful refresh while sharing is off.

## Hosting

- For local development, use Node.js 22.13 or later with `pnpm dev` or `pnpm preview`. Both Vite servers use the same [built-in SQLite](https://nodejs.org/api/sqlite.html) database in `~/.cache/dafandikri-portfolio/scores.sqlite`. They never write to the hosted leaderboard.
- For production, connect [Upstash Redis through Vercel Marketplace](https://upstash.com/docs/redis/howto/vercelintegration) to the production environment and redeploy. The [Node function](https://vercel.com/docs/functions/runtimes/node-js) reads `KV_REST_API_URL` and `KV_REST_API_TOKEN`, or the pair `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`. Use the writable HTTPS REST credentials. Keep them server-side. Use a separate database for previews.
- Route `/api/scores` to the function before any single-page fallback. Never cache this path. Without working credentials, the function returns HTTP 503. A static-only host needs an equivalent same-origin API for sharing.

## Ownership and limits

The first successful submission sets a random, HttpOnly, SameSite=Strict cookie scoped to `/api/scores`. A digest of the cookie identifies the player’s entry. Successful submissions and reads that return the player’s own entry refresh the cookie for up to 400 days. Browsers may discard it sooner. Reading the board anonymously sets no cookie.

Scores and nicknames do not expire. If the cookie expires or the player clears it, the entry remains and the player can no longer edit or remove it from the game. The application records no IP addresses.

`POST` requires a same-origin JSON request with `{"name":"Dafa","score":18,"share":true}`. Nicknames accept 1–16 Unicode letters, numbers, spaces, periods, underscores and hyphens. Scores are integers from 1 to 9999. Up to six submissions per minute per player can change the nickname and raise the best. `DELETE` removes the player's entry and clears their cookie. Both requests return the same board shape as `GET`.

A single [Redis script](https://upstash.com/docs/redis/sdks/ts/commands/scripts/eval) applies the limit and updates the personal best atomically. Scores are self-reported. For public abuse prevention, apply a platform rate limit to new submissions as players can reset their cookies.

Run `pnpm test src/climb/Leaderboard.test.tsx scripts/scores.test.ts` for the sharing controls, local HTTP tests and mocked Redis checks.
