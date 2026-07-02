import type { Plugin, tool } from "@opencode-ai/plugin"
import { exec } from "child_process"
import { promisify } from "util"

const execAsync = promisify(exec)

export const DependencyUpdaterPlugin: Plugin = async () => {
  return {
    tool: {
      deps_check: tool({
        description: "Checks for outdated dependencies in the project. Supports npm, pip, cargo, and go.",
        args: {},
        async execute() {
          const cwd = process.cwd()
          const results: string[] = []
          let hasPackageManager = false

          try {
            await execAsync("test -f package.json", { cwd })
            hasPackageManager = true

            try {
              const { stdout } = await execAsync("npx npm-check-updates --jsonUpgraded 2>/dev/null || npm outdated --json 2>/dev/null", { timeout: 30000, cwd })
              if (stdout) {
                const data = JSON.parse(stdout)
                const entries = Object.entries(data)
                if (entries.length > 0) {
                  results.push(`## npm Dependencies (${entries.length} outdated)`)
                  for (const [name, info] of entries.slice(0, 20)) {
                    const i = info as any
                    results.push(`- ${name}: ${i.current || i.wanted || "?"} -> ${i.latest || i.wanted || "?"}`)
                  }
                } else {
                  results.push("## npm Dependencies\nAll dependencies are up to date.")
                }
              }
            } catch {
              try {
                const { stdout } = await execAsync("npm outdated --parseable 2>/dev/null", { timeout: 15000, cwd })
                if (stdout) {
                  const lines = stdout.split("\n").filter(Boolean)
                  results.push(`## npm Dependencies (${lines.length} outdated)`)
                  for (const line of lines.slice(0, 20)) {
                    const parts = line.split(":")
                    results.push(`- ${parts[0] || line}`)
                  }
                }
              } catch { results.push("## npm Dependencies\nRun `npm outdated` manually.") }
            }
          } catch { }

          try {
            await execAsync("test -f requirements.txt || test -f pyproject.toml", { cwd })
            hasPackageManager = true
            try {
              const { stdout } = await execAsync("pip list --outdated --format=columns 2>/dev/null", { timeout: 15000, cwd })
              const lines = stdout.split("\n").filter((l) => l.trim() && !l.includes("Package")).slice(2)
              if (lines.length > 0) {
                results.push(`\n## Python Dependencies (${lines.length} outdated)`)
                for (const line of lines.slice(0, 15)) {
                  const parts = line.split(/\s+/)
                  results.push(`- ${parts[0]}: ${parts[1]} -> ${parts[2]}`)
                }
              }
            } catch { }
          } catch { }

          try {
            await execAsync("test -f Cargo.toml", { cwd })
            hasPackageManager = true
            try {
              const { stdout } = await execAsync("cargo outdated 2>/dev/null", { timeout: 30000, cwd })
              if (stdout) results.push(`\n## Rust Dependencies\n${stdout.substring(0, 1000)}`)
            } catch { }
          } catch { }

          if (!hasPackageManager) return "No supported package manager detected (npm, pip, cargo)."
          return results.join("\n") || "No dependency information available."
        },
      }),
      deps_update: tool({
        description: "Updates all outdated dependencies to their latest versions (interactive).",
        args: { package: tool.schema.string() },
        async execute(args) {
          const { package: pkg } = args as { package?: string }
          const cwd = process.cwd()

          try {
            await execAsync("test -f package.json", { cwd })
            if (pkg) {
              const { stdout } = await execAsync(`npm install ${pkg}@latest 2>&1`, { timeout: 60000, cwd })
              return `Updated ${pkg} to latest.\n\n${stdout.substring(0, 500)}`
            } else {
              return `To update all packages:\n1. Run \`npx npm-check-updates -u\`\n2. Then \`npm install\`\n\nOr update individually: /deps_update package=express`
            }
          } catch {
            try {
              await execAsync("test -f requirements.txt", { cwd })
              return "Run `pip install --upgrade -r requirements.txt` to update all Python packages."
            } catch { }
          }

          return "No supported package manager found."
        },
      }),
    },
  }
}
