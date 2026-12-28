# Mind Chimes Bookshop

Single-page static website for **Mind Chimes Bookshop** (*Where Words and Readers Resonate*) in downtown Three Lakes, Wisconsin — built with [Astro](https://astro.build/), editable via [Sveltia CMS](https://sveltiacms.app/) (`/admin/`), and packaged reproducibly with a **Nix flake**.

## Quick Start (Nix Dev Shell)

```bash
# Enter the dev shell (provides Node.js 22 & npm)
nix develop

# Start the local Astro dev server
npm run dev

# Run schedule unit tests and Astro type checks
npm test
npm run check

# Build the static site to ./dist
npm run build
```

## Reproducible Nix Build

```bash
# Run unit tests and build the static site into ./result/
nix build

# Run full flake verification
nix flake check
```

The `./result/` directory contains pure static HTML, CSS, JS, fonts, images, and the `/admin/` Sveltia CMS interface ready for any static host (Caddy, nginx, Cloudflare Pages, GitHub Pages, S3, etc.).

## Editing Content with Sveltia CMS (`/admin/`)

Content lives in plain JSON files versioned in Git:
- [`src/data/banner.json`](src/data/banner.json) — optional top announcement banner (manually toggled on/off in the CMS).
- [`src/data/hours.json`](src/data/hours.json) — regular weekly hours, seasonal overrides, and holiday closures/modified hours (evaluated in `America/Chicago` Central Time).
- [`src/data/shop.json`](src/data/shop.json) — shop name, tagline, SEO description, and in-store offerings.
- [`src/data/contact.json`](src/data/contact.json) — phone, email, address, map coordinates, and local community link.
- [`src/data/partners.json`](src/data/partners.json) — Bookshop.org & Libro.fm partner cards and links.

### Local Editing (No GitHub Login Needed)
1. Run `nix develop --command npm run dev`.
2. Open `http://localhost:4321/admin/` in Chromium/Chrome/Edge.
3. Click **Work with Local Repository** and select this project folder — edits write directly to `src/data/*.json`.

### Live Editing for Non-Technical Staff
Sveltia CMS is configured in [`public/admin/config.yml`](public/admin/config.yml) for `Ajlow2000/mindchimesbookshop` (`main`). To enable one-click **Sign in with GitHub** on your live domain:
1. Invite the bookshop editor's GitHub account as a repository collaborator.
2. Deploy the official free [Sveltia CMS Authenticator](https://github.com/sveltia/sveltia-cms-auth) on Cloudflare Workers with a GitHub OAuth App.
3. Uncomment and set `base_url:` in `public/admin/config.yml` to your worker URL.

*(Alternatively, for quick solo testing on production, click **Sign in with Token** in `/admin/` using a GitHub Fine-Grained Personal Access Token with `Contents: Read and write` access to this repo.)*
