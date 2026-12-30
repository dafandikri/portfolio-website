# Bursawatch

Erdafa built the [public website](https://bursawatch.abhipraya.dev/) and operator workspace, including source discovery, workflow controls and the Signal Fold identity. A teammate built the market automation engine. Bursawatch links Discord briefs and trading plans to the analysts and reports behind them.

## Source references

For maintainers with access to `absolutepraya/bursawatch-engine`, the portfolio uses the following revisions.

| Revision | Evidence |
| --- | --- |
| `e40c90c369f7fa1a2c0553d445d7b719356e9cfd` | Engine and workspace READMEs, web import history in `web-config/docs/MIGRATION.md` |
| `e0626c8ceca5b72efa6627424d814c27f6f84f6c` | Landing page and operator workspace |
| `fa295a24bd3931ad3c5df56975dc1113e0a3ded1` | Source previews and workflow filters |

## Media

The [project icon](../../src/assets/img/favicon/bursawatch.svg) uses the original Signal Fold avatar from `web-config/public/brand/bursawatch-avatar.svg`. The [media registry](../../src/components/projectMedia.ts) maps three exports of Erdafa’s supplied `launch-video_2026-10-08_08-08-06.mp4`.

| File under `public/` | Use | Source |
| --- | --- | --- |
| `bursawatch-preview.mp4` | Silent 720p gallery loop | 25.4–41.0 seconds |
| `bursawatch-walkthrough.mp4` | 720p dialog video with audio | From 0.3 seconds |
| `bursawatch-launch.mp4` | 1080p HD link with audio | From 0.3 seconds |

The [poster](../../src/assets/img/bursawatch_project_poster.webp) uses the preview’s first frame. The [gallery still](../../src/assets/img/bursawatch_project_landscape.webp) comes from 37.7 seconds into the source.
