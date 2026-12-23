# Engineering rules for aangan-app

Every change in this repo follows these rules. A pull request that breaks one is not merged until it is fixed. Change a rule only by a pull request that both developers approve, and update the same rule in every repo.

## 1. Repositories

| Repo           | Owns                                                                                     | Never contains              |
| -------------- | ---------------------------------------------------------------------------------------- | --------------------------- |
| `aangan-api`   | Database, business rules, auth, REST + WebSocket API, OpenAPI contract                   | UI code                     |
| `aangan-admin` | Owner/manager back office (menu, staff, stock, reports, settings)                        | Business rules, POS screens |
| `aangan-web`   | Staff POS (tables, orders, kitchen, billing, payments, day close), QR menu, offline mode | Back-office screens         |
| `aangan-app`   | Android app for waiters, cashiers, kitchen, managers and owners                          | Business rules, guest pages |

Business rules (tax, totals, stock, numbering) live only in `aangan-api`. Frontends display what the API returns and never recalculate money for saving.

## 2. Branches

| Branch             | Purpose                                                | Created from | Merges into          |
| ------------------ | ------------------------------------------------------ | ------------ | -------------------- |
| `main`             | Production. Every commit is a released, tagged version | —            | —                    |
| `develop`          | Integration. Always builds and passes tests            | `main`       | `main` (release)     |
| `feature/<scope>`  | One feature, e.g. `feature/menu-variants`              | `develop`    | `develop`            |
| `fix/<scope>`      | Bug fix found in develop                               | `develop`    | `develop`            |
| `chore/<scope>`    | Tooling, deps, config, CI                              | `develop`    | `develop`            |
| `refactor/<scope>` | Code change with no behaviour change                   | `develop`    | `develop`            |
| `hotfix/<scope>`   | Urgent production fix                                  | `main`       | `main` and `develop` |
| `release/<x.y.z>`  | Final checks before a release                          | `develop`    | `main` and `develop` |

- `develop` is the default branch on GitHub. Nobody pushes directly to `main` or `develop`.
- One branch = one feature. If a branch needs more than ~5 working days, split it.
- Merge with a pull request, one approval from the other developer, CI green.
- Feature branches merge with `--no-ff` so each feature stays visible in history. Delete the branch after merge.
- Releases are tagged on `main` as `vX.Y.Z` (semver). Breaking API change = major.
- Branch names: lowercase, kebab-case, no ticket noise: `feature/table-merge`, not `feature/Table_Merge_v2`.

## 3. Commits

Format (Conventional Commits), one line, max 72 characters, imperative mood, no full stop:

```
<type>(<scope>): <what changed>
```

Types: `feat` `fix` `refactor` `perf` `test` `docs` `chore` `build` `ci` `style`

Good:

```
feat(billing): add service charge to bill totals
fix(auth): reject reused refresh tokens
refactor(orders): split kot printing into its own service
```

Bad: `update`, `fixed stuff`, `WIP`, `feat: added the billing module with lots of changes and also fixed login`.

- One logical change per commit. Code and its tests go in the same commit.
- Add a body only when the reason is not obvious: blank line, then short `-` points on why, not what.
- No generated-by lines, no co-author tags for tools, no emoji.
- Never commit `.env`, secrets, build output, `node_modules`, or commented-out code.

## 4. Code size and shape

| Rule                | Limit                                           |
| ------------------- | ----------------------------------------------- |
| Lines per file      | 300 max (target under 200). Over 300 = split it |
| Lines per function  | 40 max                                          |
| Function parameters | 3 max; more = one typed object                  |
| Nesting depth       | 3 max; use early returns                        |
| Exports per file    | One main class, component or hook per file      |

- No dead code, no commented-out code, no `console.log` (use the logger).
- No `any`. Use `unknown` and narrow it. Types for every public function.
- No magic numbers or strings: constants file per module.
- Comments explain why, never what. No comment that repeats the code.
- Before adding a dependency, check if the platform already does it. Every new package needs a reason in the PR.
- Delete code instead of keeping "for later". Git keeps history.

## 5. Naming

| Thing                      | Style                    | Example                                        |
| -------------------------- | ------------------------ | ---------------------------------------------- |
| Files and folders          | kebab-case               | `bill-calculator.service.ts`, `table-grid.tsx` |
| Classes, types, components | PascalCase               | `BillCalculatorService`, `TableGrid`           |
| Variables, functions       | camelCase                | `serviceCharge`, `calculateTotals()`           |
| Constants                  | UPPER_SNAKE_CASE         | `DEFAULT_VAT_RATE_BP`                          |
| Booleans                   | is/has/can prefix        | `isActive`, `hasDiscount`                      |
| Database tables            | snake_case, plural       | `order_items`                                  |
| Database columns           | snake_case               | `created_at`, `branch_id`                      |
| API paths                  | kebab-case, plural nouns | `/v1/menu-items/:id/variants`                  |
| JSON fields                | camelCase                | `{ "unitPrice": 24000 }`                       |
| Env variables              | UPPER_SNAKE_CASE         | `DATABASE_URL`                                 |

Code, comments, commits and API in English. User-facing text in English and Nepali through translation files, never hard-coded.

## 6. Money, numbers, dates

- Money is integer paisa everywhere (Rs 1 = 100). Never floats. Format only at display.
- Rates are basis points: 13% VAT = `1300`.
- Stock quantity is integer thousandths of the unit (1.5 kg = `1500`).
- Store time in UTC (`timestamptz`). Show in `Asia/Kathmandu`. Show Bikram Sambat (BS) next to AD where users expect it (bills, reports).
- Rounding: round half up, once, at the end of a bill line and the bill total.

## 7. Pull requests

- Title = the main commit message. Description: what, why, how to test, screenshots for UI.
- Under 400 changed lines where possible. Big features go in several PRs behind the same feature branch prefix.
- Reviewer checks: rules in this file, tests, naming, file size, no leaked secrets.
- CI must pass: lint, type check, tests, build.

## 8. Definition of done

1. Works end to end against the real API (frontends) or real database (API).
2. Tests added for business rules and bug fixes.
3. OpenAPI contract updated (API) or generated types refreshed (frontends).
4. No lint warnings, no type errors, every file under 300 lines.
5. README or module docs updated if setup or behaviour changed.

## 9. Stack

Expo (React Native), TypeScript strict, Expo Router, TanStack Query 5, Zustand, React Hook Form + Zod, openapi-typescript + openapi-fetch, use-intl (English, Nepali), Socket.IO, Vitest. Android only.

## 10. Folder structure

```
aangan-app/
├── src/
│   ├── app/                # routes only: each file renders one feature screen
│   ├── features/           # one folder per feature, see section 11
│   ├── components/
│   │   ├── ui/             # our own controls, no business words
│   │   ├── layout/         # shell, tab bar, screen frame, banners
│   │   └── providers/
│   ├── lib/                # api, auth, format, offline, realtime, storage
│   ├── hooks/
│   ├── i18n/               # en.json, ne.json
│   └── theme/              # colours, sizes, typeface
├── modules/                # our own Android code: the receipt printer
└── assets/
```

## 11. Feature pattern

- `api/` holds queries and mutations, `lib/` plain logic with tests, `schemas/` Zod, `components/` screens and parts, `index.ts` the only file other features may import.
- Plain logic shared with `aangan-web` keeps the same file name, so a fix in one is easy to carry to the other.
- Server data lives in TanStack Query only. Zustand only for what is not on the server: the cart before sending and this phone's own choices.
- Colours, sizes and type come from `src/theme`. No colour codes in components.
- Every visible string comes from `src/i18n/messages`.

## 12. API contract

- `npm run api:types` writes `src/lib/api/schema.d.ts` from the OpenAPI file of `aangan-api`. Never hand-write API types.
- The app shows the totals the API returns and never works out tax or totals to save.

## 13. Sign-in

- Each person signs in with their own email and password. The refresh token is kept in Android's encrypted store, the access token in memory only.
- On `401` the client refreshes once, retries, then goes back to sign-in.
- Hide what the role cannot do, and still expect the API to refuse it.

## 14. Phones

- Test on a phone with 3 GB of memory and a slow connection, not only on a new one.
- Touch targets at least 44 points. Actions sit at the bottom, in reach of a thumb.
- Every screen that loads data has a loading, an empty and an error state.
- Orders can be taken with no connection; bills and payments cannot.
