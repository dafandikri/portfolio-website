# Erdafa Andikri — Portfolio Website

My portfolio as a software engineer and Computer Science student at Universitas Indonesia.

## Live

| Environment | URL | Stack |
|-------------|-----|-------|
| Production | [dafandikri.dev](https://dafandikri.dev) | Vercel (CDN, auto-deploy) |
| Infra Demo | [k8s.dafandikri.dev](https://k8s.dafandikri.dev) | k3s on DigitalOcean Droplet |

## PageSpeed Insights (previous edition)

### Desktop

![Desktop PageSpeed Score](readme/pagespeed_desktop.png)

### Mobile

![Mobile PageSpeed Score](readme/pagespeed_mobile.png)

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Three.js, cannon-es, CSS and native HTML dialogs
- **Containerization**: Docker (multi-stage build, nginx-unprivileged)
- **Container Registry**: GitHub Container Registry (`ghcr.io`)
- **Orchestration**: k3s (lightweight Kubernetes) on DigitalOcean Droplet
- **Ingress / TLS**: Traefik v3 with Let's Encrypt ACME HTTP-01
- **CI/CD**: GitHub Actions — build → push → rolling restart

## Asset attributions

The introduction uses my own footage and team photos. Fonts are self-hosted with their licenses in `public/fonts/`. See [credits](docs/ATTRIBUTIONS.md) for the Monara demo and vector logos.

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

- A 23-second silent montage, an interactive photo stack and original 3D bouldering holds
- Seven featured projects with on-demand previews and five more projects on demand
- Project walkthroughs, work history, awards, team credits and contact links
- A reversible physics transition, native page scrolling and reduced-motion support
- Jakarta Climb in the footer, at `/climb`, on missing pages and offline after the production game cache installs. Online best scores appear under editable nicknames. Players can opt out and remove their entry from the [scoreboard](docs/SCORES.md).

Edit project text in `src/data/projects.ts`. The image key selects the gallery
still at `src/assets/img/<key>_landscape.webp`. Recordings are mapped in
`src/components/scenes/projectMedia.ts`. The personal edit is `public/montage.mp4`.

## Development

### Prerequisites

- Node.js 22.13+
- pnpm 10

### Setup

```bash
# Clone
git clone https://github.com/dafandikri/portfolio-website.git
cd portfolio-website

# Install dependencies
pnpm install

# Start dev server
pnpm dev
```

### Fetch Letterboxd Reviews (optional)

Requires a TMDB API key set as `TMDB_API_KEY` in your environment or `.env`.

```bash
pnpm fetch-reviews
```

### Build for Production

```bash
# Build (without reviews)
pnpm build

# Build with reviews fetched first
pnpm build-with-reviews

# Preview production build locally
pnpm preview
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

### CV / Resume Section

Planning to add a CV/Resume section for visitors and potential recruiters to read and download.

### Blog Section ✅

~~Planning to add a blog section to give updates about myself~~ — shipped as routed pages (`/blog`, `/blog/:slug`) with Sprint write-ups.

---

## Contact

- **Email**: [dafandikri@gmail.com](mailto:dafandikri@gmail.com)
- **LinkedIn**: [linkedin.com/in/dafandikri](https://linkedin.com/in/dafandikri)
- **GitHub**: [github.com/dafandikri](https://github.com/dafandikri)
- **Instagram**: [@dafandikri](https://instagram.com/dafandikri)
- **Website**: [dafandikri.dev](https://dafandikri.dev)

## License

MIT — see [LICENSE](LICENSE).

---

**Built with React + Vite · Deployed on Vercel & k3s · Styled like it's 1995**
