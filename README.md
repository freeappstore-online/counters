# Counters

Counters is a browser app for keeping score, tracking repetitions, rolling dice, and timing games. It includes individual tools as well as an integrated dashboard that saves a game clock, dice, and scoreboard together.

## Features

- **Tally Counter:** Create and manage score sessions with multiple players or items. Select General, Basketball, or Tennis score increments, use custom amounts, and generate random player names.
- **Dice:** Roll one to four dice and see their total.
- **Game Clock:** Run up to six stopwatches or countdowns, with editable names and countdown durations.
- **Tasbeeh Counter:** Count repetitions toward preset or custom targets, undo a count, and track completed cycles.
- **Integrated Game Dashboard:** Keep a scoreboard, game clock, and dice together in a saved session. The clock supports game timing presets.
- **Local persistence:** App sessions and settings are saved in browser local storage on the current device.
- **Installable web app:** The project is configured as a Progressive Web App.

## Requirements

- Node.js 22 or later
- pnpm 10.30.3 (the version specified by the project)

## Getting started

Install dependencies and start the development server from the repository root:

```bash
pnpm install
pnpm dev
```

Vite prints the local address when the server is ready.

## Commands

Run these from the repository root:

| Command | Description |
| --- | --- |
| `pnpm dev` | Start the Vite development server. |
| `pnpm build` | Generate PWA icons and create a production build in `web/dist`. |
| `pnpm preview` | Preview the production build locally. Run `pnpm build` first. |
| `pnpm typecheck` | Run the TypeScript project build in check mode. |
| `pnpm test` | Run the web package's Vitest suite. |

## Project layout

```text
web/
  src/
    components/   Shared widgets and scoreboard components
    constant/     Score and game timing presets, random names
    App.tsx       App routes and feature screens
  public/         Static public assets
  vite.config.ts  Vite, Tailwind, and PWA configuration
```

The repository is a pnpm workspace. The React application lives in `web/`; root scripts delegate to that package.

## Data and privacy

Counters stores its working data in browser local storage. Data is tied to the browser profile and device, so it does not automatically sync between devices. Clearing site data or using a different browser profile can remove or hide saved sessions.

## License

See [LICENSE](LICENSE).
