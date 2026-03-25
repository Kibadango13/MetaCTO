# Feature Voting System — Frontend

Next.js 14 web application for the Feature Voting System.

## Tech Stack

| Category | Technology |
|----------|-----------|
| Framework | Next.js 14 (App Router) + TypeScript |
| State | Redux Toolkit (client) + TanStack Query v5 (server) |
| UI | MUI 6 + Emotion + Tailwind CSS |
| Forms | Formik + Yup |
| Rich Text | TipTap editor |
| HTTP | Axios with JWT interceptor |
| Auth | JWT (encrypted cookies via Crypto-JS) |
| Notifications | React Toastify |
| Real-time | WebSocket (auto-reconnect) |
| Tests | Jest + React Testing Library |
| Linting | ESLint + Prettier |
| Hooks | Husky + lint-staged (pre-commit) |

## Architecture

```
Service → Hooks (TanStack Query) → Components

src/
├── app/                               # Next.js App Router
│   ├── layout.tsx                     # Root layout (Providers, fonts)
│   ├── page.tsx                       # Redirect to /features
│   ├── error.tsx                      # Global error boundary
│   ├── (public-pages)/               # Unauthenticated routes
│   │   ├── layout.tsx                 # Split layout (hero + form)
│   │   ├── loading.tsx
│   │   ├── error.tsx
│   │   └── auth/
│   │       ├── login/page.tsx
│   │       └── register/page.tsx
│   └── (admin-pages)/                # Authenticated routes
│       ├── layout.tsx                 # Top bar + auth redirect
│       ├── loading.tsx
│       ├── error.tsx                  # "Oops" page with cache clear
│       └── features/
│           ├── page.tsx               # Feature board (master-detail)
│           └── [id]/page.tsx          # Deep link fallback
│
├── components/
│   ├── Form/                          # Formik-wrapped MUI inputs
│   │   ├── FormTextField/
│   │   ├── FormSelect/
│   │   ├── FormTextArea/
│   │   ├── PasswordField/            # Strength bar + show/hide
│   │   └── RichTextEditor/           # TipTap with toolbar
│   ├── Feature/                       # Feature-specific components
│   │   ├── FeatureCard/
│   │   ├── VoteButton/               # Upvote + downvote
│   │   ├── StatusBadge/
│   │   ├── CategoryTag/
│   │   └── CommentSection/           # Nested replies
│   ├── Global/Admin/                  # Reusable UI patterns
│   │   ├── DynamicDrawer/
│   │   ├── DynamicDeleteModal/
│   │   └── PageHeader/
│   └── provider/
│       └── Providers.tsx              # Redux + QueryClient + MUI + Toast
│
├── services/                          # API layer (3 files per entity)
│   ├── PublicRestService/             # No auth required
│   │   ├── auth-service.ts            # Raw Axios calls
│   │   ├── auth-service.hooks.ts      # TanStack Query mutations
│   │   └── auth-service.types.ts      # TypeScript interfaces
│   └── SecureRestService/             # JWT required
│       ├── feature/
│       │   ├── feature-service.ts
│       │   ├── feature-service.hooks.ts
│       │   └── feature-service.types.ts
│       ├── vote/
│       │   ├── vote-service.ts
│       │   └── vote-service.hooks.ts
│       └── comment/
│           ├── comment-service.ts
│           ├── comment-service.hooks.ts
│           └── comment-service.types.ts
│
├── redux/
│   ├── store.ts                       # configureStore + typed hooks
│   └── features/
│       ├── UserSlice.ts               # Current user state
│       └── GlobalSlidingPane.ts       # Drawer state (create/edit)
│
├── pagesContent/features/             # Page-specific logic
│   ├── FeaturesLayout.tsx             # Master-detail layout
│   ├── FeatureForm.tsx                # Create/edit form with TipTap
│   └── FeatureDetailLayout.tsx        # Detail view (legacy)
│
├── hooks/
│   ├── useUserInformation.tsx         # Auth state management
│   └── useWebSocket.tsx               # Real-time notifications
│
├── theme/schemes/
│   └── MainTheme.ts                   # MUI theme config
│
├── types/
│   ├── global.types.ts                # All TypeScript interfaces
│   └── BaseResponse.ts               # Standard error parsing
│
├── util/
│   ├── ApiNextjs.utils.ts             # Axios instance + interceptors
│   ├── crypto.ts                      # AES encrypt/decrypt JWT
│   └── constants.ts                   # API URL, cookie names, categories
│
└── __tests__/                         # Test files
    ├── redux/
    │   ├── UserSlice.test.ts
    │   └── GlobalSlidingPane.test.ts
    └── util/
        ├── crypto.test.ts
        └── constants.test.ts
```

## Setup (Development)

### Prerequisites
- Node.js 20+
- Backend running at http://localhost:8000

### 1. Install dependencies
```bash
npm install --legacy-peer-deps
```

### 2. Run the dev server
```bash
npm run dev
```

### 3. Open the app
- http://localhost:3000

## Run Tests

```bash
npm test              # Run all tests
npm run test:coverage # Run with coverage report
npm run type-check    # TypeScript validation
npm run lint          # ESLint check
npm run build         # Production build
```

## Key Features

### Master-Detail Layout
- **Left panel** — scrollable idea list with tabs (Dashboard, All, Top, Latest, My Ideas)
- **Right panel** — detail view, create form, or dashboard (no page navigation)
- **Dynamic URLs** — `?idea=123` for deep linking and sharing

### Real-Time (WebSocket)
- Auto-connects to `ws://localhost:8000/ws`
- Toast notifications with "View" button when other users create/comment
- Auto-refreshes data via TanStack Query invalidation
- Debounced to prevent rapid-fire refetches

### Auth Flow
1. Register with password strength validation
2. Login → JWT tokens encrypted and stored in cookies
3. Axios interceptor auto-injects Bearer token
4. 401 → auto-refresh → retry, or redirect to login
5. Error page with "Clear & Sign In" button

### UX Highlights
- **Left border colors** — purple (your idea), green (upvoted), red (downvoted)
- **"You" chip** on your ideas
- **Can't vote on own ideas** — buttons greyed out
- **Inline stats** — likes (green), dislikes (red), comments (indigo)
- **Rich text editor** — bold, italic, lists, code blocks, links
- **File attachments** — upload with drag & drop
- **Nested comment replies** — Facebook-style threads
- **Error boundaries** — graceful error pages at every route level

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| NEXT_PUBLIC_API_URL | http://localhost:8000 | Backend API URL |
| NEXT_PUBLIC_WS_URL | ws://localhost:8000/ws | WebSocket URL |
| NEXT_PUBLIC_CRYPTO_KEY | feature-voting-secret-key | Cookie encryption key |
