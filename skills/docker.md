---
description: Optimized Docker patterns
triggers: docker, container, dockerfile, compose, docker-compose, image
---

## Docker Patterns

### Dockerfile
- Use multi-stage builds to reduce image size
- Order layers by frequency of change (deps first, code last)
- Use `.dockerignore` to exclude node_modules, .git, etc.
- Prefer `COPY --chown` over `RUN chown`

### Security
- Don't run as root: `USER appuser`
- Use distroless or alpine base images
- Scan images with `docker scout` or `trivy`
- Never hardcode secrets in images

### Docker Compose
- Define healthchecks for every service
- Use named volumes for persistent data
- Set resource limits: `deploy.resources.limits`
- Use profiles for dev/test/prod overrides

### Optimization
- `RUN apt-get update && apt-get install -y --no-install-recommends`
- Combine RUN commands to reduce layers
- Use `--from=` in multi-stage to copy build artifacts
