import type { Plugin, tool } from "@opencode-ai/plugin"

interface RouteConfig {
  [key: string]: {
    model: string
    provider: string
    description: string
  }
}

const ROUTES: RouteConfig = {
  quick: { model: "gpt-4o-mini", provider: "openai", description: "Questions rapides, refactoring simple, boilerplate" },
  standard: { model: "gpt-4o", provider: "openai", description: "Feature developpement, bug fixes, code review" },
  deep: { model: "claude-sonnet-4-20250514", provider: "anthropic", description: "Architecture, planification, code critique" },
  critic: { model: "claude-sonnet-4-20250514", provider: "anthropic", description: "Revue de code, validation de qualite" },
}

export const MultiModelRouterPlugin: Plugin = async () => {
  return {
    tool: {
      router_prompt: tool({
        description: "Route a request to the most suitable model le plus adapte selon sa complexite. quick|standard|deep|critic",
        args: {
          task: tool.schema.string(),
          level: tool.schema.string(),
        },
        async execute(args) {
          const { task, level } = args as { task: string; level?: string }
          const route = (level && ROUTES[level]) || detectRoute(task)
          return `ROUTE:${route.provider}:${route.model}
REASON: Tache ${level || "auto-detectee"} - ${route.description}

RULES:
- Use model ${route.model} (${route.provider}) for this task
- Task: ${task}
- Adapte le niveau de detail et la complexite au modele selectionne`
        },
      }),
      router_routes: tool({
        description: "Show available routes et leurs modeles associes.",
        args: {},
        async execute() {
          return Object.entries(ROUTES)
            .map(([key, r]) => `- ${key}: ${r.model} (${r.provider}) - ${r.description}`)
            .join("\n")
        },
      }),
    },
  }
}

function detectRoute(task: string): { model: string; provider: string; description: string } {
  const lower = task.toLowerCase()
  if (lower.includes("critic") || lower.includes("review") || lower.includes("revue") || lower.includes("validation")) {
    return ROUTES.critic
  }
  if (lower.includes("architect") || lower.includes("plan") || lower.includes("design") || lower.includes("decide")) {
    return ROUTES.deep
  }
  if (
    task.length < 100 ||
    lower.includes("rename") ||
    lower.includes("fix typo") ||
    lower.includes("simple") ||
    lower.includes("quick")
  ) {
    return ROUTES.quick
  }
  return ROUTES.standard
}
