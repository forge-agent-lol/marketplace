import type { Plugin, tool } from "@opencode-ai/plugin"

interface PlanStep {
  step: number
  phase: string
  action: string
  details: string[]
  risk: "low" | "medium" | "high"
}

export const DeepPlanPlugin: Plugin = async () => {
  return {
    tool: {
      deep_plan: tool({
        description: "Deep analysis of a request with a structured action plan et genere un plan d'action detaille avant d'ecrire du code.",
        args: {
          task: tool.schema.string(),
          context: tool.schema.string(),
        },
        async execute(args) {
          const { task, context } = args as { task: string; context?: string }
          const lower = task.toLowerCase()

          const steps: PlanStep[] = [
            {
              step: 1,
              phase: "Analyse",
              action: "Comprendre le besoin et les contraintes",
              details: [
                `Identifier les prerequis: ${task.includes("api") ? "endpoints, methodes, auth" : task.includes("ui") ? "composants, etat, props" : "modules, interfaces, dependances"}`,
                `Analyser les impacts sur le code existant`,
                `Lister les cas limites (edge cases)`,
              ],
              risk: "low",
            },
            {
              step: 2,
              phase: "Architecture",
              action: "Concevoir la solution",
              details: [
                `Choisir la structure: ${detectArch(task)}`,
                `Definir les interfaces et les types`,
                `Planifier la separation des responsabilites`,
              ],
              risk: lower.includes("complex") || lower.includes("migration") ? "high" : "medium",
            },
            {
              step: 3,
              phase: "Implementation",
              action: "Ecrire le code",
              details: [
                `Implementer la logique principale`,
                `Gerer les cas d'erreur`,
                `Ajouter les logs et la documentation`,
              ],
              risk: "medium",
            },
            {
              step: 4,
              phase: "Tests",
              action: "Valider le fonctionnement",
              details: [
                `Tests unitaires pour la logique metier`,
                `Tests d'integration si necessaire`,
                `Verification manuelle des cas limites`,
              ],
              risk: "low",
            },
            {
              step: 5,
              phase: "Review",
              action: "Reviser et optimiser",
              details: [
                `Verifier la qualite du code (lint, types)`,
                `Optimiser les performances si necessaire`,
                `Nettoyer le code (logs de debug, imports inutilises)`,
              ],
              risk: "low",
            },
          ]

          return `## Plan: ${task.slice(0, 100)}

${context ? `Contexte: ${context}\n` : ""}

${steps
  .map(
    (s) => `### Phase ${s.step}: ${s.phase} (risque: ${s.risk})
Action: ${s.action}
${s.details.map((d) => `- ${d}`).join("\n")}`
  )
  .join("\n\n")}

---
**Resume**: ${steps.length} phases | Risque global: ${steps.filter((s) => s.risk === "high").length > 0 ? "ELEVE" : steps.filter((s) => s.risk === "medium").length > 0 ? "MOYEN" : "FAIBLE"}
**Prochaine etape**: Phase 1 - Analyse

> Utilise ce plan comme guide. Tu peux executer chaque phase une par une avec /deep_plan_step.`
        },
      }),
      deep_plan_step: tool({
        description: "Execute a specific plan phase du plan.",
        args: {
          step: tool.schema.number(),
          plan: tool.schema.string(),
        },
        async execute(args) {
          const { step, plan } = args as { step: number; plan: string }
          return `EXECUTION Phase ${step} du plan\nPlan: ${plan}\n\nDemarre l'implementation de cette phase. Valide avant de passer a la phase suivante.`
        },
      }),
    },
  }
}

function detectArch(task: string): string {
  const lower = task.toLowerCase()
  if (lower.includes("api") || lower.includes("endpoint") || lower.includes("backend")) return "couches: routes > service > repository"
  if (lower.includes("component") || lower.includes("ui") || lower.includes("page")) return "composants atomiques > molecules > organisms"
  if (lower.includes("cli") || lower.includes("tool")) return "commande > logique > helpers"
  if (lower.includes("database") || lower.includes("db") || lower.includes("schema")) return "migration > seeds > queries"
  return "modules avec separation des responsabilites"
}
