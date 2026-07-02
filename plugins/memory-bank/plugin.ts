import type { Plugin, tool } from "@opencode-ai/plugin"
import * as fs from "fs/promises"
import * as path from "path"

interface MemoryEntry {
  id: string
  timestamp: number
  category: "decision" | "context" | "preference" | "architecture" | "reminder"
  content: string
  tags: string[]
  relatedFiles: string[]
}

interface MemoryBank {
  version: number
  lastUpdated: number
  entries: MemoryEntry[]
}

const MEMORY_FILE = ".opencode/memory-bank.json"
let memory: MemoryBank = { version: 1, lastUpdated: Date.now(), entries: [] }

async function loadMemory() {
  try {
    const data = await fs.readFile(MEMORY_FILE, "utf-8")
    memory = JSON.parse(data)
  } catch {
    memory = { version: 1, lastUpdated: Date.now(), entries: [] }
  }
}

async function saveMemory() {
  memory.lastUpdated = Date.now()
  await fs.mkdir(path.dirname(MEMORY_FILE), { recursive: true })
  await fs.writeFile(MEMORY_FILE, JSON.stringify(memory, null, 2))
}

function searchInMemory(query: string, tags?: string[]): MemoryEntry[] {
  const terms = query.toLowerCase().split(/\s+/)
  return memory.entries.filter((entry) => {
    const matchTerms = terms.some(
      (term) =>
        entry.content.toLowerCase().includes(term) ||
        entry.tags.some((t) => t.toLowerCase().includes(term))
    )
    const matchTags = tags ? tags.every((tag) => entry.tags.includes(tag)) : true
    return matchTerms && matchTags
  })
}

async function addMemory(
  category: MemoryEntry["category"],
  content: string,
  tags: string[] = [],
  relatedFiles: string[] = []
) {
  const entry: MemoryEntry = {
    id: `mem_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
    timestamp: Date.now(),
    category,
    content,
    tags,
    relatedFiles,
  }
  memory.entries.push(entry)
  await saveMemory()
  return entry
}

function extractDecisions(content: string): string[] {
  const decisions: string[] = []
  const patterns = [
    /decision:\s*(.+)/gi,
    /we decided (?:to|that)\s*(.+)/gi,
    /architecture:\s*(.+)/gi,
    /choix:\s*(.+)/gi,
  ]
  for (const pattern of patterns) {
    let match
    while ((match = pattern.exec(content)) !== null) {
      decisions.push(match[1].trim())
    }
  }
  return decisions
}

export const MemoryBankPlugin: Plugin = async () => {
  await loadMemory()

  return {
    "file.edited": async (input) => {
      try {
        const filePath = (input as any).filePath || ""
        const content = (input as any).content || ""
        const decisions = extractDecisions(content)
        for (const decision of decisions) {
          await addMemory("decision", decision, ["auto-extracted", path.extname(filePath).slice(1)], [filePath])
        }
      } catch (e) {
        console.error("[memory] error:", e)
      }
    },

    tool: {
      memory_add: tool({
        description: "Ajoute une entrée au Memory Bank. Categories: decision, context, preference, architecture, reminder",
        args: {
          content: tool.schema.string(),
          category: tool.schema.string(),
          tags: tool.schema.string(),
          relatedFiles: tool.schema.string(),
        },
        async execute(args) {
          const a = args as any
          const entry = await addMemory(
            (a.category as MemoryEntry["category"]) || "context",
            a.content,
            a.tags?.split(",").map((t: string) => t.trim()) || [],
            a.relatedFiles?.split(",").map((f: string) => f.trim()) || []
          )
          return `Entry $1 added.`
        },
      }),
      memory_search: tool({
        description: "Search the Memory Bank du projet.",
        args: {
          query: tool.schema.string(),
          tags: tool.schema.string(),
        },
        async execute(args) {
          const { query, tags } = args as { query: string; tags?: string }
          const tagList = tags ? tags.split(",").map((t) => t.trim()) : undefined
          const results = searchInMemory(query, tagList).slice(0, 10)
          if (results.length === 0) return "No results."
          return results
            .map((e, i) => `${i + 1}. [${e.category}] ${e.content.substring(0, 200)}${e.content.length > 200 ? "..." : ""}`)
            .join("\n")
        },
      }),
      memory_list: tool({
        description: "List the latest entries du Memory Bank.",
        args: { limit: tool.schema.number() },
        async execute(args) {
          const limit = (args as any).limit || 10
          return memory.entries
            .slice(-limit)
            .reverse()
            .map((e) => `- [${e.category}] ${e.content.substring(0, 100)}${e.content.length > 100 ? "..." : ""}`)
            .join("\n")
        },
      }),
    },
  }
}
