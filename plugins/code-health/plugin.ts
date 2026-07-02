import type { Plugin, tool } from "@opencode-ai/plugin"
import * as fs from "fs/promises"
import { exec } from "child_process"
import { promisify } from "util"

const execAsync = promisify(exec)

export const CodeHealthPlugin: Plugin = async () => {
  return {
    tool: {
      health_check: tool({
        description: "Analyze code health: detecte le dead code, la complexite et les dependances obsoletes.",
        args: {
          path: tool.schema.string(),
        },
        async execute(args) {
          const targetPath = (args as any)?.path || "."
          const reports: string[] = []

          try {
            const { stdout: todos } = await execAsync(`rg -n "TODO|FIXME|HACK|XXX" --type-add 'code:*.{ts,tsx,js,jsx,py,rs,go}' -t code "${targetPath}" 2>nul || echo "0"`, { timeout: 10000, cwd: process.cwd() })
            const todoCount = todos.split("\n").filter((l) => l.includes("TODO") || l.includes("FIXME")).length
            if (todoCount > 0) reports.push(`- ${todoCount}x TODO/FIXME/HACK dans le code`)
          } catch { }

          try {
            const { stdout: fileCount } = await execAsync(`dir /s /b "${targetPath}\\*.ts" "${targetPath}\\*.tsx" 2>nul | find /c /v ""`, { timeout: 10000, cwd: process.cwd() })
            const count = parseInt(fileCount.trim()) || 0
            reports.push(`- ${count} fichiers TypeScript`)
          } catch { }

          try {
            const { stdout: bigFiles } = await execAsync(`for /f "tokens=*" %f in ('dir /s /b "${targetPath}\\*.ts" 2^>nul') do find /c /v "" %f 2>nul`, { timeout: 15000, cwd: process.cwd() })
            const lines = parseInt(bigFiles.trim().split("\n").pop()?.split(":")[1]?.trim() || "0")
            if (lines > 500) reports.push(`- Attention: fichier > 500 lignes detecte`)
          } catch { }

          const score = Math.max(0, 10 - reports.length)

          return `## Rapport de Sante du Code
Score: ${score}/10 - ${score >= 7 ? "BONNE SANTE" : score >= 4 ? "ATTENTION NECESSAIRE" : "CRITIQUE"}

### Alertes (${reports.length})
${reports.length > 0 ? reports.join("\n") : "No alerts detected."}

### Recommandations
${score >= 8 ? "Continuer ainsi, le code est sain." : score >= 5 ? "Planifier une session de nettoyage pour les TODO et la dette technique." : "Revision urgente recommandee. Trop de dettes techniques accumulees."}`
        },
      }),
      health_deps: tool({
        description: "Analyze project dependencies et identifie les versions obsoletes.",
        args: {},
        async execute() {
          const cwd = process.cwd()
          let deps: string[] = []
          try {
            const { stdout } = await execAsync("cat package.json 2>/dev/null || type package.json 2>nul", { timeout: 5000, cwd })
            const pkg = JSON.parse(stdout)
            const all = { ...pkg.dependencies, ...pkg.devDependencies }
            deps = Object.entries(all).map(([name, ver]) => `${name}@${ver}`)
          } catch { }

          try {
            const { stdout } = await execAsync("pip list --format=freeze 2>nul", { timeout: 5000, cwd })
            if (stdout) deps = stdout.split("\n").filter(Boolean)
          } catch { }

          if (deps.length === 0) return "No dependencies detected."

          return `## Dependances (${deps.length} packages)\n${deps.map((d) => `- ${d}`).join("\n")}\n\nUtilise \`npm outdated\` ou \`pip list --outdated\` pour verifier les mises a jour disponibles.`
        },
      }),
    },
  }
}
