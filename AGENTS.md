<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Rules

- please don't return so many text when result task is just a single line code

## Technology Stack

- Framework: Next.js (App Router)
- Language: TypeScript
- Styling: Vanilla CSS & Tailwind CSS
- Component Library: Shadcn with Radix UI
- Database & Backend: Supabase PostgreSQL (Auth + Row Level Security)
- Package Manager: pnpm
- Testing: Vitest

## Architecture

### Architecture Pattern

- Use feature-based and layered architecture.
- Each feature should be self-contained as much as reasonably possible.
- Keep UI, application logic, and data access separated.

## Project Structure

### Feature-Based Structure

Features must be organized by domain/feature:

`features/
└── [feature-name]/
    ├── actions/
    ├── services/
    ├── components/
    ├── schemas/
    ├── types/
    └── tests/
   `

#### Server Actions

Naming convention for server actions:

- Use camelCase without an `Action` suffix

#### Services

Naming convention for services:

- Use camelCase without an `Action` suffix

services/
├── get[Feature]Services.ts
├── create[Feature]Services.ts
├── update[Feature]Services.ts
└── delete[Feature]Services.ts

### Layer Responsibilities

#### Components

- Responsible only for UI rendering and user interaction.
- Must not contain direct Supabase queries.
- Must not access the database directly.

#### Server Actions

Server Actions act as the controller layer.

Responsibilities:

- Receive input.
- Validate input.
- Authenticate the request.
- Authorize the request.
- Call the appropriate service.
- Return the result.

Keep Server Actions concise and to the point.
Do not put database queries or business/data-access logic directly in Server Actions.

#### Services

Services handle data access and feature-specific operations.

Responsibilities:

- Execute Supabase/database queries.
- Encapsulate data-access operations.
- Handle data-related operations required by the feature.

Services must not contain UI/presentation logic.

### Data Flow

Component
↓
Server Action / Controller
↓
Service
↓
Supabase / Database

### Authentication

- Use Supabase Auth for authentication.
- Never expose the Supabase service-role key to the client.

### Authorization

- Application-level authorization is the primary authorization mechanism for server-side operations.
- Never rely on client-side authorization alone.

## UI & Responsive Design

- Use a mobile-first approach for all UI development.
- Design layouts for small screens first, then progressively enhance for larger screens.
- Ensure all features are usable on mobile devices.
- Use responsive breakpoints consistently across the application.
- Avoid desktop-only interactions or layouts.

### Testing

- Unit tests use Vitest.
- Business logic should be tested independently from Next.js components.
- Each feature should cover both successful and failure paths.
  - Folder testing contoh features/auth/**tests**/
  - Folder
    - unit : terkait logic , menggunakan vitest tanpa komponen nextjs (Mock)
  - Alur testing dari bad -> good path dari setiap fitur
