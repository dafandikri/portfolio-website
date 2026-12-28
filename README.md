# Erdafa Andikri — Portfolio Website

My portfolio as a software engineer and computer science student at Universitas Indonesia. Scroll through the film sets or use the Scenes menu to jump straight to a chapter.

## Live

| Environment | URL | Stack |
|-------------|-----|-------|
| Production | [dafandikri.dev](https://www.dafandikri.dev/) | Vercel (CDN, auto-deploy) |
| Infra Demo | [k8s.dafandikri.dev](https://k8s.dafandikri.dev) | k3s on DigitalOcean Droplet |

## Earlier PageSpeed results

### Desktop

![Desktop PageSpeed Score](readme/pagespeed_desktop.png)

### Mobile

![Mobile PageSpeed Score](readme/pagespeed_mobile.png)

## Tech Stack

- React 19, TypeScript, Vite, Motion and Three.js
- Native section links with lazy-loaded chapters
- **Containerization**: Docker (multi-stage build, nginx-unprivileged)
- **Container Registry**: GitHub Container Registry (`ghcr.io`)
- **Orchestration**: k3s (lightweight Kubernetes) on DigitalOcean Droplet
- **Ingress / TLS**: Traefik v3 with Let's Encrypt ACME HTTP-01
- **CI/CD**: GitHub Actions — build → push → rolling restart

## Asset attributions

Third-party model credits, licences, and adaptation notes are recorded in
[docs/ATTRIBUTIONS.md](docs/ATTRIBUTIONS.md). The site also exposes a compact
credit control while the relevant scene is in view.

## Architecture

```
git push to main
    │
    ├── Vercel Git integration (unchanged)
    │       └── dafandikri.dev  (CDN, production)
    │
    └── GitHub Actions
            │
            ▼
        1. Build Docker image (TMDB_API_KEY baked in at build time,
           Letterboxd reviews fetched at build time via scripts/fetch-letterboxd.js)
        2. Push → ghcr.io/dafandikri/portfolio-website:latest
        3. SSH into DigitalOcean Droplet (165.245.144.120, Reserved IP)
        4. k3s kubectl rollout restart deployment/portfolio-app -n portfolio
           (imagePullPolicy: Always re-pulls :latest on every restart)
        5. k3s kubectl rollout status ... --timeout=120s

Internet → :80/:443
         → Traefik v3 (k3s built-in, Let's Encrypt TLS)
         → portfolio-app Service ClusterIP :80
         → portfolio-app Pods :8080 (nginx-unprivileged, 2 replicas)
```

## Features

- A borderless business card with live contact and résumé links.
- Six selectable roles in a time machine, with keyboard navigation.
- Seven featured projects and four archived projects, including a playable Monara demo.
- A three-spread award book with team photos, side arrows and a link to the Jakarta AI Connect event recap.
- A closing clapperboard with email, LinkedIn, GitHub and the CV.
- Responsive and reduced-motion layouts that skip the 3D models.

## Returning to the previous version

The local redesign branch is `redesign/portfolio`. The local branch
`backup/pre-redesign-20261228` preserves the original site at `57bb7ce`.
With a clean working tree, run the following commands inside the portfolio repository.

```bash
# Restore the original site locally
git switch backup/pre-redesign-20261228
pnpm exec vite build

# Return to the redesign
git switch redesign/portfolio
pnpm exec vite build
```

These commands rebuild the local output. Switching branches does not change the live site.

To roll back production from the redesign release, create a new commit on
`main` that restores the tracked site at `57bb7ce`. Review the staged diff and
run the quality checks before pushing. The original commit stays in the
history even if the local backup branch is unavailable.

```bash
# Run from the repository root on the clean redesign release
git switch main
git restore --source=57bb7ce --staged --worktree -- .
git diff --cached --stat
pnpm lint && pnpm typecheck && pnpm validate-data && pnpm test:cov && pnpm exec vite build
git commit -m "Restore the pre-redesign portfolio"
git push origin main
```

For later releases, review any work added after the redesign before restoring
the whole tree.

## Development

### Prerequisites

- Node.js 22+
- pnpm 10

### Setup

```bash
# Clone
git clone https://github.com/dafandikri/portfolio-website.git
cd portfolio-website

# Install dependencies
pnpm install --frozen-lockfile

# Start dev server
pnpm run dev
```

### Fetch Letterboxd Reviews (optional)

Requires a TMDB API key set as `TMDB_API_KEY` in your environment or `.env`.

```bash
pnpm run fetch-reviews
```

### Build for Production

```bash
# Build (without reviews)
pnpm run build

# Build with reviews fetched first
pnpm run build-with-reviews

# Preview production build locally
pnpm run preview
```

### Docker (local)

```bash
docker build --build-arg TMDB_API_KEY=your_key -t portfolio-website .
docker run -p 8080:8080 portfolio-website
# open http://localhost:8080
```

## CI/CD

Push to `main` triggers the GitHub Actions workflow (`.github/workflows/deploy.yml`):

1. Builds Docker image with `TMDB_API_KEY` injected
2. Pushes to `ghcr.io/dafandikri/portfolio-website:latest`
3. SSHes into Droplet and performs a rolling restart

**Required GitHub Secrets:**

| Secret | Description |
|--------|-------------|
| `TMDB_API_KEY` | TMDB API key for Letterboxd review fetching |
| `DROPLET_SSH_PRIVATE_KEY` | SSH private key for root@165.245.144.120 |

## Kubernetes Manifests (`k8s/`)

| File | Purpose |
|------|---------|
| `namespace.yaml` | `portfolio` namespace |
| `configmap.yaml` | Nginx config (SPA routing, `/healthz` endpoint) |
| `deployment.yaml` | 2 replicas, rolling update, resource limits, liveness/readiness probes |
| `service.yaml` | ClusterIP service on port 80 → pod port 8080 |
| `ingress.yaml` | Traefik ingress for `k8s.dafandikri.dev` with TLS |
| `traefik-config.yaml` | HelmChartConfig — Let's Encrypt ACME resolver + HTTP→HTTPS redirect |

## Future Updates

### Interactive AI Assistant

Planning to integrate an intelligent chatbot so visitors can have a more personalized way to learn about my background and experience:

- **Conversational Interface** — a Windows 95-styled chat window (implemented as a shadcn/ui `Sheet` side panel) where visitors can ask questions about my projects, skills, and career journey
- **Streaming responses** — powered by [Vercel AI SDK](https://sdk.vercel.ai) using `useChat` from `@ai-sdk/react` with `DefaultChatTransport` for real-time streamed replies
- **Knowledge base** — grounded on my professional background, educational experience, and project details to provide accurate responses

### Hobbies

Planning to showcase hobbies through embedded content:

- Short films and creative projects
- ~~Letterboxd integration~~ ✅ Done — movie reviews now fetched at build time via TMDB API
- Games I've played and take a keen interest in
- Music, possibly integrating with Spotify or Apple Music
- Photographs I've taken
- ~~Bouldering/climbing progress and achievements~~ ✅ Done

---

## Contact

- **Email**: [dafandikri@gmail.com](mailto:dafandikri@gmail.com)
- **LinkedIn**: [linkedin.com/in/dafandikri](https://linkedin.com/in/dafandikri)
- **GitHub**: [github.com/dafandikri](https://github.com/dafandikri)
- **Instagram**: [@dafandikri](https://instagram.com/dafandikri)
- **Website**: [dafandikri.dev](https://www.dafandikri.dev/)

## License

MIT — see [LICENSE](LICENSE).

---

**Built with React, TypeScript, Vite and Three.js.**
