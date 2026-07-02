import type { Plugin, tool } from "@opencode-ai/plugin"
import * as fs from "fs/promises"
import * as path from "path"

interface RegistryItem {
  name: string
  version: string
  title: string
  description: string
  category: string
  author: string
  tags: string[]
  download_url: string
  install_path: string
  skills?: string[]
}

interface Registry {
  version: number
  name: string
  description: string
  categories: { [key: string]: string }
  plugins: RegistryItem[]
  skills: RegistryItem[]
}

const CONFIG_FILE = ".opencode/marketplace-config.json"
let repoUrl = "forge-agent-lol/marketplace"
let registry: Registry | null = null

async function loadConfig() {
  try {
    const data = await fs.readFile(CONFIG_FILE, "utf-8")
    const cfg = JSON.parse(data)
    if (cfg.repoUrl) repoUrl = cfg.repoUrl
  } catch { }
}

async function saveConfig() {
  await fs.mkdir(path.dirname(CONFIG_FILE), { recursive: true })
  await fs.writeFile(CONFIG_FILE, JSON.stringify({ repoUrl }, null, 2))
}

function rawUrl(repo: string, file: string): string {
  const parts = repo.replace("https://github.com/", "").replace(".git", "").split("/")
  return `https://raw.githubusercontent.com/${parts[0]}/${parts[1]}/main/${file}`
}

async function fetchRegistry(): Promise<Registry> {
  const cached = registry
  if (cached) return cached

  const url = rawUrl(repoUrl, "registry.json")
  const res = await fetch(url, {
    headers: { "User-Agent": "OpenAgentsControl/1.0" },
    signal: AbortSignal.timeout(10000),
  })

  if (!res.ok) throw new Error(`Registry inaccessible: HTTP ${res.status}`)
  registry = await res.json()
  return registry!
}

function searchItems(items: RegistryItem[], query: string, category?: string): RegistryItem[] {
  const lower = query.toLowerCase()
  return items.filter((item) => {
    if (category && item.category !== category) return false
    return (
      item.name.toLowerCase().includes(lower) ||
      item.title.toLowerCase().includes(lower) ||
      item.description.toLowerCase().includes(lower) ||
      item.tags.some((t) => t.toLowerCase().includes(lower))
    )
  })
}

async function downloadFile(url: string, dest: string): Promise<void> {
  console.log(`[marketplace] Downloading ${url}`)
  const res = await fetch(url, {
    headers: { "User-Agent": "OpenAgentsControl/1.0" },
    signal: AbortSignal.timeout(30000),
  })
  if (!res.ok) throw new Error(`Download failed: HTTP ${res.status}`)
  const content = await res.text()
  await fs.mkdir(path.dirname(dest), { recursive: true })
  await fs.writeFile(dest, content, "utf-8")
  console.log(`[marketplace] Installed to ${dest}`)
}

export const MarketplacePlugin: Plugin = async ({ client }) => {
  await loadConfig()

  return {
    "session.created": async () => {
      try {
        const reg = await fetchRegistry()
        console.log(`[marketplace] ${reg.plugins.length} plugins, ${reg.skills.length} skills available`)
      } catch (e) {
        console.log(`[marketplace] Offline. Repo: ${repoUrl}`)
      }
    },

    tool: {
      market_repo: tool({
        description: "Configure or display the marketplace GitHub repo. Ex: forge-agent-lol/marketplace",
        args: { repo: tool.schema.string() },
        async execute(args) {
          const { repo } = args as { repo?: string }
          if (repo) {
            repoUrl = repo
            registry = null
            await saveConfig()
            return `Repo set: ${repoUrl}`
          }
          return `Current repo: ${repoUrl}`
        },
      }),

      market_list: tool({
        description: "List all plugins and skills available in the marketplace.",
        args: {
          category: tool.schema.string(),
          type: tool.schema.string(),
        },
        async execute(args) {
          const { category, type } = args as { category?: string; type?: string }
          try {
            const reg = await fetchRegistry()

            if (type === "skill") {
              const items = category ? reg.skills.filter((s) => s.category === category) : reg.skills
              const cats = [...new Set(items.map((s) => s.category))]
              return `## Skills (${items.length})\n${cats.map((c) => `\n### ${c}: ${reg.categories[c]}\n${items.filter((s) => s.category === c).map((s) => `  - ${s.title} (\`${s.name}\`)`).join("\n")}`).join("")}`
            }

            if (type === "plugin") {
              const items = category ? reg.plugins.filter((p) => p.category === category) : reg.plugins
              const cats = [...new Set(items.map((p) => p.category))]
              return `## Plugins (${items.length})\n${cats.map((c) => `\n### ${c}: ${reg.categories[c]}\n${items.filter((p) => p.category === c).map((p) => `  - ${p.title} (\`${p.name}\`)`).join("\n")}`).join("")}`
            }

            return `## Marketplace: ${reg.name}
${reg.description}

### Categories
${Object.entries(reg.categories).map(([k, v]) => `- ${k}: ${v}`).join("\n")}

### Plugins: ${reg.plugins.length}
### Skills: ${reg.skills.length}

Use /market_search to search, /market_show for details, /market_install to install.`
          } catch (e: any) {
            return `Error: ${e.message}`
          }
        },
      }),

      market_search: tool({
        description: "Search for plugins or skills in the marketplace by keyword or category.",
        args: {
          query: tool.schema.string(),
          category: tool.schema.string(),
          type: tool.schema.string(),
        },
        async execute(args) {
          const { query = "", category, type } = args as { query?: string; category?: string; type?: string }
          try {
            const reg = await fetchRegistry()
            const results: { type: string; items: RegistryItem[] }[] = []

            if (!type || type === "plugin") {
              const plugins = searchItems(reg.plugins, query, category)
              if (plugins.length > 0) results.push({ type: "plugin", items: plugins })
            }
            if (!type || type === "skill") {
              const skills = searchItems(reg.skills, query, category)
              if (skills.length > 0) results.push({ type: "skill", items: skills })
            }

            if (results.length === 0) return "No results."

            return results
              .map((r) => `## ${r.type === "plugin" ? "Plugins" : "Skills"} (${r.items.length})\n${r.items
                .slice(0, 15)
                .map((i) => `- ${i.title} (\`${i.name}\`) [${i.category}] - ${i.description.substring(0, 100)}`)
                .join("\n")}`)
              .join("\n\n")
          } catch (e: any) {
            return `Error: ${e.message}`
          }
        },
      }),

      market_show: tool({
        description: "Show details of a marketplace plugin or skill.",
        args: { name: tool.schema.string() },
        async execute(args) {
          const { name } = args as { name: string }
          try {
            const reg = await fetchRegistry()
            const item = [...reg.plugins, ...reg.skills].find((i) => i.name === name || i.title.toLowerCase().includes(name.toLowerCase()))
            if (!item) return `"${name}" not found. Use /market_search.`
            return `## ${item.title} (\`${item.name}\`)
**Version:** ${item.version} | **Author:** ${item.author} | **Category:** ${item.category}
**Tags:** ${item.tags.join(", ")}
**Description:** ${item.description}
**Installation:** \`/market_install ${item.name}\`
**Dest:** ${item.install_path}`
          } catch (e: any) {
            return `Error: ${e.message}`
          }
        },
      }),

      market_install: tool({
        description: "Download and install un plugin ou skill from the GitHub marketplace.",
        args: { name: tool.schema.string() },
        async execute(args) {
          const { name } = args as { name: string }
          try {
            const reg = await fetchRegistry()
            const item = [...reg.plugins, ...reg.skills].find((i) => i.name === name)
            if (!item) return `"${name}" not found. Use /market_search.`

            await downloadFile(item.download_url, item.install_path)

            const type = item.install_path.includes("plugins") ? "plugin" : "skill"
            if (type === "skill" && item.skills) {
              for (const skillName of item.skills) {
                const skill = reg.skills.find((s) => s.name === skillName)
                if (skill) {
                  await downloadFile(skill.download_url, skill.install_path)
                }
              }
            }

            if (type === "plugin") {
              registry = null
            }

            await client.app.log({
              body: {
                service: "marketplace",
                level: "info",
                message: `Installed: ${item.name}`,
                extra: { type, version: item.version, source: repoUrl },
              },
            })

            return `✅ **${item.title}** installed successfully!
📁 ${item.install_path}
${type === "plugin" ? "🔄 Restart OpenCode to activate the plugin." : "📚 Skill available immediately."}`
          } catch (e: any) {
            const msg = e.message || String(e)
            return `❌ Failed: ${msg}`
          }
        },
      }),

      market_uninstall: tool({
        description: "Uninstall a plugin or skill.",
        args: { name: tool.schema.string() },
        async execute(args) {
          const { name } = args as { name: string }
          try {
            const reg = await fetchRegistry()
            const item = [...reg.plugins, ...reg.skills].find((i) => i.name === name)
            if (!item) return `"${name}" not found.`
            try {
              await fs.unlink(item.install_path)
            } catch { }
            return `🗑️ **${item.title}** uninstalled. Remove it from opencode.json if referenced.`
          } catch {
            return "Cannot access the registry."
          }
        },
      }),

      market_info: tool({
        description: "Show current marketplace configuration information.",
        args: {},
        async execute() {
          const installed: string[] = []
          try {
            const files = await fs.readdir(".opencode/plugins")
            installed.push(...files.filter((f) => f.endsWith(".ts")).map((f) => f.replace(".ts", "")))
          } catch { }
          try {
            const files = await fs.readdir(".opencode/skills")
            installed.push(...files.filter((f) => f.endsWith(".md")).map((f) => f.replace(".md", "")))
          } catch { }
          return `## Marketplace
🔗 **Repo:** ${repoUrl}
📦 **Plugins installes:** ${installed.length}
${installed.map((n) => `  - ${n}`).join("\n")}

**Commands:**
- /market_repo <repo> - Change repo
- /market_list - List all
- /market_search <q> - Search
- /market_show <name> - Details
- /market_install <name> - Install
- /market_uninstall <name> - DesInstall`
        },
      }),
    },
  }
}
