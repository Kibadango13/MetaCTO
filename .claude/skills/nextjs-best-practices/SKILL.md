---
name: nextjs-best-practices
description: Next.js 14 App Router best practices, patterns, and conventions. Use when creating or modifying any Next.js component, page, layout, or API route. Covers server/client components, data fetching, routing, performance, and MUI integration.
user-invocable: true
---

# Next.js 14 App Router Best Practices

## Server vs Client Components
- **Default to Server Components** — only add `"use client"` when you need interactivity (useState, useEffect, event handlers, browser APIs)
- **Push `"use client"` as far down the tree as possible** — wrap only the interactive leaf, not the whole page
- **Never import server-only code in client components** (env vars, DB calls, fs)
- **Layouts are server components by default** — if a layout needs interactivity, extract the interactive part into a separate client component

## Data Fetching
- **Server Components**: use `async/await` directly in the component (no useEffect)
- **Client Components**: use TanStack Query hooks from the service layer — never fetch in useEffect directly
- **Avoid waterfalls**: fetch data in parallel with `Promise.all` where possible
- **Revalidation**: use `revalidatePath()` or `revalidateTag()` for on-demand ISR

## Routing (App Router)
- **Route Groups** `(group-name)` for layout separation without affecting URL
- **Use `page.tsx` for routes, `layout.tsx` for shared UI, `loading.tsx` for suspense, `error.tsx` for error boundaries**
- **Dynamic routes**: `[id]/page.tsx` — use `useParams()` in client components
- **Never use `use()` with params in Next.js 14** — params are a plain object, not a Promise

## Component Patterns
- **Page files should be thin** — delegate to `pagesContent/` components for logic
- **Form components**: Formik + Yup for validation, MUI for UI
- **Service pattern**: `service.ts` (Axios calls) → `service.hooks.ts` (TanStack Query) → `service.types.ts` (TypeScript interfaces)

## Performance
- **Use `next/image`** for all images (lazy loading, optimization)
- **Use `next/font`** for fonts (no layout shift)
- **Minimize client-side JavaScript** — prefer server components
- **Code split** with `dynamic()` for heavy components

## MUI + Next.js Integration
- **Use `AppRouterCacheProvider`** from `@mui/material-nextjs/v14-appRouter` to prevent SSR style flashing
- **Disable Tailwind preflight** (`corePlugins: { preflight: false }`) to avoid conflicts with MUI
- **Set `important: "#__next"`** in Tailwind config for specificity control
- **Theme all MUI components** via `createTheme({ components: { ... } })` — not inline styles
- **CssBaseline** in Providers for consistent baseline

## TypeScript
- **Strict mode always** — `"strict": true` in tsconfig
- **Never use `any`** — use `unknown` and narrow with type guards
- **Export interfaces from `types/` directory**, import everywhere

## Security
- **Never expose API keys or secrets in client components**
- **Validate all user input** on both client AND server
- **Use HTTPS** for all API calls
- **Sanitize HTML** if rendering user content with `dangerouslySetInnerHTML`
