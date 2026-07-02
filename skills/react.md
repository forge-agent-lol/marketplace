---
description: Modern React patterns
triggers: react, component, hook, jsx, frontend, ui
---

## React Patterns

### Hooks
- Use `useState` for local UI state, `useReducer` for complex state
- `useEffect` with proper cleanup and dependency array
- Custom hooks for reusable logic: `useAuth`, `useFetch`, `useLocalStorage`
- Avoid `useEffect` for derived state — compute it directly

### Composition
- Prefer composition over inheritance
- `children` prop for flexible layouts
- Render props or hooks for shared behavior

### Performance
- `React.memo` for pure components
- `useMemo`/`useCallback` only when profiling shows a bottleneck
- Code-split with `React.lazy` + `Suspense`

### State Management
- Server state → React Query / SWR / TanStack Query
- Client state → Context + useReducer for global, local state for per-component
