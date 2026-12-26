# Japps

A colorful, free browser arcade built with Next.js, TypeScript, Tailwind CSS and shadcn/ui. Play 2048, Tic-Tac-Toe and Image Puzzle instantly.

## Development

Requires Node.js 22 or newer and the pnpm version pinned in package.json.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open http://localhost:3000.

```sh
pnpm format
pnpm check
pnpm typecheck
pnpm test
pnpm build
pnpm start
```

## Add a game

1. Add metadata to `src/lib/games.ts`, including player counts, the original release date (`addedAt`), a 1200 × 630 social preview image, and an optional `featured` flag. Use an optimized cover image via `artwork: { src: "/covers/my-game.webp" }` for new games.
2. Build the game's browser-only logic and UI in `src/features/games/<slug>/`.
3. Add `src/app/games/<slug>/page.tsx` with `gameMetadata(game)`, the shared GamePage layout and game component. The sitemap updates from the catalog.
4. Keep assets in `public/`, optimized for web delivery. Use the shared sound hook, fullscreen PlayPanel and shadcn components where appropriate.

Each game is statically pre-rendered and its interactive code is loaded by its own route. Catalog links disable eager game-route prefetching. Games work with browser memory or local storage. There are no APIs, databases, accounts, or background services.

Deploy on Vercel's free plan using the Next.js preset. Follow the deployment constraints in [AGENTS.md](AGENTS.md).

## Dubai map data

Dubai Drive streams prebuilt static files from `public/dubai`. See [scripts/dubai-map](scripts/dubai-map/README.md) for the sources, licences, accuracy and rebuild steps. [GRAPHICS.md](src/features/games/dubai-drive/GRAPHICS.md) explains the graphics levels and how to measure them.

## Design inspiration

The original Japps visual system combines the bright game art and dark arcade atmosphere explored in [Retro Dark Themed Classic Gaming Website](https://dribbble.com/shots/25982508-Retro-Dark-Themed-Classic-Gaming-Website), [Pixel Picnic](https://dribbble.com/designsucks/shots), and [Vanta](https://dribbble.com/shots/27728322-Gaming-Brand-Dashboard-Design-Vanta).
