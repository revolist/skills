# RevoGrid skills for Claude Code

[All agents](README.md) · [Main README](../../README.md)

Claude Code works from your terminal or its IDE integration, with access to the project you open. The skills supply task-specific grid workflows; your CLAUDE.md remains the place for permanent team conventions.

## Install

From your consuming project, with Node.js 22.20+:

```sh
npx --yes --package=github:revolist/skills revogrid-setup --agent claude-code
```

**Combined setup scope:** Project or user. To install for your user instead, add `--global`. The isolated user-level setup wrote skills under `~/.claude/skills` and MCP in `~/.claude.json`. Actual paths may vary with your operating system and configured profile. Restart or reopen the agent in the same project after setup.

## Discover and use a skill

In an isolated project installation, the current installer placed the skills in `.claude/skills`; Claude Code also discovers user skills in `~/.claude/skills`. Always check the installer output and actual path.

Enter `/revogrid`, `/revogrid-pro`, `/revogrid-upgrade`, or `/revogrid-design` in the session, or ask naturally.

Choose a specialized workflow from the [product skill table](../../README.md#shared-workflows-and-product-skills) (e.g. `revogrid-spreadsheet` for Workbook or `revogrid-scheduler` for bookings). For selective setup, append repeatable `--skill NAME` options to the command above.

Try this prompt:

> Use /revogrid to add quantity validation to our React grid. Accept zero, reject negative values on edit and paste, and test keyboard navigation.

The agent should inspect your actual project and installed declarations, identify the relevant skill, propose or make a scoped change, and report which tests it ran. Review generated code and test results; loading a skill is not proof that the output works.

## Check the optional MCP connection

Project MCP is written to `.mcp.json`, under `mcpServers.revogrid`. Use `/mcp` to inspect the connection and approve the project server when requested. The public endpoint is `https://mcp.rv-grid.com` and needs no token. If running in a remote workspace, ensure the configuration and skills are installed where the agent actually runs. If a server is configured under another name with the same URL, keep that existing connection.


For manual project MCP setup, the native CLI supports `claude mcp add --transport http --scope project revogrid https://mcp.rv-grid.com`; use `--scope user` for user-level setup. See [Claude Code MCP docs](https://code.claude.com/docs/en/mcp).

## Skills only or manual setup

```sh
npx --yes --package=github:revolist/skills revogrid-setup --agent claude-code --skills-only
```

This attempts project-level skill installation without touching MCP. To install at user scope where supported, add `--global`. For manual installation and troubleshooting, see the [shared guide](README.md). If your client does not find the skill, point it to the installed `SKILL.md` within its full skill folder, including its resources.

[Official client guidance](https://code.claude.com/docs/en/skills) · [RevoGrid MCP](https://rv-grid.com/guide/mcp)
