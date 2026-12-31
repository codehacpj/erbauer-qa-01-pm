# AGENTS.md

## Commands
- `npm test` runs the tests (`node --test`).
- `npm run lint` runs `node --check` on each source file.

## Conventions
- The project is ESM (`"type": "module"` in `package.json`). Relative imports need the `.js` extension, e.g. `import { getPlan } from "./plans.js";`.
- Plan limits live only in `src/plans.js`. User-facing copy and other code must read them from there (e.g. via `getPlan(...)`), never hardcode them.
- `npm run lint` lists files explicitly. When you add a new source file, add it to the `lint` script in `package.json`.
