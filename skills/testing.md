---
description: Testing strategies, patterns, and best practices for all layers of the stack
triggers: test, unit, integration, e2e, jest, vitest, pytest, cypress, playwright
---

## Testing

### Test Pyramid
- **Unit tests** (70%): Test individual functions and components in isolation
- **Integration tests** (20%): Test how modules work together
- **E2E tests** (10%): Test critical user flows from the user's perspective

### Unit Testing
- Test behavior, not implementation. Don't test private methods directly
- One assertion per test where possible
- Use descriptive test names: `"returns the sum when both inputs are positive"`
- Mock external services, not internal modules
- Structure: Arrange → Act → Assert

### Frontend Testing
- Use Testing Library over Enzyme (tests how users interact, not implementation)
- Prefer `getByRole` over `getByTestId`
- Use `user-event` over `fireEvent` (simulates real browser events)
- Test accessibility: `jest-axe` or `@axe-core/playwright`

### Backend Testing
- Use transactions and rollbacks for database tests
- Test API contracts (status codes, response shapes, error formats)
- Use factories or fixtures for test data, not real data

### E2E
- Cover critical paths: login, signup, payment, core feature flow
- Use data attributes (`data-testid`) for selectors, not CSS classes
- Run in CI with `--headed` only on failure screenshots
