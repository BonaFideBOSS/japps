# Japps project rules

- Japps is a browser-only games website. Never introduce a backend, database, or external service dependency for game logic or player data. Next.js server-side rendering and build-time generation are acceptable.
- Target Vercel's free plan. Never run background jobs on the server or add APIs that take longer than 10 seconds. Keep gameplay, timers, audio, and persistence entirely in the browser.
- Use the Next.js App Router with TypeScript, React Server Components by default, and official shadcn/ui components with Tailwind. Use client components only where browser interaction requires them.
- Use the themed shadcn Select for dropdowns across the app, including fullscreen game controls. Keep the styling consistent across desktop and mobile.
- Keep interfaces simple, uncluttered, and easy to understand at a glance. Prioritize gameplay and essential controls. Use clear visual cues and avoid redundant labels, duplicate controls, decorative clutter, and unnecessary explanatory text. Preserve accessible labels and meaningful feedback.
- Keep each game in its own feature directory and route. The catalog contains metadata only. Avoid eagerly importing game engines or large game assets into shared layouts or the homepage.
- Keep game logic independent of presentation where practical. Support mobile and keyboard input, reduced-motion preferences, and optional sound. Validate any data read from local storage.
- Use pnpm exclusively for dependency installation and scripts. Commit only the pnpm lockfile. Use Biome for formatting and linting.
- Every game and page must be SEO-friendly: provide unique descriptive metadata, a canonical URL, Open Graph and Twitter preview images, accessible semantic HTML, and an entry in the generated sitemap. Keep share images static and optimized.
- Run Biome checks, typecheck, and a production build before submitting changes. Test UI changes through the real browser, including mobile layout and game interactions.

## Branch and pull request conventions

- Target `main` with focused, independently mergeable pull requests. Use the same change type in the branch name and pull request title.
- New games use `new-game/<game-name>` and `new game: <Game Name>` (for example, `new-game/chess` and `new game: Chess`). Use the game's lowercase, hyphen-separated name as the branch slug.
- Other changes use `<type>/<kebab-case-description>` and `<type>: <short summary>` (for example, `fix/ludo-dice` and `fix: improve Ludo dice animation`).
- Supported types are `feat` (features), `fix` (bug fixes), `docs` (documentation), `style` (formatting), `refactor` (internal restructuring), `perf` (performance), `test` (tests), `build` (build tools and dependencies), `ci` (automation), `chore` (maintenance), and `revert` (reverts).
- Describe the change and its verification in the pull request. Resolve review conversations and pass required checks before merging into `main`.
- The five existing game pull requests #3–#7 may retain their original branches until they are merged or closed. Their titles must follow the new game convention.
