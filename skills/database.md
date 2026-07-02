---
description: Database design principles
triggers: database, sql, nosql, schema, migration, postgres, prisma, drizzle
---

## Database Design

### Schema Design
- Normalize until it hurts, denormalize until it works
- Use UUIDs for distributed systems, auto-increment for monoliths
- Index foreign keys and frequent query columns
- Created_at / updated_at on every table

### SQL Patterns
- Parameterized queries always (no string interpolation)
- `EXPLAIN ANALYZE` before optimizing
- Batch inserts with `INSERT INTO ... VALUES (...), (...), (...)`
- Use CTEs for complex queries instead of subqueries

### Migrations
- One migration = one atomic change
- Rollback always tested before deploy
- Never edit existing migrations — create new ones

### ORMs (Prisma, Drizzle, TypeORM)
- Use transactions for multi-step operations
- Eager loading vs lazy loading — be explicit
- Raw queries when ORM doesn't support the optimization
