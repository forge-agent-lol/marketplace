import type { Plugin, tool } from "@opencode-ai/plugin"
import { exec } from "child_process"
import { promisify } from "util"

const execAsync = promisify(exec)

let formatConfig: string[] = ["npx prettier --write", "npx eslint --fix", "npx biome check --apply"]

export const AutoLintFormatPlugin: Plugin = async () => {
  return {
    tool: {
      format: tool({
        description: "Format and lint the specified file specifie automatiquement.",
        args: {
          file: tool.schema.string(),
          tool: tool.schema.string(),
        },
        async execute(args) {
          const { file, tool: chosen } = args as { file: string; tool?: string }
          const commands = chosen ? [chosen] : formatConfig
          const results: string[] = []

          for (const cmd of commands) {
            try {
              const { stdout, stderr } = await execAsync(`${cmd} "${file}"`, { cwd: process.cwd(), timeout: 15000 })
              if (stdout) results.push(`[${cmd}] ${stdout.slice(0, 200)}`)
              if (stderr) results.push(`[${cmd}] ${stderr.slice(0, 200)}`)
            } catch (e: any) {
              results.push(`[${cmd}] SKIP: ${e.message?.slice(0, 100) || "not available"}`)
            }
          }

          return results.length > 0
            ? `Formatage termine:\n${results.join("\n")}`
            : "Aucun outil de formatage disponible (installer prettier/eslint/biome)"
        },
      }),
      format_config: tool({
        description: "Configure formatting tools automatique.",
        args: {
          tools: tool.schema.string(),
        },
        async execute(args) {
          const { tools } = args as { tools: string }
          formatConfig = tools.split(",").map((t) => t.trim())
          return `Outils configures: ${formatConfig.join(", ")}`
        },
      }),
    },
  }
}
