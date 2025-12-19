# AGENTS.md

## Commands
- `pnpm dev` - Start development server
- `pnpm build` - Build for production  
- `pnpm lint` - Run ESLint
- `pnpm start` - Start production server

## Code Style Guidelines

### Imports & Formatting
- Use absolute imports with `@/` prefix for src directory
- Import React components: `import * as React from "react"`
- Group imports: external libraries first, then internal modules
- Use `cn()` utility for conditional class names (clsx + tailwind-merge)

### TypeScript & Types
- Strict TypeScript enabled
- Use `Readonly<>` for props when appropriate
- Prefer `React.ComponentProps<"button">` for extending native element props
- Use `VariantProps<>` from class-variance-authority for component variants

### Component Patterns
- Use Radix UI primitives for accessible components
- Follow shadcn/ui component structure with cva for variants
- Use data attributes (`data-slot`, `data-variant`) for styling hooks
- Components should be PascalCase, files kebab-case

### Naming Conventions
- Components: PascalCase (Button, Card, etc.)
- Files: kebab-case (button.tsx, app-sidebar.tsx)
- Variables: camelCase
- CSS variables: kebab-case with -- prefix

### Error Handling
- No specific patterns found - follow Next.js conventions