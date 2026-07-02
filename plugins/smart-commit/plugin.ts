import type { Plugin, tool } from "@opencode-ai/plugin"
import { exec } from "child_process"
import { promisify } from "util"

const execAsync = promisify(exec)

export const SmartCommitterPlugin: Plugin = async () => {
  return {
    tool: {
      commit_generate: tool({
        description: "Generate a conventional commit message based on the current git diff.",
        args: {
          scope: tool.schema.string(),
          type: tool.schema.string(),
        },
        async execute(args) {
          const { scope, type } = args as { scope?: string; type?: string }
          let diff = ""
          let staged = ""

          try {
            const { stdout } = await execAsync("git diff --cached --stat", { cwd: process.cwd(), timeout: 5000 })
            staged = stdout
          } catch { }

          try {
            const { stdout } = await execAsync("git diff --stat", { cwd: process.cwd(), timeout: 5000 })
            diff = stdout
          } catch { }

          if (!staged && !diff) return "No changes detected."

          const filesChanged = (staged || diff).split("\n").filter(Boolean)
          const fileCount = filesChanged.length
          const types = ["feat", "fix", "refactor", "chore", "docs", "style", "perf", "test", "ci"]
          const detectedType = type || detectType(diff + staged, types)

          const scopeStr = scope ? `(${scope})` : ""
          const summary = generateSummary(filesChanged)

          return `## Commit Message Suggere\n\n\`\`\`\n${detectedType}${scopeStr}: ${summary}

- ${filesChanged.slice(0, 5).join("\n- ")}

---\n\nAvailable types: ${types.join(", ")}\nTo use: \`git commit -m "${detectedType}${scopeStr}: ${summary}"\``
        },
      }),
    },
  }
}

function detectType(diff: string, types: string[]): string {
  const lower = diff.toLowerCase()
  if (lower.includes("fix") || lower.includes("bug") || lower.includes("error") || lower.includes("issue")) return "fix"
  if (lower.includes("refactor") || lower.includes("rename") || lower.includes("restructure")) return "refactor"
  if (lower.includes("doc") || lower.includes("readme") || lower.includes("comment")) return "docs"
  if (lower.includes("test") || lower.includes("spec") || lower.includes("\.test\.")) return "test"
  if (lower.includes("style") || lower.includes("css") || lower.includes("format")) return "style"
  if (lower.includes("perf") || lower.includes("perform") || lower.includes("optimize")) return "perf"
  if (lower.includes("dep") || lower.includes("package") || lower.includes("config") || lower.includes("ci")) return "chore"
  return "feat"
}

function generateSummary(files: string[]): string {
  if (files.length === 1) {
    const f = files[0].trim().replace(/\|.*$/, "").trim()
    const name = f.split("/").pop() || f
    return `update ${name}`
  }
  return `update ${files.length} files (${files[0].trim().split("/").pop()}, ...)`
}
