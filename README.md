# RevoGrid Agent Skills

Build, debug and upgrade [RevoGrid](https://rv-grid.com/) applications with a coding agent. The skills work from local declarations and can use [RevoGrid MCP](https://rv-grid.com/guide/mcp) for versioned examples, migration notes and static checks.

## Install skills and MCP

From the consuming project, run this with Node 22.20+.

```sh
npx --yes --package=github:revolist/skills revogrid-setup
```

Setup installs all four skills and adds the [public RevoGrid MCP server](https://rv-grid.com/guide/mcp) for detected clients with project support. If setup cannot detect your client, or if you want to select it explicitly, repeat `--agent` for each target.

```sh
npx --yes --package=github:revolist/skills revogrid-setup --agent claude-code --agent cursor --agent github-copilot --agent gemini-cli --agent opencode --agent codex
```

| Client | Setup target | Scope |
| --- | --- | --- |
| Claude Code | `claude-code` | Project or user |
| Codex | `codex` | Project or user |
| Cursor | `cursor` | Project or user |
| GitHub Copilot CLI and VS Code | `github-copilot` | Project or user |
| Gemini CLI | `gemini-cli` | Project or user |
| OpenCode | `opencode` | Project or user |
| Windsurf, Cline and Antigravity | `windsurf`, `cline`, `antigravity` | User with `--global` |

Use `vscode` or `github-copilot-cli` to configure just that Copilot client. Use `--global` for user-level setup. Existing RevoGrid connections are preserved, including ones configured with credentials. Setup refreshes the installed RevoGrid skill folders; back up local modifications to those skills before rerunning. The public endpoint needs no token. For licensed access, follow the [Pro MCP setup](https://pro.rv-grid.com/guides/ai-mcp/). Reopen the agent after installing and approve the project or server if your client asks.

### Install only the skills

Use `--skills-only` with the RevoGrid setup command, or run the standard installer.

```sh
npx skills add revolist/skills
```

Use `--skill revogrid` to install only Core or `--agent '*'` to target all clients supported by the [skills CLI](https://github.com/vercel-labs/skills/blob/main/docs/agents.md). For manual installation, copy the complete skill folder so its references and scripts remain available. A client without discovery can read the skill by path. Each skill works independently using installed types and docs.

| Skill | Try asking |
| --- | --- |
| [revogrid](skills/revogrid/SKILL.md) | Add quantity validation to my React grid. Accept zero and reject negative quantities on edit and paste. Keep it Core only. |
| [revogrid-pro](skills/revogrid-pro/SKILL.md) | Check which package provides Pivot and preserve my existing plugins when adding it. |
| [revogrid-upgrade](skills/revogrid-upgrade/SKILL.md) | Plan a Core upgrade for my Vue app. Check the wrapper's resolved Core version and list changes by file. |
| [revogrid-design](skills/revogrid-design/SKILL.md) | Review my order grid at narrow widths and in dark mode. Keep keyboard editing fast and reuse our Revo UI toolbar. |

Name the skill in your request if the agent does not pick it automatically. For example, use `/revogrid` in Claude Code or `$revogrid` in Codex. Optional Codex UI metadata lives in `agents/openai.yaml` within each skill. Pro packages retain their own license requirements.

## Guides and examples

The Core skill includes guides for [plugin authoring](skills/revogrid/references/plugins.md), [TSX rendering](skills/revogrid/references/tsx.md), [provider and state ownership](skills/revogrid/references/providers.md), and [data loading](skills/revogrid/references/data-loading.md). The [runnable demo](skills/revogrid/assets/plugin-demo/README.md) includes both plugin styles and a TSX cell.

The [usage example](skills/revogrid/assets/usage-demo/README.md) combines [state persistence](skills/revogrid/references/state-persistence.md), [virtualized interaction tests](skills/revogrid/references/interaction-testing.md), and [SSR and hydration](skills/revogrid/references/frameworks.md#ssr-and-hydration).

## Inspect a project

From a clone of this repository, or with the path adjusted to the installed Core skill, run with Node 22.18+.

```sh
node skills/revogrid/scripts/inspect-project.mjs path/to/app
```

Point to one package containing `package.json`. The inspector reports declared and installed versions, wrapper-resolved Core versions, direct Trial packages and npm alias targets (including custom alias names), installed package identities and optional dependency availability, framework hints, configuration and test script names, and likely grid files. It reads local files without loading app modules, making network requests or changing the app.

An import name such as `@revolist/revogrid-pro` may resolve to the Trial through an npm alias. Check the `alias` and `installedName` fields before choosing the edition; package presence never establishes license entitlement. Source matching is heuristic. Dynamic imports, custom themes, aliases and uninstalled packages may require manual checks. Nested packages are skipped. The scanner limits source reads to 512,000 bytes per file, roughly 32 MiB overall and 10,000 entries. Check the warnings and use the package manager to verify peer ranges. The report includes relative paths and identifiers. Review before sharing.

## Verify

From a clone, run `npm ci` and `npm test` with Node 22.20+. Tests use temporary project files and require no model credentials. The [evaluation guide](evals/README.md) covers testing an agent's generated handlers and scoring 30 structured prompts.

[Core docs](https://rv-grid.com/llms.txt) · [Pro references](https://pro.rv-grid.com/llms-skill.txt) · [Migration guides](https://rv-grid.com/guide/migration)
