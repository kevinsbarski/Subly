# Subly — Coding Standards

## Core Principles

1. **Readability over optimization** — Clear, readable code is the default. Optimize only when there's a measurable need.
2. **Modularity** — Every file has one clear responsibility. Extract when a file does too much.
3. **Design patterns** — Use established patterns (composition, observer, strategy, factory) where they reduce complexity, not for their own sake.
4. **Consistency** — Follow the same conventions everywhere. No "quick hacks" or one-off styles.

## File Rules

- **Max 150 lines per file** — If a file approaches 150 lines, split it. No exceptions.
- **One component per file** — A React component file exports exactly one component.
- **One hook per file** — Custom hooks live in their own file.
- **One service per file** — API/service functions are grouped by domain, not dumped into one file.
- **Name files for what they export** — `WordCard.tsx`, `useQuiz.ts`, `enrichWord.ts`.

## TypeScript

- Strict mode enabled.
- Explicit types for function parameters and return values.
- Use `interface` for object shapes, `type` for unions/intersections.
- No `any` — use `unknown` and narrow.
- Prefer `const` over `let`. Never `var`.

## React Native / Expo

- Functional components only. No class components.
- Use `StyleSheet.create` for static styles. Inline only for dynamic values.
- Separate static and dynamic styles — combine with array syntax `style={[styles.base, dynamicStyle]}`.
- Co-locate styles at the bottom of the component file, or extract to `ComponentName.styles.ts` if the component is large.
- Use `expo-image` (not `<Image>`) — always with a wrapper View for borderRadius.

## Project Structure

```
src/
  components/     # Reusable UI components (buttons, cards, badges)
  screens/        # Screen-level components (one per route)
  hooks/          # Custom React hooks
  services/       # API calls, business logic (enrichWord, db operations)
  db/             # Database schema, migrations, queries
  constants/      # Design tokens, config, enums
  types/          # Shared TypeScript types/interfaces
  utils/          # Pure utility functions
```

## Naming Conventions

- **Components:** PascalCase — `WordCard.tsx`, `QuizScreen.tsx`
- **Hooks:** camelCase with `use` prefix — `useQuiz.ts`, `useWords.ts`
- **Services:** camelCase — `enrichWord.ts`, `phraseService.ts`
- **Constants:** camelCase file, UPPER_SNAKE for values — `colors.ts` → `export const SURFACE_BLUR = ...`
- **Types:** PascalCase — `Word`, `QuizSession`, `Screenshot`

## Design Tokens (Nebula Theme)

All colors, spacing, radii, and shadows come from `src/constants/design.ts`. Never hardcode values in components.

```ts
// Example usage
import { colors, spacing, radii } from '@/constants/design';
```

## Borders & Shadows (Non-Negotiable)

These rules come from our React Native border research. Break them and things break on Android.

1. **`renderToHardwareTextureAndroid`** on every rounded container.
2. **Never `borderRadius` directly on `expo-image`** — always use a wrapper View.
3. **Never `borderRadius: '50%'`** — use `SIZE / 2` numeric value.
4. **Integer `borderRadius` values only** — non-integers cause visual artifacts.
5. **`boxShadow` for all shadows** — New Architecture (SDK 52+), no Platform.select needed.
6. **Always `overflow: 'hidden'`** on rounded containers.

## Error Handling

- Network calls: try/catch with user-facing toast. Retry once on timeout.
- Database calls: try/catch, log error, return safe fallback.
- No silent failures — every catch block either shows feedback or logs.

## Imports

- Use path aliases (`@/components/...`) — no deep relative paths like `../../../`.
- Group imports: React → third-party → project (with blank lines between groups).
- No barrel files (`index.ts` re-exports) — import directly from the source file.

## Comments

- Don't comment obvious code.
- Do comment: why (not what), workarounds, non-obvious business logic.
- Use `// TODO:` for known future work. Never leave stale TODOs.

## Git

- Commit messages: imperative mood, under 72 chars — `Add word definition card`, `Fix Android border clipping`.
- One logical change per commit.
