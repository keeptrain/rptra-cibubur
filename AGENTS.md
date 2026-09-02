<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Rules

- please don't return so many text when result task is just a single line code
- always pnpm package manager


## Execution Rules

- When query using supabase make sure put it as services.ts on features/(feature-name)/actions/services.ts
- that function for each service define cookies from outside so it will be called from Server Action

## Structure

- src/app
  - /features spesific for segmented feature ex. landing, login
