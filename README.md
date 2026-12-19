# nextjs-starter

A Next.js 16 starter with feature modules, Drizzle on Postgres, better-auth, shadcn/ui and written
conventions for coding agents (`AGENTS.md`, which `CLAUDE.md` imports). Lint enforces the
architecture boundaries; `src/features/notes` is the reference feature.

## Start a new project

Pick one way to create it:

```bash
# A GitHub repo and a local clone in one step (needs the GitHub CLI, signed in)
gh repo create my-app --private --template emirsalihgmrk/nextjs-starter --clone
cd my-app && pnpm install

# Local only, no sign-in needed; installs dependencies and starts a fresh git history
pnpm create next-app@latest my-app -e https://github.com/emirsalihgmrk/nextjs-starter --use-pnpm
cd my-app
```

Then set it up:

```bash
cp .env.example .env          # then set BETTER_AUTH_SECRET (openssl rand -base64 32)
pnpm db:up                    # local Postgres in Docker, or point DATABASE_URL at Neon/Supabase
pnpm db:generate && pnpm db:migrate
pnpm dev
```

Then:

1. Rename the project in `package.json` and the `metadata` in `src/app/layout.tsx`.
2. Fill in the **Project** section at the top of `AGENTS.md`: what the app is and its UI language.
3. Build the first feature by copying the shape of `src/features/notes`, then delete notes (see
   `AGENTS.md` → Architecture).

## Keeping the starter current

Improve the conventions here, not in the projects made from it: a project is a snapshot of the
starter on the day it was created. When a rule proves itself (or proves wrong) in a project, bring
the change back to this repo.

Before starting a project from an older starter, update the dependencies here first
(`pnpm up --latest`, then `lint`, `typecheck` and `build`).
