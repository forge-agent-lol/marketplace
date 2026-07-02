---
description: Security checklist for code
triggers: security, auth, password, token, jwt, login, xss, sql
---

## Security Checklist

### Authentication & Authorization
- Never store passwords in plain text (use bcrypt/argon2)
- Validate JWT tokens on every protected route
- Implement rate limiting on auth endpoints
- Use HTTP-only cookies for sensitive tokens

### Input Validation
- Sanitize all user inputs (XSS prevention)
- Use parameterized queries (SQL injection prevention)
- Validate request body with Zod/Yup schemas
- Never trust req.body, always validate

### Headers
- Set Content-Security-Policy
- Set X-Frame-Options: DENY
- Set X-Content-Type-Options: nosniff
