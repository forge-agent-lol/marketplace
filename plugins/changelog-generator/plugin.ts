import type { Plugin, tool } from "@opencode-ai/plugin"
import { exec } from "child_process"
import { promisify } from "util"

const execAsync = promisify(exec)

export const ChangelogGeneratorPlugin: Plugin = async () => {
  return {
    tool: {
      changelog_generate: tool({
        description: "Generates a changelog from git log since the last tag or a given number of commits.",
        args: {
          from: tool.schema.string(),
          count: tool.schema.number(),
          format: tool.schema.string(),
        },
        async execute(args) {
          const { from, count = 30, format } = args as { from?: string; count?: number; format?: string }
          let log = ""

          try {
            if (from) {
              const r = await execAsync(`git log ${from}...HEAD --oneline --decorate --no-merges`, { timeout: 5000, cwd: process.cwd() })
              log = r.stdout
            } else {
              const tag = (await execAsync("git describe --tags --abbrev=0 2>/dev/null || echo ''", { timeout: 3000, cwd: process.cwd() })).stdout.trim()
              if (tag) {
                const r = await execAsync(`git log ${tag}...HEAD --oneline --decorate --no-merges`, { timeout: 5000, cwd: process.cwd() })
                log = r.stdout
              } else {
                const r = await execAsync(`git log --oneline --decorate --no-merges -${count}`, { timeout: 5000, cwd: process.cwd() })
                log = r.stdout
              }
            }
          } catch {
            try {
              const r = await execAsync(`git log --oneline -${count}`, { timeout: 5000, cwd: process.cwd() })
              log = r.stdout
            } catch { return "No git history available." }
          }

          const commits = log.split("\n").filter(Boolean)
          if (commits.length === 0) return "No commits found."

          const categories: { [key: string]: string[] } = { feat: [], fix: [], refactor: [], chore: [], docs: [], test: [], perf: [], other: [] }

          for (const c of commits) {
            const msg = c.replace(/^[\w]+\s+/, "").trim()
            const type = msg.match(/^(feat|fix|refactor|chore|docs|test|perf)/)?.[1] || "other"
            categories[type]?.push(msg) ?? categories.other.push(msg)
          }

          const labels: { [key: string]: string } = {
            feat: "New Features",
            fix: "Bug Fixes",
            refactor: "Refactoring",
            chore: "Maintenance",
            docs: "Documentation",
            test: "Tests",
            perf: "Performance",
            other: "Other",
          }

          const tag = (await execAsync("git describe --tags --abbrev=0 2>/dev/null || echo 'unreleased'", { timeout: 2000, cwd: process.cwd() })).stdout.trim()

          const lines: string[] = [`# Changelog\n\n## ${tag}\n`]
          for (const [key, items] of Object.entries(categories)) {
            if (items.length > 0) {
              lines.push(`### ${labels[key]}\n${items.map((i) => `- ${i}`).join("\n")}`)
            }
          }

          return lines.join("\n\n")
        },
      }),
    },
  }
}
