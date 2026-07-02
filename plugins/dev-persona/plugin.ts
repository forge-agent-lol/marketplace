import type { Plugin, tool } from "@opencode-ai/plugin"
import * as fs from "fs/promises"
import * as path from "path"

const PERSONA_FILE = ".opencode/dev-persona.json"

interface Persona {
  [key: string]: string
}

let persona: Persona = {}

async function loadPersona() {
  try {
    const data = await fs.readFile(PERSONA_FILE, "utf-8")
    persona = JSON.parse(data)
  } catch {
    persona = {}
  }
}

async function savePersona() {
  await fs.mkdir(path.dirname(PERSONA_FILE), { recursive: true })
  await fs.writeFile(PERSONA_FILE, JSON.stringify(persona, null, 2))
}

export const DevPersonaPlugin: Plugin = async () => {
  await loadPersona()

  return {
    "session.created": async () => {
      console.log(`[persona] ${Object.keys(persona).length} preferences chargees`)
    },

    tool: {
      persona_save: tool({
        description: "Save a coding preference de style (ex: 'framework: react', 'tabs: false', 'tests: vitest').",
        args: { key: tool.schema.string(), value: tool.schema.string() },
        async execute(args) {
          const { key, value } = args as { key: string; value: string }
          persona[key] = value
          await savePersona()
          return `Preference "${key}": "${value}" saved.`
        },
      }),
      persona_show: tool({
        description: "Show all saved preferences enregistrees.",
        args: {},
        async execute() {
          const entries = Object.entries(persona)
          if (entries.length === 0) return "No preferences saved. Utilise /persona_save."
          return entries.map(([k, v]) => `- ${k}: ${v}`).join("\n")
        },
      }),
      persona_inject: tool({
        description: "Return preferences as style instructions comme instructions de style pour le modele.",
        args: {},
        async execute() {
          const entries = Object.entries(persona)
          if (entries.length === 0) return "No preferences saved a injecter."
          return `## Style Preferences\n${entries.map(([k, v]) => `- Use ${k}: ${v}`).join("\n")}\n\nRespecte ces preferences dans tout le code genere.`
        },
      }),
      persona_clear: tool({
        description: "Clear all preferences.",
        args: {},
        async execute() {
          const count = Object.keys(persona).length
          persona = {}
          await savePersona()
          return `${count} preferences deleted.`
        },
      }),
    },
  }
}
