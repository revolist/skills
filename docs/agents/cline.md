# RevoGrid skills for Cline

[All agents](README.md) · [Main README](../../README.md)

Use Cline in a coding session with the project available. The combined setup target configures the Cline VS Code extension profile; it does not configure a separate Cline CLI profile. The skills guide file edits and tests; Cline's own approval controls still govern terminal commands and tool calls.

## Install

From your consuming project, with Node.js 22.20+:

```sh
npx --yes --package=github:revolist/skills revogrid-setup --agent cline --global
```

**Combined setup scope:** User with --global. The current installer supports only user scope for this combined setup; that is an installer limitation, not a claim about all versions of the client. Restart or reopen the agent in the same project after setup.

## Discover and use a skill

In an isolated user-level installation, the current installer placed skills in `~/.agents/skills`. Cline also documents client-specific skill locations such as `.cline/skills`; exact profile layouts can vary by surface. Always check the installer output and actual path.

Inspect the Skills tab (via the scale icon in the Cline panel) and invoke `/revogrid` from chat, or point Cline to the full installed skill folder if your version cannot discover skills automatically.

Choose a specialized workflow from the [product skill table](../../README.md#shared-workflows-and-product-skills) (e.g. `revogrid-spreadsheet` for Workbook or `revogrid-scheduler` for bookings). For selective setup, append repeatable `--skill NAME` options to the command above.

Try this prompt:

> Use revogrid to diagnose a broken paste workflow. Reproduce in a browser and keep the fix at the grid/plugin layer rather than creating a demo workaround.

The agent should inspect your actual project and installed declarations, identify the relevant skill, propose or make a scoped change, and report which tests it ran. Review generated code and test results; loading a skill is not proof that the output works.

## Check the optional MCP connection

Combined setup is user-level only in the current implementation; the generated MCP entry uses `type: streamableHttp`, `url` and `disabled: false`. Confirm the printed path belongs to the active client profile and verify the server in its MCP settings. For example, the isolated Linux VS Code profile used `~/.config/Code/User/globalStorage/saoudrizwan.claude-dev/settings/cline_mcp_settings.json`; the path varies across OSes and profiles. The public endpoint is `https://mcp.rv-grid.com` and needs no token. If running in a remote workspace, ensure the configuration and skills are installed where the agent actually runs. If a server is configured under another name with the same URL, keep that existing connection.


For manual setup in the extension, use the MCP panel's remote server setup for Streamable HTTP. See [Cline MCP overview](https://docs.cline.bot/mcp/mcp-overview).

## Skills only or manual setup

```sh
npx --yes --package=github:revolist/skills revogrid-setup --agent cline --skills-only
```

The isolated project-level skill-only installation placed the bundles in `.agents/skills` without writing any MCP configuration. To install at user scope where supported, add `--global`. For manual installation and troubleshooting, see the [shared guide](README.md). If your client does not find the skill, point it to the installed `SKILL.md` within its full skill folder, including its resources.

[Official client guidance](https://docs.cline.bot/customization/skills) · [RevoGrid MCP](https://rv-grid.com/guide/mcp)
