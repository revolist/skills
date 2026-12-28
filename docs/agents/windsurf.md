# RevoGrid skills for Windsurf / Cascade

[All agents](README.md) · [Main README](../../README.md)

Use the coding assistant in your IDE with the actual grid project open. The `windsurf` target refers to the client profile supported by the pinned installer, not an assurance that renamed or migrated clients use the same path.

## Install

From your consuming project, with Node.js 22.20+:

```sh
npx --yes --package=github:revolist/skills revogrid-setup --agent windsurf --global
```

**Combined setup scope:** User with --global. The current installer supports only user scope for this combined setup; that is an installer limitation, not a claim about all versions of the client. Restart or reopen the agent in the same project after setup.

## Discover and use a skill

In an isolated user-level installation, the current installer placed skills in `~/.agents/skills`. Legacy Windsurf workspace skill discovery also uses `.windsurf/skills`. The current [Devin Local customization guide](https://docs.devin.ai/desktop/devin-local/customizations) documents migrated paths; verify the active client's settings before copying files. Always check the installer output and actual path.

Ask for `revogrid` by name, or select it if your client exposes a skill picker. If discovery fails, follow the skills-only/manual option below.

Choose a specialized workflow from the [product skill table](../../README.md#shared-workflows-and-product-skills) (e.g. `revogrid-spreadsheet` for Workbook or `revogrid-scheduler` for bookings). For selective setup, append repeatable `--skill NAME` options to the command above.

Try this prompt:

> Use revogrid-design to improve the toolbar and selection behavior without duplicating existing UI components. Verify it in the local app.

The agent should inspect your actual project and installed declarations, identify the relevant skill, propose or make a scoped change, and report which tests it ran. Review generated code and test results; loading a skill is not proof that the output works.

## Check the optional MCP connection

Combined installation is user-level only in the current setup implementation. It writes the client's MCP profile using `serverUrl`. Confirm the reported config path is the profile your current client loads and inspect its MCP view. If the app has migrated its profile, configure the endpoint using its current native settings. The public endpoint is `https://mcp.rv-grid.com` and needs no token. If running in a remote workspace, ensure the configuration and skills are installed where the agent actually runs. If a server is configured under another name with the same URL, keep that existing connection.


In your current client's MCP settings, add a remote HTTP server named `revogrid` with the public URL above. The installer uses the pinned legacy Windsurf profile; do not copy it over a migrated profile.

## Skills only or manual setup

```sh
npx --yes --package=github:revolist/skills revogrid-setup --agent windsurf --skills-only
```

The isolated project-level skill-only installation placed the bundles in `.agents/skills` without writing any MCP configuration. To install at user scope where supported, add `--global`. For manual installation and troubleshooting, see the [shared guide](README.md). If your client does not find the skill, point it to the installed `SKILL.md` within its full skill folder, including its resources.

[Official client guidance](https://docs.windsurf.com/es/windsurf/cascade/cascade) · [RevoGrid MCP](https://rv-grid.com/guide/mcp)
