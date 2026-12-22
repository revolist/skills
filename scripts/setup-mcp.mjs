import { agents, listInstalledServers, upsertServer } from 'add-mcp';

const name = 'revogrid';
const url = 'https://mcp.rv-grid.com';

const aliases = {
  'github-copilot': ['vscode', 'github-copilot-cli'],
  droid: ['factory-droid'],
  grok: ['grok-build'],
  kilo: ['kilo-code'],
  'antigravity-cli': ['antigravity'],
};

export function mcpTargetIds(skillAgent) {
  return aliases[skillAgent] ?? [skillAgent];
}

export function supportsMcp(agent, global) {
  const config = agents[agent];
  return (
    config?.supportedTransports.includes('http') &&
    (global || Boolean(config.localConfigPath))
  );
}

function matchingServer({ servers }) {
  return servers.find(
    ({ serverName, identity }) =>
      serverName === name || identity === url || identity === url + '/',
  );
}

export async function configureMcp(agent, { cwd, global }) {
  const options = { cwd, agents: [agent] };
  const configs = global ? [] : await listInstalledServers(options);
  configs.push(...(await listInstalledServers({ ...options, global: true })));
  for (const config of configs) {
    if (config.error) {
      return {
        status: 'failed',
        message: 'Could not read ' + config.configPath,
      };
    }

    const server = matchingServer(config);
    if (!server) continue;
    if (server.identity === url || server.identity === url + '/') {
      return {
        status: 'existing',
        message: 'Kept existing RevoGrid configuration in ' + config.configPath,
      };
    }
    return {
      status: 'failed',
      message: 'The name revogrid is already in use in ' + config.configPath,
    };
  }

  const result = upsertServer(
    agent,
    name,
    { type: 'http', url },
    { cwd, local: !global },
  );
  return result.success
    ? { status: 'added', message: 'Added RevoGrid MCP to ' + result.path }
    : {
        status: 'failed',
        message:
          'Could not write MCP configuration' +
          (result.path ? ' at ' + result.path : ''),
      };
}
