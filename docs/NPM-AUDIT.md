# npm audit triage (VELAFOUR takeover)

Date: 2026-11-30. Do **not** run `npm audit fix --force`.

## Before

9 vulnerabilities (2 moderate / 5 high / 2 critical).

## After compatible upgrades

6 vulnerabilities (1 moderate / 5 high). **Both criticals cleared.**

### Fixed without force

| Issue | Action |
| --- | --- |
| `tinypool` critical (via Vitest) | Upgraded `vitest` 3.2.7 → 4.1.12 (tinypool no longer in tree) |
| `@vitest/mocker` moderate | Same Vitest upgrade |
| Unused `@vitejs/plugin-react` | Removed (was unused; peer-conflict risk) |

Unit tests: 19/19 pass after Vitest 4.

### Remaining (require major upgrades; deferred)

| Package | Severity | Why deferred |
| --- | --- | --- |
| `prisma` / `@prisma/config` / `deepmerge-ts` / `effect` | high | Fix wants Prisma 7.x (breaking: config file, client changes). Stay on 6.19.3 for MVP stability. |
| `next` nested `postcss` | high / moderate | Fix wants Next 16.x (breaking). Stay on 15.5.29 until a dedicated upgrade PR. |

Revisit Prisma 7 and Next 16 in a dedicated upgrade branch with full regression.