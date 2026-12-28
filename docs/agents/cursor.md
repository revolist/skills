# RevoGrid skills for Cursor

[All agents](README.md) · [Main README](../../README.md)

Use the agent chat in the editor with the relevant repository open. Skills package repeatable workflows rather than permanently adding every grid rule to the conversation.

## Install

From your consuming project, with Node.js 22.20+:

```sh
npx --yes --package=github:revolist/skills revogrid-setup --agent cursor
```

**Combined setup scope:** Project or user. To install for your user instead, add `--global`. The isolated user-level setup wrote skills under `~/.agents/skills` and MCP in `~/.cursor/mcp.json`. Actual paths may vary with your operating system and configured profile. Restart or reopen the agent in the same project after setup.

## Discover and use a skill

In an isolated project installation, the current installer placed the skills in `.agents/skills`. Cursor also supports client-specific skill locations such as `.cursor/skills`; the effective discovery locations depend on your version and profile. Always check the installer output and actual path.

Type `/` in the agent chat and select the skill if your version exposes it, or ask the agent to read the installed `revogrid/SKILL.md` and relevant references.

Choose a specialized workflow from the [product skill table](../../README.md#shared-workflows-and-product-skills) (e.g. `revogrid-spreadsheet` for Workbook or `revogrid-scheduler` for bookings). For selective setup, append repeatable `--skill NAME` options to the command above.

Try this prompt:

> Use the revogrid-design skill to review this open grid at phone width and in dark mode. Keep existing Revo UI components and verify the actual browser behavior.

The agent should inspect your actual project and installed declarations, identify the relevant skill, propose or make a scoped change, and report which tests it ran. Review generated code and test results; loading a skill is not proof that the output works.

## Check the optional MCP connection

Project MCP is written to `.cursor/mcp.json` under `mcpServers.revogrid`. Inspect the client's MCP settings for an enabled, connected RevoGrid server and available tools. The public endpoint is `https://mcp.rv-grid.com` and needs no token. If running in a remote workspace, ensure the configuration and skills are installed where the agent actually runs. If a server is configured under another name with the same URL, keep that existing connection.


For manual setup, merge the following object into the project `.cursor/mcp.json` (or its user counterpart), preserving other entries:

```json
{"mcpServers":{"revogrid":{"url":"https://mcp.rv-grid.com"}}}
```

## Skills only or manual setup

```sh
npx --yes --package=github:revolist/skills revogrid-setup --agent cursor --skills-only
```

This attempts project-level skill installation without touching MCP. To install at user scope where supported, add `--global`. For manual installation and troubleshooting, see the [shared guide](README.md). If your client does not find the skill, point it to the installed `SKILL.md` within its full skill folder, including its resources.

[Official Cursor skills announcement](https://cursor.com/changelog/2-4) · [Current skills documentation (may redirect to the successor client)](https://cursor.com/docs/context/skills) · [RevoGrid MCP](https://rv-grid.com/guide/mcp)
