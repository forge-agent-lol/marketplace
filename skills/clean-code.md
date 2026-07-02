---
description: Clean code principles, naming conventions, and maintainability patterns
triggers: clean-code, refactor, naming, maintainability, readability, solid
---

## Clean Code

### Naming
- Variables: nouns (`user`, `products`, `errorMessage`)
- Functions: verbs (`getUser`, `validateInput`, `formatDate`)
- Booleans: predicates (`isActive`, `hasPermission`, `shouldRetry`)
- Classes: nouns, PascalCase (`UserService`, `PaymentGateway`)
- Avoid: abbreviations, single-letter names (except loop counters), redundant prefixes

### Functions
- One level of abstraction per function
- 3 parameters max — use an object for more
- No side effects: same input → same output
- Extract conditionals into named functions: `if (user.isEligible())` not `if (user.age > 18 && user.country === 'US')`

### Comments
- Explain WHY, not WHAT. The code already says what it does.
- Delete commented-out code — git history exists for a reason
- Use TODO with a ticket reference: `// TODO: AUTH-123 — add rate limiting`

### Error Handling
- Use custom error classes instead of generic `Error` or string messages
- Never swallow errors silently — if you catch, either handle or rethrow
- Fail fast at boundaries (API, file I/O, external calls)

### Testing & Refactoring
- Refactor in small steps: change → test → commit
- The boy scout rule: leave the code cleaner than you found it
- Keep tests at the same abstraction level as the code they test
