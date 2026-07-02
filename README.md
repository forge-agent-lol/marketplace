# marketplace 🎮

**Plugin and skill marketplace for OpenCode.**

```
/plugin marketplace add forge-agent-lol/marketplace
/plugin install oac
```

## Structure

```
marketplace/
├── registry.json          ← Catalogue central
├── plugins/               ← OpenCode Plugins
│   ├── oac/               ← Le marketplace core
│   ├── web-search/
│   ├── memory-bank/
│   ├── skill-manager/
│   └── ...
└── skills/                ← Skills contextuelles
    ├── api-design.md
    ├── security.md
    ├── react.md
    ├── python.md
    └── ...
```

## Categorys

| Category | Content |
|-----------|---------|
| **agents** | Agents intelligents et automatisation |
| **tools** | Outils utilitaires (recherche, formatage) |
| **memory** | Memoire et persistence |
| **quality** | Qualite de code, tests, linting |
| **workflow** | Workflow et productivite |
| **skills** | Contextual themed skills |

## Usage

1. Add the repo to the OpenCode marketplace:
   ```
/plugin marketplace add forge-agent-lol/marketplace
   ```

2. Liste les Available Plugins :
   ```
   /plugin marketplace list
   ```

3. Install a plugin:
   ```
   /plugin install web-search
   /plugin install memory-bank
   /plugin install critic
   ```

## Development

To add your plugin to the registry:

1. Create `plugins/ton-plugin/plugin.ts`
2. Add an entry in `registry.json` :
   ```json
   {
     "name": "ton-plugin",
     "title": "Ton Plugin",
     "description": "...",
     "category": "tools",
     "download_url": "https://raw.githubusercontent.com/forge-agent-lol/marketplace/main/plugins/ton-plugin/plugin.ts",
     "install_path": ".opencode/plugins/ton-plugin.ts"
   }
   ```
3. Submit a Pull Request!

## Available Plugins

| Plugin | Category | Description |
|--------|-----------|-------------|
| `oac` | agents | Marketplace core |
| `web-search` | tools | Free web search |
| `memory-bank` | memory | Persistent memory |
| `skill-manager` | agents | Skills contextuelles |
| `critic` | quality | Auto code review |
| `smart-commit` | workflow | Commit messages |
| `deep-plan` | workflow | COT planning |
| `auto-test` | quality | Post-edit tests |
| `self-heal` | agents | Error correction |
| `multi-model` | agents | Hermes router |
| `auto-format` | quality | Auto lint/format |
| `semantic-grep` | tools | Semantic search |
| `code-health` | quality | Code health |
| `knowledge-fusion` | tools | GitHub/docs RAG |
| `dev-persona` | workflow | Dev preferences |

## Skills

| Skill | Description |
|-------|-------------|
| api-design | REST API standards |
| security | Security checklist |
| typescript | TS best practices |
| react | React patterns |
| python | Python best practices |
| database | DB design |
| git-workflow | Git workflow |
| docker | Docker patterns |

---

**License:** MIT
**Author:** [forge-agent-lol](https://github.com/forge-agent-lol)
