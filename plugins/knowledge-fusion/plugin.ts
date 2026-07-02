import type { Plugin, tool } from "@opencode-ai/plugin"
import { exec } from "child_process"
import { promisify } from "util"

const execAsync = promisify(exec)

export const KnowledgeFusionPlugin: Plugin = async () => {
  return {
    tool: {
      knowledge_fetch: tool({
        description: "Fetch context from GitHub, Issues, docs, env, config et changelogs pour enrichir le travail.",
        args: {
          query: tool.schema.string(),
        },
        async execute(args) {
          const { query } = args as { query: string }
          const lower = query.toLowerCase()
          const parts: string[] = []

          if (lower.includes("github") || lower.includes("issue") || lower.includes("repo")) {
            try {
              const remote = (await execAsync("git remote get-url origin 2>nul", { cwd: process.cwd(), timeout: 3000 })).stdout.trim()
              const match = remote.match(/github\.com[:\/]([\w-]+\/[\w-]+?)(?:\.git)?$/)
              if (match) {
                parts.push(`## GitHub: ${match[1]}
- Issues: https://github.com/${match[1]}/issues
- PRs: https://github.com/${match[1]}/pulls
- Actions: https://github.com/${match[1]}/actions`)
              }
            } catch { }
          }

          if (lower.includes("readme") || lower.includes("doc")) {
            try {
              const readme = (await execAsync("type README.md 2>nul", { cwd: process.cwd(), timeout: 3000 })).stdout?.substring(0, 1500)
              if (readme) parts.push(`## README\n${readme.replace(/\r\n/g, "\n").substring(0, 1500)}`)
            } catch { }
          }

          if (lower.includes("changelog") || lower.includes("version")) {
            for (const f of ["CHANGELOG.md", "changelog.md", "RELEASE.md"]) {
              try {
                const log = (await execAsync(`type ${f} 2>nul`, { cwd: process.cwd(), timeout: 3000 })).stdout?.substring(0, 800)
                if (log) { parts.push(`## ${f}\n${log}`); break }
              } catch { }
            }
          }

          if (lower.includes("config") || lower.includes(".env")) {
            for (const f of [".env.example", "tsconfig.json", "opencode.json", ".prettierrc", "biome.json"]) {
              try {
                const cfg = (await execAsync(`type ${f} 2>nul`, { cwd: process.cwd(), timeout: 2000 })).stdout?.substring(0, 500)
                if (cfg) { parts.push(`## ${f}\n${cfg}`); break }
              } catch { }
            }
          }

          if (parts.length === 0) return "Aucun contexte trouve. Essaie avec: 'github', 'readme', 'changelog', 'config'."

          return parts.join("\n\n---\n\n")
        },
      }),
    },
  }
}
