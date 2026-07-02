import type { Plugin, tool } from "@opencode-ai/plugin"

const ERROR_DB: { pattern: RegExp; explanation: string; fix: string }[] = [
  { pattern: /Cannot find name/i, explanation: "A variable, function, or class is referenced but not defined in the current scope.", fix: "Import or define the missing name. Check for typos in variable names." },
  { pattern: /Cannot find module/i, explanation: "An imported module does not exist or is not installed.", fix: "Run `npm install <module>` or check the import path for typos." },
  { pattern: /is not a function/i, explanation: "A value is being called as a function, but it is not a function.", fix: "Check the variable type with `console.log(typeof x)`. It might be undefined, null, or an object instead of a function." },
  { pattern: /Cannot read propert(?:y|ies).*of (undefined|null)/i, explanation: "Trying to access a property on `undefined` or `null`.", fix: "Add optional chaining: `obj?.prop?.nested` or check for null/undefined before access." },
  { pattern: /undefined is not an object/i, explanation: "Accessing a property on `undefined`.", fix: "Ensure the value is initialized before accessing properties. Use `??` or `||` for defaults." },
  { pattern: /Unexpected token/i, explanation: "A syntax error in the code, often a missing bracket, parenthesis, or comma.", fix: "Check the line indicated in the error. Add missing closing brackets/parentheses." },
  { pattern: /Cannot set propert(?:y|ies).*of (undefined|null)/i, explanation: "Trying to set a property on `undefined` or `null`.", fix: "Initialize the object before setting properties on it." },
  { pattern: /is not defined/i, explanation: "A variable is being used before it is defined or imported.", fix: "Check the variable name for typos. Ensure it is declared with `const/let/var` or imported." },
  { pattern: /Duplicate identifier/i, explanation: "Two variables, types, or imports have the same name in the same scope.", fix: "Rename one of the duplicates or remove the extra declaration." },
  { pattern: /Type.*is not assignable/i, explanation: "TypeScript type mismatch.", fix: "Ensure the value matches the expected type. Use type assertion `as Type` or fix the type definition." },
  { pattern: /Parsing error/i, explanation: "The code cannot be parsed, usually due to a syntax error or unsupported syntax.", fix: "Check for missing brackets, commas, or semicolons. Ensure correct JSX/TSX syntax." },
  { pattern: /Module not found/i, explanation: "A required module or file cannot be located.", fix: "Check file path in the import statement. Ensure the module is installed." },
  { pattern: /Port (\d+) already in use/i, explanation: "The port required by the application is already occupied by another process.", fix: "Use `npx kill-port <port>` or change the port number in config." },
  { pattern: /EACCES.*(?:permission|denied)/i, explanation: "Permission denied when trying to access a file or resource.", fix: "Run the command with appropriate permissions or check file ownership." },
  { pattern: /ENOENT.*(?:file|directory)/i, explanation: "A file or directory does not exist at the specified path.", fix: "Create the missing directory or file. Check for typos in the path." },
  { pattern: /ETIMEDOUT|ECONNREFUSED|ENOTFOUND/i, explanation: "Network connection failed.", fix: "Check your internet connection. Verify the URL/address is correct. The service might be down." },
  { pattern: /npm ERR/i, explanation: "npm encountered an error during package installation.", fix: "Delete `node_modules` and `package-lock.json`, then run `npm install` again." },
]

export const ErrorTranslatorPlugin: Plugin = async () => {
  return {
    tool: {
      error_translate: tool({
        description: "Analyzes an error message and returns human-readable explanation with a suggested fix.",
        args: { error: tool.schema.string() },
        async execute(args) {
          const { error } = args as { error: string }
          if (!error || error.length < 3) return "Please provide an error message to analyze."

          for (const entry of ERROR_DB) {
            if (entry.pattern.test(error)) {
              return `## Error Analysis\n\n**Error:**\n\`\`\`\n${error.substring(0, 300)}\n\`\`\`\n\n**What it means:**\n${entry.explanation}\n\n**Suggested fix:**\n${entry.fix}`
            }
          }

          if (error.length > 100) {
            return `## Error Analysis\n\n**Error:**\n\`\`\`\n${error.substring(0, 300)}\n\`\`\`\n\n**What it means:**\nAn error occurred. The specific pattern was not recognized by the database.\n\n**Suggested fix:**\n1. Look at the line number indicated in the error\n2. Check for common issues: typos, missing imports, null values\n3. Search the exact error message on Google or Stack Overflow`
          }

          return `**Input:** ${error}\n**Status:** Not enough information to analyze. Please provide the full error message.`
        },
      }),
    },
  }
}
