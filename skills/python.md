---
description: Python best practices
triggers: python, django, flask, fastapi, pip, pytest
---

## Python Best Practices

### Structure
- Use `src/` layout for packages
- Type hints everywhere (`def add(a: int, b: int) -> int:`)
- Use `dataclasses` for data containers
- Prefer `pathlib` over `os.path`

### Testing
- `pytest` with fixtures
- `pytest-cov` for coverage
- Mock external services with `pytest-mock`

### Tooling
- `ruff` for linting and formatting (replaces flake8 + isort + black)
- `mypy` for static type checking
- `uv` for fast package management (replaces pip)

### Code Quality
- Single Responsibility Principle
- Functions < 30 lines
- Use `Enum` for constants, not magic strings
