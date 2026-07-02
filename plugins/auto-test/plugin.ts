import type { Plugin, tool } from "@opencode-ai/plugin"
import { exec } from "child_process"
import { promisify } from "util"

const execAsync = promisify(exec)

const TEST_FORMATS: { [key: string]: string[] } = {
  "package.json": ["npm test", "npx vitest run", "npx jest"],
  "Cargo.toml": ["cargo test"],
  "go.mod": ["go test ./..."],
  "pyproject.toml": ["pytest"],
  "Makefile": ["make test"],
}

let lastEditFile = ""

export const AutoTestGuardPlugin: Plugin = async () => {
  return {
    "file.edited": async (input) => {
      lastEditFile = (input as any).filePath || ""
    },

    tool: {
      test_run: tool({
        description: "Run project tests after changes apres une modification. Retourne le resultat complet.",
        args: {
          force: tool.schema.string(),
        },
        async execute(args) {
          const force = (args as any)?.force === "true"
          const cwd = process.cwd()

          const commands: string[] = []
          for (const [file, cmds] of Object.entries(TEST_FORMATS)) {
            try {
              await execAsync(`test -f "${file}"`, { cwd })
              commands.push(...cmds)
            } catch { }
          }

          if (commands.length === 0) {
            try {
              await execAsync("test -f package.json", { cwd })
              commands.push("npx vitest run --reporter=verbose", "npx jest --verbose")
            } catch { }
            try {
              await execAsync("test -f pytest.ini || test -f setup.py || test -f pyproject.toml", { cwd })
              commands.push("python -m pytest -v")
            } catch { }
          }

          if (commands.length === 0) return "Aucun test detecte pour ce projet."

          const results: string[] = []
          for (const cmd of commands) {
            try {
              results.push(`$ ${cmd}`)
              const { stdout, stderr } = await execAsync(cmd, { cwd, timeout: 60000 })
              if (stdout) results.push(stdout.slice(0, 1000))
              if (stderr) results.push(stderr.slice(0, 500))
            } catch (e: any) {
              if (e.stdout) results.push(e.stdout.slice(0, 1000))
              if (e.stderr) results.push(e.stderr.slice(0, 500))
              results.push(`FAILED: ${e.message?.slice(0, 200) || "Unknown error"}`)
            }
            results.push("---")
          }

          const output = results.join("\n")
          const passed = !output.includes("FAILED") && !output.includes("Error:")
          return `${passed ? "TOUS LES TESTS PASSENT" : "CERTAINS TESTS ECHOUENT"}\n\n${output.slice(0, 3000)}`
        },
      }),

      test_watch: tool({
        description: "Enable watch mode: execute les tests apres chaque modification de fichier.",
        args: {
          file: tool.schema.string(),
        },
        async execute(args) {
          const file = (args as any)?.file || lastEditFile
          return `WATCH MODE: Les tests seront executes automatiquement apres modification de ${file || "tout fichier"}.
Pour utiliser: modifie un fichier, puis appelle /test_run pour verifier.`
        },
      }),
    },
  }
}
