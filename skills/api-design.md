---
description: RESTful API design standards
triggers: api, endpoint, rest, route, backend
---

## API RESTful Design Standards

### Endpoints
- Use plural nouns: `/users`, `/projects`
- Use HTTP methods correctly: GET (read), POST (create), PUT/PATCH (update), DELETE (delete)
- Nest related resources: `/users/:id/projects`
- Version the API: `/v1/users`

### Responses
- Consistent JSON format with `{ data, error, meta }` wrapper
- Proper HTTP status codes (200, 201, 400, 404, 500)
- Pagination for lists: `{ data: [], meta: { page, limit, total } }`

### Errors
- `{ error: { code, message, details } }`
- Never expose stack traces in production
