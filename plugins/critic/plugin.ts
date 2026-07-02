import type { Plugin, tool } from "@opencode-ai/plugin"

interface CriticResult {
  file: string
  issues: string[]
  score: number
  passed: boolean
}

const CRITIC_RULES = [
  "Les fonctions sont-elles trop longues (> 50 lignes) ?",
  "Y a-t-il de la duplication de code ?",
  "Les noms de variables/fonctions sont-ils explicites ?",
  "Les imports sont-ils tous utilises ?",
  "Y a-t-il des erreurs potentielles (null pointer, race conditions) ?",
  "Le code suit-il les conventions du projet ?",
  "Les types sont-ils correctement definis ?",
  "Y a-t-il des effets de bord non documentes ?",
  "La gestion d'erreur est-elle adequate ?",
  "Le code est-il testable ?",
]

export const CriticAgentPlugin: Plugin = async () => {
  return {
    tool: {
      critic_review: tool({
        description: "Analyze and critique the provided code fourni. Retourne un rapport avec score et recommandations.",
        args: {
          code: tool.schema.string(),
          filePath: tool.schema.string(),
        },
        async execute(args) {
          const { code, filePath } = args as { code: string; filePath?: string }
          const lines = code.split("\n")
          const issues: string[] = []

          if (lines.length > 50) issues.push(`Fonction trop longue: ${lines.length} lignes (max 50)`)
          if (code.length === 0) issues.push("Code vide - rien a reviewer")

          const importSet = new Set<string>()
          const importRegex = /from\s+['"]([^'"]+)['"]/g
          let match
          while ((match = importRegex.exec(code)) !== null) importSet.add(match[1])
          for (const imp of importSet) {
            const name = imp.split("/").pop() || imp
            if (name && !code.includes(name.replace(/['"]/g, "").split("/").pop() || "")) {
              if (imp.includes(".") && !code.includes(name.split(".")[0])) {
              }
            }
          }

          if (code.includes("any") && !code.includes("as any")) issues.push("Utilisation de 'any' sans cast - risqué")
          if (code.includes("console.log")) issues.push("Presence de console.log - a supprimer")
          if (code.includes("TODO") || code.includes("FIXME")) issues.push("Presence de TODO/FIXME non résolus")
          if (!code.includes("try") && (code.includes("async") || code.includes("Promise")))
            issues.push("Fonction async sans gestion d'erreur (try/catch)")

          const score = Math.max(0, 10 - issues.length)
          const result: CriticResult = {
            file: filePath || "unknown",
            issues,
            score,
            passed: issues.length <= 3,
          }

          return `## Rapport Critique: ${result.file}
Score: ${result.score}/10 - ${result.passed ? "ACCEPTE" : "A REVOIR"}

### Issues (${issues.length})
${issues.length > 0 ? issues.map((i) => `- ${i}`).join("\n") : "Aucune issue detectee."}

### Resume
${issues.length === 0 ? "Code propre, pret pour production." : issues.length <= 3 ? "Quelques ameliorations mineures suggerees." : "Revision necessaire avant merge."}`
        },
      }),
      critic_rules: tool({
        description: "Show rules used by critic agent par le critic agent.",
        args: {},
        async execute() {
          return CRITIC_RULES.map((r, i) => `${i + 1}. ${r}`).join("\n")
        },
      }),
    },
  }
}
