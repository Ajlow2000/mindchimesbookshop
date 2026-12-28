# Mind Chimes Bookshop

Static website for **Mind Chimes Bookshop** (*Where Words and Readers Resonate*) in downtown Three Lakes, Wisconsin — built with [Astro](https://astro.build/) and packaged reproducibly with a **Nix flake**.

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
# Run tests and build the static site into ./result/
nix build

# Run full flake verification
nix flake check
```

The `./result/` directory contains pure static HTML, CSS, JS, fonts, and images ready for any static host (Caddy, nginx, Cloudflare Pages, GitHub Pages, S3, etc.).

## Updating Hours, Holidays, or Store Details

- **Hours, seasonal adjustments, and holiday closures:** edit [`src/data/hours.ts`](src/data/hours.ts).
  - Regular hours, seasonal overrides, and single/multi-day holidays are evaluated in `America/Chicago` (Central Time).
  - Past holiday notices automatically disappear from the site; holidays within 14 days automatically appear in the top announcement banner.
- **Address, phone, email, and partner links (Bookshop.org / Libro.fm):** edit [`src/data/shop.ts`](src/data/shop.ts).
