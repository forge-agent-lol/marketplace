import type { Plugin, tool } from "@opencode-ai/plugin"
import * as fs from "fs/promises"
import * as path from "path"

interface Skill {
  name: string
  description: string
  triggers: string[]
  instructions: string
}

const SKILLS_DIR = ".opencode/skills"
let skills: Skill[] = []
let lastLoad = 0

async function loadSkills() {
  try {
    const files = await fs.readdir(SKILLS_DIR)
    skills = []
    for (const file of files) {
      if (file.endsWith(".md") || file.endsWith(".txt")) {
        const content = await fs.readFile(path.join(SKILLS_DIR, file), "utf-8")
        const name = file.replace(/\.(md|txt)$/, "")
        const header = content.match(/^---\n([\s\S]*?)\n---/)?.[1] || ""
        const description = header.match(/description:\s*(.+)/i)?.[1] || name
        const triggersStr = header.match(/triggers:\s*(.+)/i)?.[1] || ""
        const triggers = triggersStr.split(",").map((t) => t.trim().toLowerCase()).filter(Boolean)
        const instructions = content.replace(/^---\n[\s\S]*?\n---\n/, "").trim()
        skills.push({ name, description, triggers, instructions })
      }
    }
  } catch {
    skills = []
  }
}

function findRelevantSkills(context: string): Skill[] {
  const lower = context.toLowerCase()
  return skills.filter((s) => s.triggers.some((t) => lower.includes(t)))
}

export const SkillManagerPlugin: Plugin = async () => {
  await loadSkills()

  return {
    tool: {
      skill_list: tool({
        description: "List available skills pour le projet.",
        args: {},
        async execute() {
          if (skills.length === 0) return "No skills loaded."
          return skills.map((s) => `- ${s.name}: ${s.description} [triggers: ${s.triggers.join(", ")}]`).join("\n")
        },
      }),
      skill_apply: tool({
        description: "Applique les skills pertinentes pour un contexte donne.",
        args: {
          context: tool.schema.string(),
          skillName: tool.schema.string(),
        },
        async execute(args) {
          const { context, skillName } = args as { context: string; skillName?: string }
          const target = skillName
            ? skills.filter((s) => s.name.toLowerCase().includes(skillName.toLowerCase()))
            : findRelevantSkills(context)

          if (target.length === 0) return "Aucune skill pertinente trouvee."
          return target.map((s) => `## Skill: ${s.name}\n${s.instructions}`).join("\n\n---\n\n")
        },
      }),
      skill_create: tool({
        description: "Create a new skill dans .opencode/skills/",
        args: {
          name: tool.schema.string(),
          description: tool.schema.string(),
          triggers: tool.schema.string(),
          instructions: tool.schema.string(),
        },
        async execute(args) {
          const { name, description, triggers, instructions } = args as any
          const content = `---\ndescription: ${description}\ntriggers: ${triggers}\n---\n\n${instructions}`
          await fs.mkdir(SKILLS_DIR, { recursive: true })
          await fs.writeFile(path.join(SKILLS_DIR, `${name}.md`), content)
          await loadSkills()
          return `Skill "${name}" creee.`
        },
      }),
    },
  }
}
