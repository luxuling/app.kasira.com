# AGENTS.md

## Commands

- `pnpm dev` - Start development server
- `pnpm build` - Build for production
- `pnpm lint` - Run ESLint (uses next.config.ts with core-web-vitals and typescript configs)
- `pnpm start` - Start production server
- `npx prettier --write .` - Format code with Prettier (tailwind plugin included)
- No test framework configured yet

## Code Style Guidelines

### Project Architecture

- **Next.js 16.1.0** with App Router and React 19.2.3
- **TypeScript** with strict mode enabled, target ES2017, jsx: "react-jsx"
- **Supabase** for authentication and database (supabase/migrations/ for schema changes)
- **shadcn/ui** components built on Radix UI primitives
- **Tailwind CSS v4** with CSS variables and tw-animate-css for animations
- **pnpm** as package manager with workspace configuration

### Imports & Formatting

- Use absolute imports with `@/` prefix for src directory (configured in tsconfig.json paths)
- Import React components: `import * as React from "react"`
- Group imports: external libraries first, then internal modules
- Use `cn()` utility for conditional class names (clsx + tailwind-merge)
- Prettier config: single quotes, trailing commas (es5), 2-space tabs, semi-colons
- ESLint config: Next.js core-web-vitals + typescript + prettier rules

### TypeScript & Types

- Strict TypeScript enabled, noEmit, isolatedModules
- Use `Readonly<>` for props when appropriate
- Prefer `React.ComponentProps<"button">` for extending native element props
- Use `VariantProps<>` from class-variance-authority for component variants
- Type imports with `type` keyword when only using types
- File extensions: `.tsx` for React components, `.ts` for utilities

### Component Patterns

- Use Radix UI primitives for accessible components (@radix-ui/react-\*)
- Follow shadcn/ui component structure with cva for variants
- Use data attributes (`data-slot`, `data-variant`) for styling hooks
- Components should be PascalCase, files kebab-case
- Support `asChild` prop for composition when using Radix primitives
- Support `isLoading` prop for buttons with Loader2 spinner
- Use `'use client'` directive for client components
- Server components use default export functions
- **Page Pattern**: Thin server components that only import and render views (`@/sections/module-name/views/*-view.tsx`)

### Authentication & Security

- Use Supabase for authentication with server and client clients
- Implement middleware-based route protection (middleware.ts) - checks auth, redirects unauthenticated users to `/auth/login`, redirects authenticated users away from login
- Handle auth state with React context (src/contexts/auth-context.tsx)
- Server components use `@/lib/supabase/server`, client uses `@/lib/supabase/client`
- Use Supabase AuthError type for authentication errors

### File Organization

```
src/
├── app/                 # Next.js App Router pages
├── components/          # Reusable UI components
│   ├── auth/           # Authentication components
│   ├── server-select/  # Server-side select components
│   └── ui/             # shadcn/ui components
├── contexts/           # React contexts
├── hooks/              # Custom React hooks
├── lib/                # Utilities and actions
├── sections/           # Feature-specific components
└── types/              # TypeScript type definitions
```

### Naming Conventions

- Components: PascalCase (Button, Card, ProductFormView)
- Files: kebab-case (button.tsx, app-sidebar.tsx)
- Variables: camelCase (formData, isLoading)
- CSS variables: kebab-case with -- prefix (--primary, --background)
- UI view that will imported in page: `@/sections/module-name/views/*-view.tsx`
- Utility functions: descriptive names in `@/lib/utils`
- Actions: descriptive names in `@/lib/*-actions.ts`
- Types: descriptive names in `@/types/*.ts`

### Data Patterns

- Forms use controlled components with validation states
- API calls organized in `*-actions.ts` files in lib/ using object pattern (e.g., `productActions.fetchProducts()`)
- Types defined in `@/types/` directory
- UI views: `@/sections/module-name/views/*-view.tsx`
- Routes: `@/lib/routes.ts`
- **Financial Data**: Use `inputToDecimal()` for user input, `decimalToInput()` for API to form, `decimalInputToNumber()` for form to API
- Loading states with boolean flags and loading components
- Error handling with try-catch and toast notifications
- Currency formatting defaults to IDR locale (id-ID)

### Error Handling

- Use Supabase AuthError type for authentication errors
- Follow Next.js conventions for error boundaries
- Validate inputs with utility functions in `@/lib/utils`
- Use toast notifications (sonner) for user feedback
- Console.error for debugging, but avoid logging sensitive data

### Styling Guidelines

- Use Tailwind CSS classes with shadcn/ui design system
- CSS variables for theming (stone baseColor)
- Responsive design with mobile-first approach
- Use semantic HTML5 elements
- Dark mode support with next-themes
- Icon library: lucide-react
- Animations via tw-animate-css plugin

### Utilities Available

- `cn()` - Class name merging utility
- `formatCurrency(amount, locale?, currency?)` - Defaults to id-ID/IDR
- `formatDate()`, `formatDateTime()` - Date formatting utilities
- `validateEmail()` - Email validation
- `generateSlug()` - Slug generation
- `truncateText()` - Text truncation
- `inputToDecimal(input)` - Format user input to decimal string
- `decimalToInput(input)` - Format number from API to decimal string for input
- `decimalInputToNumber(input)` - Format decimal string from input to number
- SKU generation and validation utilities

### Component Libraries Used

- **@radix-ui/react-\*** - Headless UI primitives
- **lucide-react** - Icon library
- **sonner** - Toast notifications
- **@react-pdf/renderer** - PDF generation
- **dayjs** - Date manipulation
- **es-toolkit** - Utility functions
- **tw-animate-css** - Tailwind animations

### Printer Configuration

- **Printer API:** Local server running on configurable URL
- **Default URL:** `http://localhost:3000`
- **Environment Variable:** `NEXT_PUBLIC_PRINTER_API_URL`
- **API Endpoints:**
  - `GET /api/printer/status` - Check connection status
    - Response: `{ success: true, connected: boolean, availableDevices: number, devices: [...] }`
  - `POST /api/printer/connect` - Connect to printer
    - Response: `{ success: true, message: string }`
  - `POST /api/printer/receipt` - Print receipt (JSON format)
    - Request: `{ storeName, saleId, date, items[{name,quantity,price}], subtotal, tax, taxRate, total, cashReceived, change }`
    - Response: `{ success: true, message: string }`
  - `POST /api/printer/disconnect` - Disconnect from printer
    - Response: `{ success: true, message: string }`
- **Receipt Format:** Matches printer API expectations (see handleAutoPrint in receipt-modal.tsx)
- **Store Name:** Hardcoded as "RESIMUKA RECEIPT"
- **Item Price:** Uses subtotal (quantity × unit price)
- **Date:** Sends ISO date string, API formats it with `toLocaleString()`
- **Printer Width:** 32 characters (58mm thermal printer)

### Development Workflow

1. Use `pnpm dev` for development
2. Run `pnpm lint` before commits
3. Use `npx prettier --write .` for formatting
4. Test builds with `pnpm build`
5. Follow existing component patterns when creating new ones
