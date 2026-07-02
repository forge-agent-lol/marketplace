import type { Plugin, tool } from "@opencode-ai/plugin"

function extractFunctions(code: string): { name: string; params: string[]; body: string }[] {
  const funcs: { name: string; params: string[]; body: string }[] = []
  const patterns = [
    /(?:export\s+)?(?:async\s+)?function\s+(\w+)\s*\(([^)]*)\)\s*{/g,
    /(?:export\s+)?(?:const|let|var)\s+(\w+)\s*=\s*(?:async\s*)?\(([^)]*)\)\s*(?::\s*\w+)?\s*=>\s*{/g,
    /(?:export\s+)?(?:const|let|var)\s+(\w+)\s*=\s*(?:async\s*)?function\s*\(([^)]*)\)\s*{/g,
  ]
  for (const pattern of patterns) {
    let m
    while ((m = pattern.exec(code)) !== null) {
      funcs.push({ name: m[1], params: m[2].split(",").map((p) => p.trim()), body: "" })
    }
  }
  return funcs
}

function generateDocBlock(name: string, params: string[], code: string): string {
  const lines: string[] = ["/**"]
  const guess = guessPurpose(name, code)
  lines.push(` * ${guess}`)
  for (const p of params) {
    const pName = p.split(":")[0]?.trim().split("=")[0]?.trim() || p
    lines.push(` * @param {unknown} ${pName} - Description of ${pName}`)
  }
  if (code.includes("return") || code.includes("=>")) lines.push(" * @returns {unknown} - Description of return value")
  lines.push(" */")
  return lines.join("\n")
}

function guessPurpose(name: string, code: string): string {
  const lower = name.replace(/_/g, " ").replace(/([A-Z])/g, " $1").toLowerCase().trim()
  if (code.includes("fetch") || code.includes("axios") || code.includes("request")) return `${lower} - make an HTTP request`
  if (code.includes("find") || code.includes("search") || code.includes("filter")) return `${lower} - search/filter data`
  if (code.includes("save") || code.includes("create") || code.includes("insert")) return `${lower} - create a new record`
  if (code.includes("delete") || code.includes("remove") || code.includes("destroy")) return `${lower} - remove a record`
  if (code.includes("update") || code.includes("edit") || code.includes("modify")) return `${lower} - update an existing record`
  if (code.includes("validate") || code.includes("check") || code.includes("verify")) return `${lower} - validate input data`
  if (code.includes("format") || code.includes("parse") || code.includes("transform")) return `${lower} - transform data format`
  return `${lower} - description of what this function does`
}

export const CodeDocumenterPlugin: Plugin = async () => {
  return {
    tool: {
      doc_generate: tool({
        description: "Analyzes code and generates JSDoc/TSDoc documentation blocks for all functions.",
        args: { code: tool.schema.string() },
        async execute(args) {
          const { code } = args as { code: string }
          const funcs = extractFunctions(code)
          if (funcs.length === 0) return "No functions found in the provided code."
          return funcs.map((f) => `${generateDocBlock(f.name, f.params, code)}\n`).join("\n")
        },
      }),
      doc_explain: tool({
        description: "Generates a plain English explanation of what a function does based on its code.",
        args: { code: tool.schema.string(), functionName: tool.schema.string() },
        async execute(args) {
          const { code, functionName } = args as { code: string; functionName?: string }
          const funcs = extractFunctions(code)
          const target = functionName ? funcs.filter((f) => f.name.includes(functionName)) : funcs
          if (target.length === 0) return "No matching functions found."
          return target
            .map((f) => {
              const guess = guessPurpose(f.name, code)
              return `## \`${f.name}(${f.params.join(", ")})\`\n${guess}\n\n**Parameters:** ${f.params.length > 0 ? f.params.join(", ") : "none"}`
            })
            .join("\n\n")
        },
      }),
    },
  }
}
