---
description: Debugging techniques, tools, and systematic problem-solving approaches
triggers: debug, debugging, error, bug, log, breakpoint, trace, diagnose
---

## Debugging

### Systematic Process
1. **Reproduce**: Can you make it happen every time? If intermittent, find the pattern.
2. **Isolate**: Binary search — comment out half the code, see if error persists. Repeat.
3. **Read**: The error message tells you the file, line, and often the exact problem.
4. **Check assumptions**: "This variable should never be null" — check it anyway.
5. **Fix**: Apply the minimal change. One fix at a time.

### Tools & Techniques
- `console.log` is fine — but use `console.table`, `console.group`, `console.time` for complex data
- Browser DevTools: Network tab (failed requests), Sources (breakpoints), Performance (slowdowns)
- Node: `--inspect` flag + Chrome DevTools for debugging
- `debugger` statement triggers breakpoint when devtools are open
- Use `try/catch` with structured error logging, not just `console.error`

### Common Pitfalls
- **Undefined/null**: Optional chaining `?.` and nullish coalescing `??`
- **Race conditions**: Async operations completing in unexpected order. Use `Promise.all` or explicit sequencing.
- **Mutation**: An object changed somewhere unexpectedly. Use `Object.freeze()` to detect.
- **Off-by-one**: Array `length` vs last index (`length - 1`). Loop conditions with `<` vs `<=`.
- **Caching**: Stale data being served. Check if cache needs invalidation or TTL.

### Network & API Debugging
- Check the actual request/response in Network tab
- Look at status codes: 4xx = client error, 5xx = server error
- Check request headers (auth, content-type) and body format
- Use `curl` or Postman/Insomnia to test endpoints independently
