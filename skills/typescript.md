---
description: TypeScript best practices
triggers: typescript, ts, type, interface, generic
---

## TypeScript Best Practices

### Types
- Prefer `interface` for public API shapes, `type` for unions/utility types
- Use `strict` mode in tsconfig
- Avoid `any` - use `unknown` and type guards instead
- Use `as const` for literal types

### Generics
- Name generics meaningfully: `TItem`, `TResponse` not just `T`
- Constrain generics: `<T extends HasId>`

### Patterns
- Use discriminated unions for state management
- Prefer `Readonly<T>` and `Partial<T>` over manual optional fields
- Use `satisfies` operator for type validation
