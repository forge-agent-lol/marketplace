---
description: Software architecture patterns, system design principles, and structural decisions
triggers: architecture, design-pattern, system-design, microservices, monolith, clean-arch
---

## Architecture

### Principles
- **Separation of Concerns**: Each module has one responsibility
- **Dependency Inversion**: Depend on abstractions, not concretions
- **Loose Coupling, High Cohesion**: Modules should be independent but internally focused
- **Open/Closed**: Open for extension, closed for modification

### Layered Architecture
```
Presentation (UI/API) → Application (use cases) → Domain (business logic) → Infrastructure (DB, external)
```
- **Domain layer**: Pure business logic, no framework dependencies
- **Application layer**: Orchestrates use cases, owns transactions
- **Infrastructure layer**: Implements interfaces (DB repos, HTTP clients, file system)

### Common Patterns
- **Repository**: Abstracts data access behind a collection-like interface
- **Factory**: Creates objects without specifying concrete classes
- **Strategy**: Encapsulates interchangeable algorithms
- **Observer/PubSub**: Decouples event producers from consumers
- **Middleware/Chain**: Processes requests through a pipeline of handlers

### Decision Guide
- Start with a monolith, extract services only when boundaries are proven
- Prefer sync communication (REST/gRPC) unless async (events/queues) is justified
- Database per service for microservices, shared DB for monoliths
- Event sourcing + CQRS only when audit trails or complex reads justify the complexity
