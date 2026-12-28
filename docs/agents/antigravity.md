# RevoGrid skills for Google Antigravity

[All agents](README.md) · [Main README](../../README.md)

Use Antigravity in the actual app, IDE or compatible CLI workspace. Skills follow the Agent Skills standard, but the RevoGrid installer configures the profile supported by its pinned dependencies; newer Antigravity versions may use different paths.

## Install

From your consuming project, with Node.js 22.20+:

```sh
npx --yes --package=github:revolist/skills revogrid-setup --agent antigravity --global
```

**Combined setup scope:** User with --global. The current installer supports only user scope for this combined setup; that is an installer limitation, not a claim about all versions of the client. Restart or reopen the agent in the same project after setup.

## Discover and use a skill

In an isolated user-level installation, the current installer placed skills in `~/.gemini/config/skills`. Current Antigravity documentation also recognizes shared `.agents/skills` in workspaces. Always check the installer output and actual path.

Invoke `/revogrid` in a version that exposes skill slash commands, or ask it to use the skill by name. Check `/skills reload` if the version supports it. Current Antigravity docs describe workspace `.agents/skills` and user `~/.gemini/config/skills`; older profiles can differ.

Choose a specialized workflow from the [product skill table](../../README.md#shared-workflows-and-product-skills) (e.g. `revogrid-spreadsheet` for Workbook or `revogrid-scheduler` for bookings). For selective setup, append repeatable `--skill NAME` options to the command above.

Try this prompt:

> Use revogrid and revogrid-design to build an editable inventory grid from the installed packages. Keep a virtualized grid, keyboard workflow, and visible validation feedback; show browser test results.

The agent should inspect your actual project and installed declarations, identify the relevant skill, propose or make a scoped change, and report which tests it ran. Review generated code and test results; loading a skill is not proof that the output works.

## Check the optional MCP connection

Combined setup is user-level only in this installer. It writes `mcpServers.revogrid` using `serverUrl`. Verify the printed path matches the active profile; current Antigravity documentation describes `~/.gemini/config/mcp_config.json` and workspace `.agents/mcp_config.json`. Configure the endpoint manually in the active MCP settings if needed. The public endpoint is `https://mcp.rv-grid.com` and needs no token. If running in a remote workspace, ensure the configuration and skills are installed where the agent actually runs. If a server is configured under another name with the same URL, keep that existing connection.


See [Antigravity MCP documentation](https://antigravity.google/docs/mcp/) for the current config format and scope. The pinned installer also maps the `antigravity-cli` skill target to the Antigravity MCP target when supported; this is not proof of connectivity in every Antigravity surface.

## Skills only or manual setup

```sh
npx --yes --package=github:revolist/skills revogrid-setup --agent antigravity --skills-only
```

The isolated project-level skill-only installation placed the bundles in `.agents/skills` without writing any MCP configuration. To install at user scope where supported, add `--global`. For manual installation and troubleshooting, see the [shared guide](README.md). If your client does not find the skill, point it to the installed `SKILL.md` within its full skill folder, including its resources.

[Official client guidance](https://antigravity.google/docs/skills/) · [RevoGrid MCP](https://rv-grid.com/guide/mcp)
