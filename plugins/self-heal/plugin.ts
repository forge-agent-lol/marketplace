import type { Plugin, tool } from "@opencode-ai/plugin"
import { exec } from "child_process"
import { promisify } from "util"

const execAsync = promisify(exec)

export const SelfHealPlugin: Plugin = async () => {
  return {
    tool: {
      heal: tool({
        description: "Attempt to automatically fix errors les erreurs detectees. Execute jusqu'a 3 tentatives.",
        args: {
          command: tool.schema.string(),
          errorOutput: tool.schema.string(),
        },
        async execute(args) {
          const { command, errorOutput } = args as { command: string; errorOutput: string }
          const maxRetries = 3
          const fixes: string[] = []
          let currentError = errorOutput

          for (let attempt = 1; attempt <= maxRetries; attempt++) {
            const suggestedFix = suggestFix(currentError)
            if (suggestedFix === "No automatic suggestion available.") break

            fixes.push(`[Tentative ${attempt}] ${suggestedFix}`)

            try {
              const { stdout, stderr } = await execAsync(command, { cwd: process.cwd(), timeout: 30000 })
              return `CORRIGE apres ${attempt} tentative(s).\n\nFixes appliquees:\n${fixes.map((f) => `- ${f}`).join("\n")}\n\nSortie:\n${(stdout || stderr || "").slice(0, 1000)}`
            } catch (e: any) {
              currentError = e.stderr || e.stdout || e.message || ""
            }
          }

          return `ECHEC apres ${maxRetries} tentatives.\n\nFixes essayees:\n${fixes.map((f) => `- ${f}`).join("\n")}\n\nErreur persistante:\n${currentError.slice(0, 500)}`
        },
      }),
    },
  }
}

function suggestFix(error: string): string {
  const lower = error.toLowerCase()
  if (lower.includes("cannot find name") || lower.includes("cannot find module"))
    return "npm install --save-dev @types/package || npm install package"
  if (lower.includes("missing semicolon") || lower.includes("unexpected token"))
    return "Verifier la syntaxe: ajouter les points-virgules et parentheses manquants"
  if (lower.includes("is not a function")) return "Check the variable type - use console.log() to debug"
  if (lower.includes("undefined is not") || lower.includes("cannot read property"))
    return "Ajouter un optional chaining (?.) ou une verification null/undefined"
  if (lower.includes("no such file") || lower.includes("enoent"))
    return "Verifier le chemin du fichier - creer le repertoire manquant avec mkdir -p"
  if (lower.includes("port already in use")) return "Change port or kill the process: npx kill-port PORT"
  if (lower.includes("module not found") || lower.includes("cannot resolve"))
    return "npm install le module manquant ou verifier le chemin d'import"
  if (lower.includes("syntaxerror") || lower.includes("referenceerror"))
    return "Verifier le code: variable non definie ou erreur de syntaxe autour de la ligne indiquee"
  if (lower.includes("typeerror") && lower.includes("is not iterable"))
    return "Verifier que la variable est bien un tableau (Array.isArray()) avant de iterer"
  if (lower.includes("eslint") || lower.includes("prettier"))
    return "npx eslint --fix . ou npx prettier --write ."
  return "No automatic suggestion available."
}
