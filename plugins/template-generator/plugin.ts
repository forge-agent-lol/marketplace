import type { Plugin, tool } from "@opencode-ai/plugin"
import * as fs from "fs/promises"
import * as path from "path"

const TEMPLATES: { [key: string]: string } = {
  "react-component": `import React from 'react'

interface {{name}}Props {
  children?: React.ReactNode
}

export const {{name}}: React.FC<{{name}}Props> = ({ children }) => {
  return (
    <div>
      {children || <p>{{name}} component</p>}
    </div>
  )
}

export default {{name}}
`,

  "react-hook": `import { useState, useCallback } from 'react'

interface Use{{name}}Options {
  initialValue?: string
}

export function use{{name}}({ initialValue = '' }: Use{{name}}Options = {}) {
  const [value, setValue] = useState(initialValue)

  const reset = useCallback(() => {
    setValue(initialValue)
  }, [initialValue])

  return { value, setValue, reset }
}
`,

  "api-route": `import { Router, Request, Response } from 'express'

const router = Router()

router.get('/', async (req: Request, res: Response) => {
  try {
    // TODO: implement list
    res.json({ data: [] })
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' })
  }
})

router.post('/', async (req: Request, res: Response) => {
  try {
    const body = req.body
    // TODO: implement create
    res.status(201).json({ data: body })
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' })
  }
})

export default router
`,

  "cli-tool": `#!/usr/bin/env node
import { program } from 'commander'

program
  .name('{{name}}')
  .description('CLI tool - {{description}}')
  .version('1.0.0')

program
  .command('run')
  .description('Run the tool')
  .option('-v, --verbose', 'Enable verbose output')
  .action((options) => {
    console.log('Running {{name}}...')
    if (options.verbose) console.log('Verbose mode enabled')
  })

program.parse()
`,

  "python-script": `#!/usr/bin/env python3
\"\"\"
{{description}}
\"\"\"
import argparse
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


def main():
    parser = argparse.ArgumentParser(description="{{description}}")
    parser.add_argument("--verbose", "-v", action="store_true", help="Enable verbose output")
    args = parser.parse_args()

    if args.verbose:
        logging.getLogger().setLevel(logging.DEBUG)

    logger.info("Starting {{name}}...")


if __name__ == "__main__":
    main()
`,
}

export const TemplateGeneratorPlugin: Plugin = async () => {
  return {
    tool: {
      template_list: tool({
        description: "Lists available code templates.",
        args: {},
        async execute() {
          return Object.keys(TEMPLATES)
            .map((k) => {
              const desc = k === "react-component" ? "React functional component" : k === "react-hook" ? "React custom hook" : k === "api-route" ? "Express API route" : k === "cli-tool" ? "CLI tool with commander" : k === "python-script" ? "Python CLI script" : k
              return `- ${k}: ${desc}`
            })
            .join("\n")
        },
      }),
      template_generate: tool({
        description: "Generates boilerplate code from a template. Use /template_list to see available templates.",
        args: {
          template: tool.schema.string(),
          name: tool.schema.string(),
          description: tool.schema.string(),
          output: tool.schema.string(),
        },
        async execute(args) {
          const { template, name = "MyComponent", description = "A new component", output } = args as { template: string; name?: string; description?: string; output?: string }

          const tpl = TEMPLATES[template]
          if (!tpl) return `Template "${template}" not found. Use /template_list to see available templates.`

          let result = tpl.replace(/\{\{name\}\}/g, name).replace(/\{\{description\}\}/g, description)

          if (output) {
            try {
              await fs.mkdir(path.dirname(output), { recursive: true })
              await fs.writeFile(output, result, "utf-8")
              return `Generated: ${output}\n\n\`\`\`\n${result.substring(0, 500)}\n\`\`\``
            } catch (e: any) {
              return `Error writing file: ${e.message}\n\n\`\`\`\n${result}\n\`\`\``
            }
          }

          return `\`\`\`\n${result}\n\`\`\``
        },
      }),
    },
  }
}
