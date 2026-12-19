<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# Project

<!-- Fill in when the project starts. Two or three sentences: what it is and who uses it. -->

**What it is:** _not written yet_

**UI language:** English. Code, identifiers, comments, commits and docs are always English; only
user-facing copy (UI text, emails, `AppError` messages) follows the UI language.

## Domain notes

<!--
Only what the code cannot tell an agent: invariants ("a pending order is the seat hold"), units
("money is integer cents"), who may do what. Add a line when an agent gets something wrong, not
up front. Never list tables, files or folders here: they are in the code and this would go stale.
-->

_None yet._

# Working in this repo

```bash
pnpm dev            # dev server
pnpm lint           # ESLint: naming, imports, architecture boundaries
pnpm format         # Prettier (pnpm format:check in CI)
pnpm typecheck      # next typegen + tsc --noEmit
pnpm build          # production build; also fails on request data read outside <Suspense>
pnpm db:up          # local Postgres (compose.yaml)
pnpm db:generate    # migration from src/db/schema/ into drizzle/
pnpm db:migrate     # apply migrations
pnpm db:studio      # Drizzle Studio
```

- **Done means** `lint`, `format:check`, `typecheck` and `build` pass and the change works in the
  running app. There is no test suite; add Vitest only for non-trivial pure logic.
- **Branches:** every piece of work starts on its own branch off `main`. Never commit to `main`
  directly.
- **Commits:** Conventional Commits in English (`feat(notes): add search`), imperative, lowercase,
  no trailing period. The body, when needed, says why. No `Co-Authored-By` or other AI attribution
  trailer: the person who commits is the author.
- **Schema changes:** edit `src/db/schema/`, run `pnpm db:generate`, read the SQL, then
  `pnpm db:migrate`. Never edit a migration that has been applied.
- **Environment:** a new variable goes into `src/env.ts`, `.env.example` and the CI workflow's
  dummy values. `src/env.ts` is the only reader of `process.env` in `src/`.

Stack: Next.js 16 (App Router, React Compiler, `cacheComponents`) · Drizzle ORM on Postgres ·
better-auth · Zod 4 · react-hook-form · Tailwind CSS 4 with shadcn/ui (Base UI) · pnpm.

# Architecture

```
src/
  app/             routes only: page.tsx, layout.tsx, route-only _components/, api/ route handlers
  features/<name>/ one domain concept each (see below)
  components/      app-wide UI that knows no feature; ui/ is shadcn-generated
  db/              schema/ (tables per area) and index.ts (db, Transaction)
  lib/             infrastructure: auth, auth-client, action (runAction), errors (AppError), utils
  env.ts           validated environment, server-only
  proxy.ts         optimistic session-cookie redirects
```

**`src/features/notes` is the reference implementation.** Before writing a feature, read it and copy
its shape. When the first real feature exists, delete notes (feature folder, `db/schema/notes.ts`,
`app/notes`, its proxy matcher and header link); from then on the most complete feature is the
reference.

## Feature modules

| File          | Holds                                                                                     |
| ------------- | ----------------------------------------------------------------------------------------- |
| `schemas.ts`  | Zod input schemas and their `z.infer` types. Shared with the client: zod only.            |
| `queries.ts`  | `import "server-only"`. Reads, each returning a named DTO interface.                      |
| `actions.ts`  | `"use server"`. Writes. Every export is a public endpoint.                                |
| `components/` | The feature's UI.                                                                         |
| _when needed_ | `mutations.ts` (server-only writes shared by several actions), `utils.ts`, `constants.ts` |

- **Authorization lives next to the data.** Every query and action resolves the user itself
  (`getCurrentUser()` / `requireUser()` from `features/auth/queries`) and scopes the database call
  by it. A check in a page, layout or `proxy.ts` is only for UX and never protects data.
- **Queries** are wrapped in React `cache()`, select only the columns the DTO needs, and give guests
  `null` / `[]` instead of throwing. Named `get<Thing>` / `get<Things>`.
- **Actions** have one shape, `return runAction(async () => { … })` returning `ActionResult<T>`,
  and do these steps in order:
  1. `requireUser()`.
  2. `schema.parse(input)`: never trust the argument's type.
  3. Write, scoped by the user; several writes go in one `db.transaction`.
  4. `refresh()`, or `updateTag()` for cached reads.

  Named `<verb><Thing>Action`.

- **Expected failures** throw `new AppError("user-safe message")`; `runAction` shows its message and
  hides every other error. Never wrap `redirect()` / `notFound()` in your own try/catch without
  `unstable_rethrow` (`runAction` already does this).
- Features may import each other's `queries`, `actions`, `schemas` and `components`. `components/`,
  `lib/` and `db/` never import a feature **(lint)**.
- UI code (`app/`, `components/`, `features/*/components`) never imports `@/db`, `@/env` or
  `@/lib/auth` **(lint)**. Client components can't import `queries.ts` (`server-only` fails the build).

## Rendering

`cacheComponents` is on: every route prerenders a static shell and request data streams into it.

- **`page.tsx` is synchronous and never awaits.** It owns `<main>` and the layout, and wraps every
  section that reads data in `<Suspense fallback={<NameFallback />}>`. Reading request data outside
  a boundary fails the build.
- **A section** is an async Server Component that calls queries. Its fallback is exported next to it
  as `<Name>Fallback`. `params` / `searchParams` are passed down as promises and awaited inside.
- **A page-wide lookup** that can `notFound()` (a slug → a record every section needs) becomes one
  async `content.tsx` next to `page.tsx`, which renders the sections inside their own boundaries.
- **Layouts** are synchronous and read no data; a per-request piece (user menu, guard) is its own
  section inside `<Suspense>`.
- Independent awaits run in `Promise.all`, never one after another.
- **Client components never fetch.** Data arrives as props, or as an un-awaited promise unwrapped
  with `use()`. They write only through actions. The one exception is sign-in / sign-up through
  `authClient`, so better-auth's rate limits apply.
- **Caching:** reads are dynamic by default. Add `"use cache"` + `cacheTag` only to public or
  expensive reads, and invalidate them with `updateTag` in the actions that change them. User data
  in a cached function: resolve the user outside, pass the id into an unexported cached function,
  never read cookies inside it (`node_modules/next/dist/docs/app/guides/authentication-with-cache-components.md`).
- Unconditional redirects go in `next.config.ts` → `redirects()`.

## Data

- `db/schema/<area>.ts` holds tables and enums, all re-exported from `db/schema/index.ts`. Tables are
  exported as `<name>Table` (`notesTable`), enums as `<name>Enum`, built from an `as const` array.
- Ids are `uuid().defaultRandom()` (better-auth's tables use its own text ids). Timestamps use
  `withTimezone: true`. Money is an integer in minor units (cents).
- Use Drizzle's query builder; never build SQL strings by hand.

## Forms and UI

- Forms use react-hook-form with `zodResolver(<the schema the action parses>)`, `Controller` and
  shadcn's `Field` components, submit inside `useTransition`, and show `result.error` with
  `toast.error` (`create-note-form.tsx`).
- shadcn/ui first: add components with `pnpm dlx shadcn@latest add <name>`; build a custom one only
  when shadcn has none. `components/ui/` stays as generated: extend by wrapping, not editing.
- Style with the semantic tokens from `globals.css` (`bg-background`, `text-muted-foreground`),
  never raw colors. Merge classes with `cn()`. Icons from `lucide-react`, images with `next/image`.
- Every interactive element has visible text or an `aria-label`, a visible focus ring, and works
  from the keyboard.
- Asked for UI or design work only: build it against typed mock data in a `_mock.ts` sibling first,
  and wire real data afterwards.

# Code style

Rules marked **(lint)** fail `pnpm lint`; the rest are for review.

- Files and folders are `kebab-case`, plus Next's `(group)`, `[param]`, `_private` forms **(lint)**.
- `camelCase` values and functions, `PascalCase` components and types, `SCREAMING_SNAKE` module-level
  constants **(lint)**. Acronyms are words: `userId`, `imageUrl`, `SendOtpInput`.
- Functions start with a verb; booleans with `is` / `has` / `can` / `should`; handlers defined in a
  component are `handle<Event>`, callback props `on<Event>`; refs end in `Ref`.
- Object shapes are `interface`; unions and derived types are `type` **(lint)**. Props are a named
  `interface <Component>Props` above the component.
- Type-only imports are separate `import type` statements **(lint)**. Imports use the `@/` alias;
  relative imports only inside `src/app` **(lint)**. Import order: packages, `@/`, relative **(lint)**.
- One component per file: `export default function <Name>`, named after the file. The only other
  export is its `<Name>Fallback`. Private sub-parts stay unexported in the same file. Past ~250
  lines, or when it mixes server and client parts, it becomes `<name>/index.tsx` plus siblings.
- `.ts` modules use named exports only **(lint)**. An export nothing imports is deleted.
- Comments explain why, not what. Code that reads clearly gets none.
