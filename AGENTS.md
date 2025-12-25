# AGENTS.md

## Commands

- `pnpm dev` - Start development server
- `pnpm build` - Build for production
- `pnpm lint` - Run ESLint
- `pnpm start` - Start production server
- `npx prettier --write .` - Format code with Prettier
- No test framework configured yet

## Code Style Guidelines

### Imports & Formatting

- Use absolute imports with `@/` prefix for src directory
- Import React components: `import * as React from "react"`
- Group imports: external libraries first, then internal modules
- Use `cn()` utility for conditional class names (clsx + tailwind-merge)
- Prettier config: single quotes, trailing commas, 2-space tabs

### TypeScript & Types

- Strict TypeScript enabled, jsx: "react-jsx"
- Use `Readonly<>` for props when appropriate
- Prefer `React.ComponentProps<"button">` for extending native element props
- Use `VariantProps<>` from class-variance-authority for component variants
- Type imports with `type` keyword when only using types

### Component Patterns

- Use Radix UI primitives for accessible components
- Follow shadcn/ui component structure with cva for variants
- Use data attributes (`data-slot`, `data-variant`) for styling hooks
- Components should be PascalCase, files kebab-case
- Support `asChild` prop for composition when using Radix primitives

### Authentication & Security

- Use Supabase for authentication with server and client clients
- Implement middleware-based route protection
- Handle auth state with React context
- Server components use `@/lib/supabase/server`, client uses `@/lib/supabase/client`

### Naming Conventions

- Components: PascalCase (Button, Card, etc.)
- Files: kebab-case (button.tsx, app-sidebar.tsx)
- Variables: camelCase
- CSS variables: kebab-case with -- prefix
- Utility functions: descriptive names in `@/lib/utils`

### Error Handling

- Use Supabase AuthError type for authentication errors
- Follow Next.js conventions for error boundaries
- Validate inputs with utility functions in `@/lib/utils`
