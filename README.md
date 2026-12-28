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
# Root build (custom domain www.mindchimesbookshop.com or any root host) -> ./result/
nix build

# GitHub Pages project subpath build (/mindchimesbookshop) -> ./result/
nix build .#github-pages

# Run full flake verification
nix flake check
```

## Deploying to GitHub Pages

Pushes to `main` automatically run [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml), which builds `.#github-pages` with Nix (running unit tests first) and deploys `./result/` to `https://ajlow2000.github.io/mindchimesbookshop/`.

When you're ready to switch to the custom domain `www.mindchimesbookshop.com`:
1. Add `public/CNAME` containing `www.mindchimesbookshop.com` and configure DNS (`CNAME` → `ajlow2000.github.io`).
2. Change `nix build .#github-pages` to `nix build .#default` in `.github/workflows/deploy.yml`.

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
