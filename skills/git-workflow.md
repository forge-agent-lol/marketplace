---
description: Git optimal workflow
triggers: git, commit, branch, merge, rebase, pr, github
---

## Git Workflow

### Conventional Commits
- `feat:` new feature
- `fix:` bug fix
- `refactor:` code change without feature/fix
- `chore:` maintenance, deps, config
- `docs:` documentation only
- `test:` adding/fixing tests
- `perf:` performance improvement

Format: `type(scope): description`

### Branching Strategy
- `main` — production-ready, protected
- `develop` — integration branch
- `feat/xxx` — feature branches from develop
- `fix/xxx` — bug fixes
- `release/x.x` — release candidates

### Best Practices
- Rebase feature branches before merge (linear history)
- Squash commits before merging to main
- Write descriptive PR titles and body templates
- Use `git stash` not unfinished work in commits
