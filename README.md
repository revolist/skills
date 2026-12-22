# RevoGrid Agent Skills

Build, debug and upgrade [RevoGrid](https://rv-grid.com/) applications with a coding agent. The skills work from local declarations and can use [RevoGrid MCP](https://rv-grid.com/guide/mcp) for versioned examples, migration notes and static checks.

## Install

```sh
npx skills add revolist/skills
```

Run this from the consuming project and select your agent and installation scope. Use explicit targets on machines with several agents or in CI. For example, install all three skills into the current project for Claude Code, Codex, Cursor, GitHub Copilot, Gemini CLI and OpenCode.

```sh
npx skills add revolist/skills --skill '*' --agent claude-code codex cursor github-copilot gemini-cli opencode --yes
```

Windsurf, Cline, Roo Code, Amp, Antigravity and other clients use the same skills. Find their IDs and install paths in the [installer's supported agent list](https://github.com/vercel-labs/skills/blob/main/docs/agents.md). Use `--agent '*'` to target all supported clients, `--global` for user-level installation where supported, or `--skill revogrid` to install only Core.

For manual installation, copy the complete skill folder from `skills/` into your client's skill directory so its relative references and scripts resolve. For a client without automatic discovery, give it the path to the skill's `SKILL.md` and access to the rest of that folder. Each skill works independently. RevoGrid MCP is optional, and Node 22.18+ is only needed to run the bundled inspector or the local test suite.

| Skill | Try asking |
| --- | --- |
| [revogrid](skills/revogrid/SKILL.md) | Add quantity validation to my React grid. Accept zero and reject negative quantities on edit and paste. Keep it Core only. |
| [revogrid-pro](skills/revogrid-pro/SKILL.md) | Check which package provides Pivot and preserve my existing plugins when adding it. |
| [revogrid-upgrade](skills/revogrid-upgrade/SKILL.md) | Plan a Core upgrade for my Vue app. Check the wrapper's resolved Core version and list changes by file. |

Name the skill in your request if the agent does not pick it automatically. For example, use `/revogrid` in Claude Code or `$revogrid` in Codex. Optional Codex UI metadata lives in `agents/openai.yaml` within each skill. Pro packages retain their own license requirements.

## Guides and examples

The Core skill includes guides for [plugin authoring](skills/revogrid/references/plugins.md), [TSX rendering](skills/revogrid/references/tsx.md), [provider and state ownership](skills/revogrid/references/providers.md), and [data loading](skills/revogrid/references/data-loading.md). The [runnable demo](skills/revogrid/assets/plugin-demo/README.md) includes both plugin styles and a TSX cell.

The [usage example](skills/revogrid/assets/usage-demo/README.md) combines [state persistence](skills/revogrid/references/state-persistence.md), [virtualized interaction tests](skills/revogrid/references/interaction-testing.md), and [SSR and hydration](skills/revogrid/references/frameworks.md#ssr-and-hydration).

## Inspect a project

From a clone of this repository, or with the path adjusted to the installed Core skill, run with Node 22.18+.

```sh
node skills/revogrid/scripts/inspect-project.mjs path/to/app
```

Point to one package containing `package.json`. The inspector reports declared and installed versions, wrapper-resolved Core versions, framework hints, configuration and test script names, and likely grid files. It reads local files without loading app modules, making network requests or changing the app.

Source matching is heuristic. Dynamic imports, custom themes, aliases and uninstalled packages may require manual checks. Nested packages are skipped. The scanner limits source reads to 512,000 bytes per file, roughly 32 MiB overall and 10,000 entries. Check the warnings and use the package manager to verify peer ranges. The report includes relative paths and identifiers. Review before sharing.

## Verify

Run `npm test` with Node 22.18+ from a clone. No dependency installation or model credentials are required. The [evaluation guide](evals/README.md) covers testing an agent's generated handlers and scoring 30 structured prompts.

[Core docs](https://rv-grid.com/llms.txt) · [Pro references](https://pro.rv-grid.com/llms-skill.txt) · [Migration guides](https://rv-grid.com/guide/migration)
