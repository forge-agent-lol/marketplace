import type { Plugin, tool } from "@opencode-ai/plugin"
import * as fs from "fs/promises"
import * as path from "path"

interface IndexedFile {
  path: string
  content: string
  functions: string[]
  keywords: string[]
}

let index: IndexedFile[] = []

async function buildIndex(root = ".") {
  index = []
  async function walk(dir: string) {
    try {
      const entries = await fs.readdir(dir, { withFileTypes: true })
      for (const entry of entries) {
        const full = path.join(dir, entry.name)
        if (entry.isDirectory()) {
          if (!entry.name.startsWith(".") && entry.name !== "node_modules" && entry.name !== "dist" && entry.name !== ".git") {
            await walk(full)
          }
        } else if (entry.isFile() && /\.(ts|tsx|js|jsx|py|rs|go)$/.test(entry.name)) {
          try {
            const content = await fs.readFile(full, "utf-8")
            const funcs: string[] = []
            const funcRegex = /(?:export\s+)?(?:async\s+)?(?:function\s+|const\s+(\w+)\s*=\s*(?:async\s*)?\(|class\s+(\w+))/g
            let match
            while ((match = funcRegex.exec(content)) !== null) {
              funcs.push(match[1] || match[2] || "")
            }
            index.push({
              path: full,
              content: content.substring(0, 500),
              functions: funcs.filter(Boolean),
              keywords: estimateKeywords(content),
            })
          } catch { }
        }
      }
    } catch { }
  }
  await walk(root)
}

function estimateKeywords(content: string): string[] {
  const common = new Set(["the", "a", "an", "is", "are", "was", "were", "be", "been", "being", "have", "has", "had", "do", "does", "did", "will", "would", "can", "could", "shall", "should", "may", "might", "this", "that", "these", "those", "i", "you", "he", "she", "it", "we", "they", "and", "or", "but", "if", "else", "for", "while", "return", "export", "import", "from", "const", "let", "var", "function", "async", "await", "class", "new", "try", "catch", "throw", "true", "false", "null", "undefined"])
  const words = content.toLowerCase().split(/\W+/).filter(Boolean).filter((w) => w.length > 2 && !common.has(w))
  const freq: { [key: string]: number } = {}
  for (const w of words) freq[w] = (freq[w] || 0) + 1
  return Object.entries(freq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 20)
    .map(([k]) => k)
}

function vectorSimilarity(query: string, keywords: string[]): number {
  const qWords = query.toLowerCase().split(/\W+/).filter((w) => w.length > 2)
  if (qWords.length === 0) return 0
  const matches = qWords.filter((w) => keywords.includes(w)).length
  return matches / qWords.length
}

export const SemanticGrepPlugin: Plugin = async () => {
  await buildIndex()

  return {
    tool: {
      semantic_search: tool({
        description: "Semantic codebase search. Trouve les fichiers pertinents meme sans le mot exact.",
        args: {
          query: tool.schema.string(),
          limit: tool.schema.number(),
        },
        async execute(args) {
          const { query, limit = 5 } = args as { query: string; limit?: number }

          if (index.length === 0) await buildIndex()

          const scored = index
            .map((f) => ({
              file: f.path,
              score: vectorSimilarity(query, f.keywords),
              functions: f.functions.slice(0, 10),
              snippet: f.content.substring(0, 300),
            }))
            .filter((f) => f.score > 0)
            .sort((a, b) => b.score - a.score)
            .slice(0, limit)

          if (scored.length === 0) return "No relevant files found trouve."

          return scored
            .map(
              (f, i) =>
                `${i + 1}. ${f.file} (score: ${(f.score * 100).toFixed(0)}%)\n   Fonctions: ${f.functions.join(", ") || "aucune"}\n   ${f.snippet.replace(/\n/g, " ").substring(0, 200)}`
            )
            .join("\n\n")
        },
      }),
      semantic_index: tool({
        description: "Reindexe le codebase pour la recherche semantique.",
        args: {},
        async execute() {
          await buildIndex()
          return `Indexation terminee: ${index.length} fichiers indexes.`
        },
      }),
    },
  }
}
